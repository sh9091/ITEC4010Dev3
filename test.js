// Import the Customer entity class
const Customer = require("./entity/Customer");

// Create a sample customer with no outstanding fees
// This customer should be eligible to reserve a resource
const customer1 = new Customer(
    1,                  // User ID
    "Alex Smith",       // Name
    "alex@example.com", // Email
    "STUDENT",          // Customer type
    false,              // Account is not restricted
    0                   // Outstanding fees
);

// Create a sample customer with outstanding fees
// This customer should not be eligible to reserve a resource
const customer2 = new Customer(
    4,                   // User ID
    "Emily Jones",       // Name
    "emily@example.com", // Email
    "STUDENT",           // Customer type
    true,                // Account is restricted
    25                   // Outstanding fees
);

// Test the first customer's reservation eligibility
console.log(customer1.getName());
console.log("Can reserve:", customer1.canReserve());

// Test the second customer's reservation eligibility
console.log(customer2.getName());
console.log("Can reserve:", customer2.canReserve());

// Import the remaining entity classes
const TechnologyResource = require("./entity/TechnologyResource");
const Reservation = require("./entity/Reservation");
const WaitlistEntry = require("./entity/WaitlistEntry");

// Display a heading for the resource tests
console.log("\n--- Technology Resource Test ---");

// Create a sample technology resource
const resource = new TechnologyResource(
    101,                  // Resource ID
    "Dell Latitude 5440", // Resource name
    "Laptop",             // Resource type
    "AVAILABLE",          // Availability status
    "GOOD"                // Physical condition
);

// Check whether the resource is available
console.log("Resource:", resource.getResourceName());
console.log("Available:", resource.checkAvailability());

// Simulate a resource being reserved
resource.updateAvailability("RESERVED");

// Check the updated availability
console.log("Available after reservation:",
    resource.checkAvailability());


// Display a heading for the waitlist tests
console.log("\n--- Waitlist Test ---");

// Create a waitlist entry for Customer 2
const entry1 = new WaitlistEntry(
    1,                        // Waitlist entry ID
    2,                        // Customer ID
    101,                      // Resource ID
    new Date().toISOString(), // Join date
    "WAITING"                 // Waitlist status
);

// Create another waitlist entry for Customer 3
const entry2 = new WaitlistEntry(
    2,
    3,
    101,
    new Date().toISOString(),
    "WAITING"
);

// Add both entries to the resource's waitlist
resource.addWaitlistEntry(entry1);
resource.addWaitlistEntry(entry2);

// Check whether the resource has an active waitlist
console.log("Has waitlist:", resource.hasWaitlist());

// Retrieve each customer's position
console.log("Customer 2 position:",
    resource.getWaitlistPosition(2));

console.log("Customer 3 position:",
    resource.getWaitlistPosition(3));

// Remove Customer 2 from the waitlist
resource.removeWaitlistEntry(1);

// Verify that Customer 3 has moved to position 1
console.log("Customer 3 updated position:",
    resource.getWaitlistPosition(3));

// Retrieve the next customer waiting for the resource
console.log("Next customer ID:",
    resource.getNextWaitlistEntry().getCustomerID());


// Display a heading for the reservation tests
console.log("\n--- Reservation Test ---");

// Create a sample reservation
// The future pickup deadline is only test data
const reservation = new Reservation(
    1,                        // Reservation ID
    1,                        // Customer ID
    101,                      // Resource ID
    new Date().toISOString(), // Reservation date
    "2099-12-01T17:00:00Z",    // Sample pickup deadline
    "ACTIVE"                  // Reservation status
);

// Display the initial reservation status
console.log("Reservation status:",
    reservation.getReservationStatus());

// Cancel the reservation
reservation.cancelReservation();

// Verify that the reservation status has changed
console.log("Updated reservation status:",
    reservation.getReservationStatus());

// Verify that the reservation is no longer active
console.log("Active:", reservation.isActive());

