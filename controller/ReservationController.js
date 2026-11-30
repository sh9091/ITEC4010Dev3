// Import the shared SQLite database connection
// Used to execute related operations within a transaction
const db = require("../database/database");

// Import the DAO classes used to access database records
const UserDAO = require("../dao/UserDAO");
const TechnologyResourceDAO = require("../dao/TechnologyResourceDAO");
const ReservationDAO = require("../dao/ReservationDAO");
const WaitlistDAO = require("../dao/WaitlistDAO");

// Import the required entity classes
const Customer = require("../entity/Customer");
const Reservation = require("../entity/Reservation");

// Import WaitlistController to coordinate waitlist operations
const WaitlistController = require("./WaitlistController");

// Controller responsible for coordinating reservation operations
class ReservationController {

    // Coordinates a customer's request for a technology resource
    // Supports FR-06, FR-08 and FR-25
    static requestReservation(customerID, resourceID) {

        // Group all reservation operations into one transaction
        const request = db.transaction(() => {

            // Retrieve the customer from the database
            const customer = UserDAO.findByID(customerID);

            // Verify that the customer exists
            if (!(customer instanceof Customer)) {
                throw new Error("Customer not found.");
            }

            // Check the customer's eligibility using the entity's method
            // Supports BR-02: outstanding fees prevent reservations
            if (!customer.canReserve()) {
                throw new Error(
                    "Your account is restricted or has outstanding fees."
                );
            }

            // Retrieve the requested technology resource
            const resource =
                TechnologyResourceDAO.findByID(resourceID);

            // Verify that the requested resource exists
            if (!resource) {
                throw new Error("Technology resource not found.");
            }

            // Check whether the customer already holds a reservation
            const existingReservation =
                ReservationDAO.findActiveReservation(resourceID);

            // Prevent duplicate reservations for the same customer
            if (existingReservation &&
                existingReservation.getCustomerID() === customerID) {

                throw new Error(
                    "You already have a reservation for this resource."
                );
            }

            // Check whether the customer is already on the waitlist
            if (resource.getWaitlistPosition(customerID) !== null) {
                throw new Error(
                    "You are already on the waitlist for this resource."
                );
            }

            // Check whether the technology resource is available
            if (resource.checkAvailability() &&
                !existingReservation &&
                !resource.hasWaitlist()) {

                // Create a reservation for the available resource
                const reservation =
                    this.createReservation(customerID, resourceID);

                // Return a successful reservation confirmation
                return {
                    type: "RESERVATION",
                    message: "Reservation created successfully.",
                    reservationID: reservation.getReservationID(),
                    resourceID: resourceID,
                    pickupDeadline: reservation.getPickupDeadline()
                };
            }

            // If the resource is unavailable,
            // delegate enrollment to WaitlistController
            const waitlistResult =
                WaitlistController.joinWaitlist(
                    customerID,
                    resourceID
                );

            // Return the waitlist confirmation and position
            return {
                type: "WAITLIST",
                ...waitlistResult
            };
        });

        // Execute the transaction with a database write lock
        // Helps prevent simultaneous conflicting reservations
        return request.immediate();
    }


    // Creates a reservation and updates resource availability
    // Internal helper used during reservation requests
    // and automatic waitlist promotion
    static createReservation(customerID, resourceID) {

        // Retrieve the technology resource
        const resource =
            TechnologyResourceDAO.findByID(resourceID);

        // Verify that the resource exists
        if (!resource) {
            throw new Error("Technology resource not found.");
        }

        // Prevent more than one active reservation for a resource
        if (ReservationDAO.findActiveReservation(resourceID)) {
            throw new Error(
                "This resource already has an active reservation."
            );
        }

        // Retrieve the current date and time
        const reservationDate = new Date();

        // Calculate the pickup deadline
        const pickupDeadline =
            this.calculatePickupDeadline(reservationDate);

        // Create a new Reservation entity object
        const reservation = new Reservation(
            null,                          // ID generated by SQLite
            customerID,                    // Customer making the request
            resourceID,                    // Requested resource
            reservationDate.toISOString(), // Reservation date
            pickupDeadline.toISOString(),  // Pickup deadline
            "ACTIVE"                       // Initial reservation status
        );

        // Save the Reservation object to the database
        ReservationDAO.save(reservation);

        // Update the resource's availability using its entity method
        resource.updateAvailability("RESERVED");

        // Persist the updated resource information
        TechnologyResourceDAO.update(resource);

        // Return the newly created Reservation object
        return reservation;
    }


