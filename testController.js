// Import the database connection
const db = require("./database/database");

// Import the WaitlistController class
const WaitlistController =
    require("./controller/WaitlistController");

// Import the WaitlistDAO class
const WaitlistDAO = require("./dao/WaitlistDAO");

// Create a transaction for testing the waitlist controller
const runTests = db.transaction(() => {

    // Display the heading for our controller tests
    console.log("\n--- WaitlistController Test ---");


    // TEST 1: Join an unavailable resource's waitlist
    // Resource 103 is our rented Canon camera
    console.log("\nTest 1: Join waitlist");

    // Add Customer 2 to the waitlist
    const result1 =
        WaitlistController.joinWaitlist(2, 103);

    // Display confirmation and position
    console.log(result1.message);
    console.log("Customer 2 position:", result1.position);


    // TEST 2: Add a second customer to the same waitlist
    console.log("\nTest 2: Second customer joins");

    // Add Customer 3 to the waitlist
    const result2 =
        WaitlistController.joinWaitlist(3, 103);

    // Display confirmation and position
    console.log(result2.message);
    console.log("Customer 3 position:", result2.position);


    // TEST 3: Prevent duplicate waitlist enrollment
    console.log("\nTest 3: Duplicate entry");

    try {

        // Attempt to add Customer 2 again
        WaitlistController.joinWaitlist(2, 103);

    } catch (error) {

        // Display the expected error message
        console.log(error.message);
    }


    // TEST 4: Prevent restricted customers from joining
    console.log("\nTest 4: Outstanding fees");

    try {

        // Customer 4 has outstanding fees
        WaitlistController.joinWaitlist(4, 103);

    } catch (error) {

        // Display the expected error message
        console.log(error.message);
    }


    // TEST 5: Prevent waitlisting an available resource
    console.log("\nTest 5: Available resource");

    try {

        // Resource 101 is currently available
        WaitlistController.joinWaitlist(1, 101);

    } catch (error) {

        // Display the expected error message
        console.log(error.message);
    }


    // TEST 6: Retrieve the next eligible customer
    console.log("\nTest 6: Select next customer");

    // Retrieve the first eligible waitlist entry
    const nextEntry =
        WaitlistController.selectNextCustomer(103);

    // Display the selected customer's ID
    console.log(
        "Next customer ID:",
        nextEntry.getCustomerID()
    );


    // TEST 7: Remove the first customer from the waitlist
    console.log("\nTest 7: Leave waitlist");

    // Cancel Customer 2's waitlist entry
    const cancellation =
        WaitlistController.leaveWaitlist(
            2,
            result1.waitlistEntryID
        );

    // Display the cancellation confirmation
    console.log(cancellation.message);

    // Retrieve Customer 3's updated position
    console.log(
        "Customer 3 updated position:",
        WaitlistController.getWaitlistPosition(3, 103)
    );


    // TEST 8: Verify that the entry was updated in SQLite
    console.log("\nTest 8: Database persistence");

    // Retrieve the cancelled entry from the database
    const cancelledEntry =
        WaitlistDAO.findByID(result1.waitlistEntryID);

    // Display the stored status
    console.log(
        "Stored waitlist status:",
        cancelledEntry.getWaitlistStatus()
    );


    // Intentionally roll back all test database changes
    // This prevents test entries from remaining in our database
    throw new Error("ROLLBACK_TEST_DATA");
});

// Execute the controller tests
try {

    // Run the tests inside the database transaction
    runTests.immediate();

} catch (error) {

    // Check whether this is our intentional rollback
    if (error.message === "ROLLBACK_TEST_DATA") {

        // Confirm that temporary test records were removed
        console.log("\nTest data successfully rolled back.");

    } else {

        // Report any unexpected errors
        console.error("Unexpected test error:", error);
    }
}

// Treat the file as an independent CommonJS module
module.exports = {};

// Import the ReservationController class
const ReservationController =
    require("./controller/ReservationController");

// Import the ReservationDAO and TechnologyResourceDAO classes
const ReservationDAO =
    require("./dao/ReservationDAO");

const TechnologyResourceDAO =
    require("./dao/TechnologyResourceDAO");

// Import Node.js's built-in assertion module
// Used to verify that actual results match expected results
const assert = require("node:assert/strict");

