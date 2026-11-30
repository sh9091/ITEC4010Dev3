// Entity class representing a customer's resource reservation
class Reservation {

    // Constructor used to initialize a Reservation object
    constructor(reservationID, customerID, resourceID,
                reservationDate, pickupDeadline,
                reservationStatus = "ACTIVE") {

        // Unique identifier assigned to the reservation
        this.reservationID = reservationID;

        // Identifier of the customer who made the reservation
        this.customerID = customerID;

        // Identifier of the reserved technology resource
        this.resourceID = resourceID;

        // Date and time when the reservation was created
        this.reservationDate = reservationDate;

        // Deadline by which the customer must pick up the resource
        this.pickupDeadline = pickupDeadline;

        // Current status of the reservation
        // Defaults to ACTIVE when a reservation is created
        this.reservationStatus = reservationStatus;
    }

    // Returns the reservation's unique identifier
    getReservationID() {
        return this.reservationID;
    }

    // Returns the ID of the customer who made the reservation
    getCustomerID() {
        return this.customerID;
    }

    // Returns the ID of the reserved technology resource
    getResourceID() {
        return this.resourceID;
    }

    // Returns the date and time the reservation was created
    getReservationDate() {
        return this.reservationDate;
    }

    // Returns the customer's pickup deadline
    getPickupDeadline() {
        return this.pickupDeadline;
    }

    // Returns the current reservation status
    getReservationStatus() {
        return this.reservationStatus;
    }

    // Checks whether the reservation is currently active
    isActive() {
        return this.reservationStatus === "ACTIVE";
    }

    // Cancels an active reservation
    // Supports functional requirement FR-14
    cancelReservation() {

        // Prevent cancellation if the reservation is not active
        if (!this.isActive()) {
            return false;
        }

        // Update the reservation status to CANCELLED
        this.reservationStatus = "CANCELLED";

        return true;
    }

    // Checks whether the pickup deadline has passed
    isExpired() {

        // Retrieve the current date and time
        const currentTime = new Date();

        // Convert the stored deadline into a JavaScript Date object
        const deadline = new Date(this.pickupDeadline);

        // Return true if an active reservation has reached its deadline
        return this.isActive() && currentTime >= deadline;
    }

    // Marks an active reservation as expired if its deadline has passed
    expireReservation() {

        // Verify that the reservation has passed its pickup deadline
        if (!this.isExpired()) {
            return false;
        }

        // Update the reservation status to EXPIRED
        this.reservationStatus = "EXPIRED";

        return true;
    }
}

// Export the class so controllers and DAOs can use it
module.exports = Reservation;
