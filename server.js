// Import the Express framework
const express = require("express");

// Import Node.js's built-in path module
const path = require("path");

// Initialize the SQLite database
require("./database/database");

// Import the controller classes
const ResourceController = require("./controller/ResourceController");
const ReservationController = require("./controller/ReservationController");
const WaitlistController = require("./controller/WaitlistController");

// Import UserDAO to retrieve customer information
const UserDAO = require("./dao/UserDAO");

// Import the Customer entity class
const Customer = require("./entity/Customer");

// Create the Express web application
const app = express();

// Define the port used by the web server
const PORT = 3000;

// Define Alex Smith as the default demo customer
const DEFAULT_CUSTOMER_ID = 1;

// Define the four predefined demo customer IDs
const DEMO_CUSTOMER_IDS = [1, 2, 3, 4];


// ---------------------------------------
// APPLICATION MIDDLEWARE
// ---------------------------------------

// Allow the server to receive JSON data from the frontend
app.use(express.json());

// Serve HTML, CSS, JavaScript and images from the public folder
app.use(express.static(path.join(__dirname, "public")));


// ---------------------------------------
// HELPER FUNCTIONS
// ---------------------------------------

// Verify that an ID is a valid positive integer
function isValidID(id) {

    return Number.isSafeInteger(id) && id > 0;
}


// Retrieve the selected demo customer's ID
// Assume that the customer has already authenticated
// through York University's existing authentication system
function getCustomerID(req) {

    // Retrieve the customer ID from the URL
    // Default to Alex Smith if no customer ID is supplied
    const customerID = Number(
        req.query.customerID ?? DEFAULT_CUSTOMER_ID
    );

    // Verify that the ID belongs to one of our demo customers
    if (!DEMO_CUSTOMER_IDS.includes(customerID)) {
        throw new Error("Invalid demo customer.");
    }

    // Return the selected customer ID
    return customerID;
}


// Convert a TechnologyResource object into public information
// Exclude the resource's private customer waitlist entries
function getPublicResource(resource) {

    return {
        resourceID: resource.getResourceID(),
        resourceName: resource.getResourceName(),
        resourceType: resource.getResourceType(),
        availability: resource.getAvailability(),
        condition: resource.getCondition()
    };
}


// Handle errors encountered while processing API requests
function handleError(res, error) {

    // List the expected errors produced by our controllers
    const expectedErrors = [
        "Invalid demo customer.",
        "Customer not found.",
        "Technology resource not found.",
        "Reservation not found.",
        "Waitlist entry not found.",
        "Your account is restricted or has outstanding fees.",
        "You already have a reservation for this resource.",
        "You are already on the waitlist for this resource.",
        "This resource is available for reservation.",
        "This resource is currently out of service.",
        "This resource already has an active reservation.",
        "You cannot cancel another customer's reservation.",
        "You cannot cancel another customer's waitlist entry.",
        "This reservation is no longer active.",
        "This waitlist entry is no longer active.",
        "Unable to remove the waitlist entry."
    ];

    // Return the relevant business-rule error to the frontend
    if (expectedErrors.includes(error.message)) {
        return res.status(400).json({
            message: error.message
        });
    }

    // Display unexpected errors in the terminal
    console.error(error);

    // Return a general error message to the frontend
    return res.status(500).json({
        message: "An unexpected server error occurred."
    });
}


// ---------------------------------------
// DEMO CUSTOMER API ENDPOINTS
// ---------------------------------------

// Retrieve the predefined customers available for demonstration
// Used to populate the customer-switching dropdown
app.get("/api/demo/customers", (req, res) => {

    try {

        // Retrieve the four predefined customers from the database
        const customers = DEMO_CUSTOMER_IDS
            .map(id => UserDAO.findByID(id))
            .filter(customer => customer instanceof Customer);

        // Return basic information about each demo customer
        res.json(customers.map(customer => ({
            customerID: customer.getUserID(),
            name: customer.getName(),
            customerType: customer.getCustomerType()
        })));

    } catch (error) {
        handleError(res, error);
    }
});