    // Cancels a customer's active reservation
    // Supports functional requirement FR-14
    static cancelReservation(customerID, reservationID) {

        // Group cancellation and waitlist promotion into one transaction
        const cancel = db.transaction(() => {

            // Retrieve the requested reservation
            const reservation =
                ReservationDAO.findByID(reservationID);

            // Verify that the reservation exists
            if (!reservation) {
                throw new Error("Reservation not found.");
            }

            // Verify that the reservation belongs to the customer
            if (reservation.getCustomerID() !== customerID) {
                throw new Error(
                    "You cannot cancel another customer's reservation."
                );
            }

            // Verify that the reservation is currently active
            if (!reservation.isActive()) {
                throw new Error(
                    "This reservation is no longer active."
                );
            }

            // Cancel the reservation using the entity's business method
            reservation.cancelReservation();

            // Save the cancelled status to the database
            ReservationDAO.updateReservation(reservation);

            // Release the technology resource
            // This also checks whether another customer is waiting
            const promotedReservation =
                this.releaseResource(
                    reservation.getResourceID()
                );

            // Return the cancellation result and internal promotion result
            return {
                message: "Reservation cancelled successfully.",
                promotedReservation: promotedReservation
            };
        });

        // Execute the complete cancellation transaction
        const result = cancel.immediate();

        // Send the simulated notification after the transaction succeeds
        if (result.promotedReservation) {

            WaitlistController.sendAvailabilityNotification(
                result.promotedReservation.getCustomerID(),
                result.promotedReservation.getResourceID()
            );
        }

        // Return confirmation without exposing another customer's details
        return {
            message: result.message
        };
    }


    // Releases a resource after a cancellation or expiration
    // Must be called within the reservation transaction
    static releaseResource(resourceID) {

        // Retrieve the associated technology resource
        const resource =
            TechnologyResourceDAO.findByID(resourceID);

        // Verify that the resource exists
        if (!resource) {
            throw new Error("Technology resource not found.");
        }

        // Retrieve the resource's active waitlist entries
        const waitingEntries = resource.getWaitlistEntries();

        // Examine the waiting customers in queue order
        for (const entry of waitingEntries) {

            // Retrieve the waiting customer's current information
            const customer =
                UserDAO.findByID(entry.getCustomerID());

            // Check whether the customer remains eligible
            if (!(customer instanceof Customer) ||
                !customer.canReserve()) {

                // Cancel entries belonging to ineligible customers
                entry.cancel();

                // Persist the cancelled status
                WaitlistDAO.updateEntry(entry);
            }
        }

        // Ask WaitlistController to select the next eligible customer
        const nextEntry =
            WaitlistController.selectNextCustomer(resourceID);

        // Check whether an eligible customer is waiting
        if (nextEntry) {

            // Mark the selected waitlist entry as SELECTED
            nextEntry.markSelected();

            // Save the updated waitlist status
            WaitlistDAO.updateEntry(nextEntry);

            // Create a reservation for the selected customer
            // The resource will remain RESERVED
            const newReservation =
                this.createReservation(
                    nextEntry.getCustomerID(),
                    resourceID
                );

            // Return the new reservation for notification purposes
            return newReservation;
        }

        // No eligible customers are waiting
        // Make the technology resource available again
        resource.updateAvailability("AVAILABLE");

        // Persist the updated availability
        TechnologyResourceDAO.update(resource);

        // Return null because no customer was promoted
        return null;
    }


    // Retrieves all reservations belonging to a customer
    // Used by the reservation boundary page
    static getCustomerReservations(customerID) {

        // Retrieve the customer's information
        const customer = UserDAO.findByID(customerID);

        // Verify that the customer exists
        if (!(customer instanceof Customer)) {
            throw new Error("Customer not found.");
        }

        // Retrieve and return the customer's reservation records
        return ReservationDAO.findByCustomerID(customerID);
    }


