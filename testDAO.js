// Import the UserDAO class
const UserDAO = require("./dao/UserDAO");

// Display a heading for the UserDAO tests
console.log("\n--- UserDAO Test ---");

// Retrieve Customer 1 directly from the SQLite database
const customer3 = UserDAO.findByID(1);

// Display the retrieved customer's information
console.log("Customer:", customer3.getName());
console.log("Email:", customer3.getEmail());
console.log("Customer type:", customer3.getCustomerType());
console.log("Outstanding fees:", customer3.getOutstandingFees());
console.log("Can reserve:", customer3.canReserve());

// Retrieve Customer 4, who has outstanding fees
const customer4 = UserDAO.findByID(4);

// Display the restricted customer's information
console.log("\nCustomer:", customer4.getName());
console.log("Outstanding fees:", customer4.getOutstandingFees());
console.log("Can reserve:", customer4.canReserve());

// Attempt to retrieve a user who does not exist
const missingUser = UserDAO.findByID(999);

// Verify that the DAO returns null for a nonexistent user
console.log("\nNonexistent user:", missingUser);

// Import the TechnologyResourceDAO and WaitlistDAO classes
const TechnologyResourceDAO = require("./dao/TechnologyResourceDAO");
const WaitlistDAO = require("./dao/WaitlistDAO");

// Display a heading for the technology resource DAO tests
console.log("\n--- TechnologyResourceDAO Test ---");

// Retrieve the Dell laptop directly from the database
const retrievedResource = TechnologyResourceDAO.findByID(101);

// Display the retrieved resource's information
console.log("Resource ID:", retrievedResource.getResourceID());
console.log("Resource name:", retrievedResource.getResourceName());
console.log("Resource type:", retrievedResource.getResourceType());
console.log("Availability:", retrievedResource.getAvailability());
console.log("Condition:", retrievedResource.getCondition());

// Verify whether the resource is available
console.log("Can be reserved:",
    retrievedResource.checkAvailability());

// Verify whether the resource currently has a waitlist
console.log("Has waitlist:",
    retrievedResource.hasWaitlist());


// Display a heading for the catalogue test
console.log("\n--- Catalogue Test ---");

// Retrieve all technology resources from the database
const allResources = TechnologyResourceDAO.findAll();

// Display the total number of resources retrieved
console.log("Total resources:", allResources.length);

// Display the name and availability of each resource
allResources.forEach(resource => {
    console.log(
        resource.getResourceName(),
        "-",
        resource.getAvailability()
    );
});


// Display a heading for the search functionality test
console.log("\n--- Resource Search Test ---");

// Search the catalogue for resources matching Laptop
const searchResults = TechnologyResourceDAO.search("Laptop");

// Display the number of matching resources
console.log("Matching resources:", searchResults.length);

// Display the name of each matching resource
searchResults.forEach(resource => {
    console.log(resource.getResourceName());
});


// Display a heading for the waitlist DAO tests
console.log("\n--- WaitlistDAO Test ---");

// Retrieve all active waitlist entries for resource 101
const retrievedWaitlist =
    WaitlistDAO.findByResourceID(101);

// Display the number of customers currently waiting
console.log("Waitlist entries:", retrievedWaitlist.length);

// Attempt to retrieve a nonexistent waitlist entry
const missingEntry = WaitlistDAO.findByID(999);

// Verify that the DAO returns null
console.log("Nonexistent entry:", missingEntry);

// Import the ReservationDAO class
const ReservationDAO = require("./dao/ReservationDAO");

// Display a heading for the reservation DAO tests
console.log("\n--- ReservationDAO Test ---");

// Attempt to retrieve a reservation that does not exist
const missingReservation = ReservationDAO.findByID(999);

// Verify that the DAO returns null
console.log("Nonexistent reservation:", missingReservation);

// Retrieve all reservations belonging to Customer 1
const customerReservations =
    ReservationDAO.findByCustomerID(1);

// Display the customer's total number of reservations
console.log("Customer 1 reservations:",
    customerReservations.length);

// Check whether the Dell laptop has an active reservation
const activeReservation =
    ReservationDAO.findActiveReservation(101);

// Display the active reservation, if one exists
console.log("Active reservation for resource 101:",
    activeReservation);

// Retrieve all active reservations that have expired
const expiredReservations =
    ReservationDAO.findExpired(new Date());

// Display the total number of expired reservations
console.log("Expired reservations:",
    expiredReservations.length);