// Retrieve the selected customer's account information
app.get("/api/customer", (req, res) => {

    try {

        // Retrieve the selected demo customer ID
        const customerID = getCustomerID(req);

        // Retrieve the customer from the database
        const customer = UserDAO.findByID(customerID);

        // Verify that the customer exists
        if (!(customer instanceof Customer)) {
            return res.status(404).json({
                message: "Customer not found."
            });
        }

        // Return the customer's account information
        res.json({
            customerID: customer.getUserID(),
            name: customer.getName(),
            email: customer.getEmail(),
            customerType: customer.getCustomerType(),
            outstandingFees: customer.getOutstandingFees(),
            accountRestricted: customer.isAccountRestricted(),
            canReserve: customer.canReserve()
        });

    } catch (error) {
        handleError(res, error);
    }
});


// ---------------------------------------
// TECHNOLOGY RESOURCE API ENDPOINTS
// ---------------------------------------

// Retrieve or search the technology resource catalogue
app.get("/api/resources", (req, res) => {

    try {

        // Retrieve the search keyword from the URL
        // Default to an empty string if no keyword is supplied
        const keyword = req.query.keyword ?? "";

        // Verify that the search keyword is text
        if (typeof keyword !== "string") {
            return res.status(400).json({
                message: "Invalid search keyword."
            });
        }

        // Call ResourceController to retrieve matching resources
        // An empty keyword returns the entire catalogue
        const resources =
            ResourceController.searchResources(keyword);

        // Return public information about each matching resource
        res.json(resources.map(getPublicResource));

    } catch (error) {
        handleError(res, error);
    }
});


// Retrieve the details of a specific technology resource
app.get("/api/resources/:resourceID", (req, res) => {

    try {

        // Retrieve the resource ID from the URL
        const resourceID = Number(req.params.resourceID);

        // Verify that the resource ID is valid
        if (!isValidID(resourceID)) {
            return res.status(400).json({
                message: "Invalid resource ID."
            });
        }

        // Retrieve the resource through ResourceController
        const resource =
            ResourceController.getResourceDetails(resourceID);

        // Check whether the resource exists
        if (!resource) {
            return res.status(404).json({
                message: "Technology resource not found."
            });
        }

        // Return the resource's public information
        res.json(getPublicResource(resource));

    } catch (error) {
        handleError(res, error);
    }
});


// ---------------------------------------
// RESERVATION API ENDPOINTS
// ---------------------------------------

// Request a technology resource
// Create a reservation if the resource is available
// Otherwise, attempt to enrol the customer in the waitlist
app.post("/api/reservations", (req, res) => {

    try {

        // Retrieve the selected customer ID
        const customerID = getCustomerID(req);

        // Retrieve the requested resource ID from the frontend
        const resourceID = Number(req.body?.resourceID);

        // Verify that the resource ID is valid
        if (!isValidID(resourceID)) {
            return res.status(400).json({
                message: "Invalid resource ID."
            });
        }

        // Delegate the request to ReservationController
        // The controller checks eligibility and resource availability
        const result =
            ReservationController.requestReservation(
                customerID,
                resourceID
            );

        // Return the reservation or waitlist confirmation
        // HTTP 201 indicates that a new record was created
        res.status(201).json(result);

    } catch (error) {
        handleError(res, error);
    }
});