// Create a transaction for the reservation controller tests
const runReservationTests = db.transaction(() => {

    // Display a heading for the reservation tests
    console.log("\n--- ReservationController Test ---");


    // TEST 1: Reserve an available technology resource
    console.log("\nTest 1: Create reservation");

    // Customer 1 requests the available Dell laptop
    const result1 =
        ReservationController.requestReservation(1, 101);

    // Verify that a reservation was created
    assert.equal(result1.type, "RESERVATION");

    // Display the reservation confirmation
    console.log(result1.message);
    console.log("Reservation ID:", result1.reservationID);
    console.log("Pickup deadline:", result1.pickupDeadline);

    // Retrieve the resource from the database
    const reservedResource =
        TechnologyResourceDAO.findByID(101);

    // Verify that the resource is now reserved
    assert.equal(
        reservedResource.getAvailability(),
        "RESERVED"
    );

    console.log(
        "Resource availability:",
        reservedResource.getAvailability()
    );


    // TEST 2: Request an already reserved resource
    console.log("\nTest 2: Join waitlist");

    // Customer 2 requests the same Dell laptop
    const result2 =
        ReservationController.requestReservation(2, 101);

    // Verify that the customer was added to the waitlist
    assert.equal(result2.type, "WAITLIST");
    assert.equal(result2.position, 1);

    console.log(result2.message);
    console.log("Customer 2 position:", result2.position);


    // TEST 3: Add another customer to the waitlist
    console.log("\nTest 3: Second customer joins waitlist");

    // Customer 3 requests the same Dell laptop
    const result3 =
        ReservationController.requestReservation(3, 101);

    // Verify that Customer 3 is second in the waitlist
    assert.equal(result3.type, "WAITLIST");
    assert.equal(result3.position, 2);

    console.log(result3.message);
    console.log("Customer 3 position:", result3.position);


    // TEST 4: Prevent duplicate reservations
    console.log("\nTest 4: Duplicate reservation");

    // Verify that Customer 1 cannot request the same resource again
    assert.throws(
        () => ReservationController.requestReservation(1, 101),
        /already have a reservation/
    );

    console.log("Duplicate reservation correctly prevented.");


    // TEST 5: Prevent customers with outstanding fees from reserving
    console.log("\nTest 5: Outstanding fees");

    // Customer 4 has outstanding fees
    assert.throws(
        () => ReservationController.requestReservation(4, 102),
        /outstanding fees/
    );

    console.log("Restricted customer correctly blocked.");


    // TEST 6: Prevent unauthorized reservation cancellation
    console.log("\nTest 6: Unauthorized cancellation");

    // Customer 2 attempts to cancel Customer 1's reservation
    assert.throws(
        () => ReservationController.cancelReservation(
            2,
            result1.reservationID
        ),
        /another customer's reservation/
    );

    console.log("Unauthorized cancellation correctly prevented.");


    // TEST 7: Cancel a reservation and promote the next customer
    console.log("\nTest 7: Cancellation and waitlist promotion");

    // Customer 1 cancels their reservation
    const cancellation =
        ReservationController.cancelReservation(
            1,
            result1.reservationID
        );

    console.log(cancellation.message);

    // Retrieve Customer 1's original reservation
    const cancelledReservation =
        ReservationDAO.findByID(result1.reservationID);

    // Verify that the original reservation is cancelled
    assert.equal(
        cancelledReservation.getReservationStatus(),
        "CANCELLED"
    );

    console.log(
        "Original reservation status:",
        cancelledReservation.getReservationStatus()
    );

    // Retrieve the resource's new active reservation
    const newReservation =
        ReservationDAO.findActiveReservation(101);

    // Verify that Customer 2 received the resource
    assert.equal(newReservation.getCustomerID(), 2);

    console.log(
        "New reservation customer ID:",
        newReservation.getCustomerID()
    );

    // Verify that Customer 2's waitlist entry was selected
    const selectedEntry =
        WaitlistDAO.findByID(result2.waitlistEntryID);

    assert.equal(
        selectedEntry.getWaitlistStatus(),
        "SELECTED"
    );

    console.log(
        "Customer 2 waitlist status:",
        selectedEntry.getWaitlistStatus()
    );

    // Retrieve Customer 3's updated waitlist position
    const updatedPosition =
        WaitlistController.getWaitlistPosition(3, 101);

    // Verify that Customer 3 moved to position 1
    assert.equal(updatedPosition, 1);

    console.log(
        "Customer 3 updated position:",
        updatedPosition
    );


    // TEST 8: Cancel a reservation with no waiting customers
    console.log("\nTest 8: Cancellation without waitlist");

    // Customer 1 reserves the available MacBook
    const macbookReservation =
        ReservationController.requestReservation(1, 102);

    // Cancel the MacBook reservation
    ReservationController.cancelReservation(
        1,
        macbookReservation.reservationID
    );

    // Retrieve the updated resource information
    const releasedResource =
        TechnologyResourceDAO.findByID(102);

    // Verify that the resource becomes available again
    assert.equal(
        releasedResource.getAvailability(),
        "AVAILABLE"
    );

    console.log(
        "Resource availability:",
        releasedResource.getAvailability()
    );


    // TEST 9: Calculate the 12-business-hour pickup deadline
    console.log("\nTest 9: Pickup deadline calculation");

    // Create a sample reservation date:
    // Friday, November 27, 2026 at 3 PM local time
    const sampleDate = new Date(2026, 10, 27, 15, 0, 0);

    // Calculate the pickup deadline
    const calculatedDeadline =
        ReservationController.calculatePickupDeadline(sampleDate);

    // Expected deadline:
    // Tuesday, December 1, 2026 at 11 AM local time
    const expectedDeadline =
        new Date(2026, 11, 1, 11, 0, 0);

    // Verify that weekends and closing hours are excluded
    assert.equal(
        calculatedDeadline.getTime(),
        expectedDeadline.getTime()
    );

    console.log(
        "Calculated deadline:",
        calculatedDeadline.toLocaleString()
    );


    // Confirm that every assertion completed successfully
    console.log("\nAll reservation controller tests passed.");

    // Intentionally roll back all temporary database changes
    throw new Error("ROLLBACK_RESERVATION_TEST_DATA");
});

// Execute the reservation controller tests
try {

    // Run all tests inside the database transaction
    runReservationTests.immediate();

} catch (error) {

    // Identify our intentional rollback
    if (error.message === "ROLLBACK_RESERVATION_TEST_DATA") {

        // Confirm that the database was restored
        console.log(
            "Reservation test data successfully rolled back."
        );

    } else {

        // Display any unexpected test errors
        console.error("Unexpected reservation test error:", error);

        // Mark the test execution as unsuccessful
        process.exitCode = 1;
    }
}