    // Processes reservations that have passed their pickup deadline
    // Supports functional requirement FR-13
    static checkExpiredReservations() {

        // Group expiration and resource allocation into a transaction
        const expire = db.transaction(() => {

            // Retrieve all active reservations that have expired
            const expiredReservations =
                ReservationDAO.findExpired(new Date());

            // Store newly promoted reservations for notifications
            const promotedReservations = [];

            // Process each expired reservation
            for (const reservation of expiredReservations) {

                // Mark the reservation as expired using its entity method
                const expired = reservation.expireReservation();

                // Skip the reservation if it was not successfully expired
                if (!expired) {
                    continue;
                }

                // Persist the expired reservation status
                ReservationDAO.updateReservation(reservation);

                // Release the resource and check its waitlist
                const promotedReservation =
                    this.releaseResource(
                        reservation.getResourceID()
                    );

                // Store any newly created reservation
                if (promotedReservation) {
                    promotedReservations.push(promotedReservation);
                }
            }

            // Return the number of processed reservations
            // and the newly promoted customers
            return {
                expiredCount: expiredReservations.length,
                promotedReservations: promotedReservations
            };
        });

        // Execute the expiration transaction
        const result = expire.immediate();

        // Notify promoted customers after the transaction succeeds
        for (const reservation of result.promotedReservations) {

            WaitlistController.sendAvailabilityNotification(
                reservation.getCustomerID(),
                reservation.getResourceID()
            );
        }

        // Return the number of expired reservations
        return result.expiredCount;
    }


    // Calculates a pickup deadline of 12 business hours
    // Prototype assumption:
    // Library operates Monday-Friday, 9 AM-5 PM Toronto time
    // Weekends are excluded; holidays are not currently handled
    static calculatePickupDeadline(reservationDate) {

        // Create a copy so the original reservation date is not modified
        const deadline = new Date(reservationDate);

        // Number of business minutes required for pickup
        let remainingMinutes = 12 * 60;

        // Continue until 12 business hours have been counted
        while (remainingMinutes > 0) {

            // Retrieve the current day of the week
            // Sunday = 0 and Saturday = 6
            const day = deadline.getDay();

            // Skip Saturday and Sunday
            if (day === 0 || day === 6) {

                // Move to the next day at opening time
                deadline.setDate(deadline.getDate() + 1);
                deadline.setHours(9, 0, 0, 0);

                continue;
            }

            // Check whether the current time is before opening
            if (deadline.getHours() < 9) {

                // Move the time to 9 AM
                deadline.setHours(9, 0, 0, 0);
            }

            // Check whether the library has closed
            if (deadline.getHours() >= 17) {

                // Move to the next day at opening time
                deadline.setDate(deadline.getDate() + 1);
                deadline.setHours(9, 0, 0, 0);

                continue;
            }

            // Create a Date object representing today's closing time
            const closingTime = new Date(deadline);
            closingTime.setHours(17, 0, 0, 0);

            // Calculate the remaining business minutes for today
            const availableMinutes =
                (closingTime - deadline) / 60000;

            // Determine how many minutes can be counted today
            const minutesToAdd =
                Math.min(remainingMinutes, availableMinutes);

            // Advance the pickup deadline
            deadline.setTime(
                deadline.getTime() + minutesToAdd * 60000
            );

            // Subtract the counted minutes
            remainingMinutes -= minutesToAdd;
        }

        // Return the calculated pickup deadline
        return deadline;
    }


    // Simulates a reservation confirmation
    static sendReservationConfirmation(reservation) {

        // Construct the confirmation message
        const message =
            `Reservation ${reservation.getReservationID()} confirmed.`;

        // Simulate notification delivery through the terminal
        console.log("Notification:", message);

        // Return the confirmation message
        return message;
    }


    // Simulates a notification containing the pickup deadline
    static sendPickupNotification(reservation) {

        // Construct the pickup notification
        const message =
            `Please pick up resource ${reservation.getResourceID()} ` +
            `before ${reservation.getPickupDeadline()}.`;

        // Simulate notification delivery through the terminal
        console.log("Notification:", message);

        // Return the notification message
        return message;
    }
}

// Export the controller so other classes can access its methods
module.exports = ReservationController;