// Retrieve all reservations belonging to the selected customer
app.get("/api/reservations", (req, res) => {

    try {

        // Retrieve the selected customer ID
        const customerID = getCustomerID(req);

        // Retrieve the customer's reservations
        const reservations =
            ReservationController.getCustomerReservations(
                customerID
            );

        // Convert each reservation into information for the frontend
        const results = reservations.map(reservation => {

            // Retrieve the resource associated with the reservation
            const resource =
                ResourceController.getResourceDetails(
                    reservation.getResourceID()
                );

            // Return the reservation details
            return {
                reservationID: reservation.getReservationID(),
                resourceID: reservation.getResourceID(),

                resourceName: resource
                    ? resource.getResourceName()
                    : "Unknown resource",

                reservationDate: reservation.getReservationDate(),
                pickupDeadline: reservation.getPickupDeadline(),
                reservationStatus: reservation.getReservationStatus()
            };
        });

        // Return the customer's reservation information
        res.json(results);

    } catch (error) {
        handleError(res, error);
    }
});


// Cancel an existing reservation
app.delete("/api/reservations/:reservationID", (req, res) => {

    try {

        // Retrieve the selected customer ID
        const customerID = getCustomerID(req);

        // Retrieve the reservation ID from the URL
        const reservationID = Number(req.params.reservationID);

        // Verify that the reservation ID is valid
        if (!isValidID(reservationID)) {
            return res.status(400).json({
                message: "Invalid reservation ID."
            });
        }

        // Delegate the cancellation to ReservationController
        // The controller verifies ownership and promotes
        // the next eligible customer on the waitlist
        const result =
            ReservationController.cancelReservation(
                customerID,
                reservationID
            );

        // Return the cancellation confirmation
        res.json(result);

    } catch (error) {
        handleError(res, error);
    }
});


// ---------------------------------------
// WAITLIST API ENDPOINTS
// ---------------------------------------

// Retrieve the selected customer's waitlist entries
app.get("/api/waitlists", (req, res) => {

    try {

        // Retrieve the selected customer ID
        const customerID = getCustomerID(req);

        // Retrieve the customer's waitlist entries
        // Include the customer's current waitlist positions
        const entries =
            WaitlistController.getCustomerWaitlistEntries(
                customerID
            );

        // Return the waitlist information
        res.json(entries);

    } catch (error) {
        handleError(res, error);
    }
});


// Remove a customer from a waitlist
app.delete("/api/waitlists/:waitlistEntryID", (req, res) => {

    try {

        // Retrieve the selected customer ID
        const customerID = getCustomerID(req);

        // Retrieve the waitlist entry ID from the URL
        const waitlistEntryID =
            Number(req.params.waitlistEntryID);

        // Verify that the waitlist entry ID is valid
        if (!isValidID(waitlistEntryID)) {
            return res.status(400).json({
                message: "Invalid waitlist entry ID."
            });
        }

        // Delegate waitlist removal to WaitlistController
        // The controller verifies ownership and cancels the entry
        const result =
            WaitlistController.leaveWaitlist(
                customerID,
                waitlistEntryID
            );

        // Return the cancellation confirmation
        res.json(result);

    } catch (error) {
        handleError(res, error);
    }
});


// ---------------------------------------
// AUTOMATIC RESERVATION EXPIRATION
// ---------------------------------------

// Check for reservations that have exceeded their pickup deadline
function processExpiredReservations() {

    try {

        // Delegate expiration processing to ReservationController
        const expiredCount =
            ReservationController.checkExpiredReservations();

        // Display the number of expired reservations processed
        if (expiredCount > 0) {
            console.log(
                `Expired reservations processed: ${expiredCount}`
            );
        }

    } catch (error) {

        // Display errors without stopping the server
        console.error("Reservation expiration error:", error.message);
    }
}

// Check for expired reservations when the server starts
processExpiredReservations();

// Check for expired reservations every 60 seconds
// Supports the automatic cancellation business requirement
setInterval(processExpiredReservations, 60000);


// ---------------------------------------
// START WEB SERVER
// ---------------------------------------

// Start the web server on port 3000
// Restrict access to the local computer for the prototype
app.listen(PORT, "127.0.0.1", () => {

    // Display a confirmation message in the terminal
    console.log(`Server running at http://localhost:${PORT}`);
});
