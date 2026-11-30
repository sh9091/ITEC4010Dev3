// Import the SQLite database connection
const db = require("../database/database");

// Import the Reservation entity class
const Reservation = require("../entity/Reservation");

// Data access class responsible for storing, retrieving
// and updating reservation records in the database
class ReservationDAO {

    // Retrieves a reservation using its unique reservation ID
    static findByID(reservationID) {

        // SQL query used to retrieve a specific reservation
        const sql = `
            SELECT *
            FROM Reservation
            WHERE reservationID = ?
        `;

        // Execute the query using the supplied reservation ID
        const row = db.prepare(sql).get(reservationID);

        // Return null if the reservation does not exist
        if (!row) {
            return null;
        }

        // Convert the database record into a Reservation object
        return new Reservation(
            row.reservationID,
            row.customerID,
            row.resourceID,
            row.reservationDate,
            row.pickupDeadline,
            row.reservationStatus
        );
    }

    // Saves a newly created Reservation object to the database
    static save(reservation) {

        // SQL statement used to insert a new reservation
        // SQLite automatically generates the reservation ID
        const sql = `
            INSERT INTO Reservation (
                customerID,
                resourceID,
                reservationDate,
                pickupDeadline,
                reservationStatus
            )
            VALUES (?, ?, ?, ?, ?)
        `;

        // Execute the INSERT statement using the reservation's attributes
        const result = db.prepare(sql).run(
            reservation.getCustomerID(),
            reservation.getResourceID(),
            reservation.getReservationDate(),
            reservation.getPickupDeadline(),
            reservation.getReservationStatus()
        );

        // Assign the automatically generated reservation ID
        // back to the Reservation object
        reservation.reservationID =
            Number(result.lastInsertRowid);
    }

    // Updates an existing reservation in the database
    // Used when a reservation is cancelled or expires
    static updateReservation(reservation) {

        // SQL statement used to update reservation information
        const sql = `
            UPDATE Reservation
            SET pickupDeadline = ?,
                reservationStatus = ?
            WHERE reservationID = ?
        `;

        // Execute the UPDATE statement using the object's current values
        db.prepare(sql).run(
            reservation.getPickupDeadline(),
            reservation.getReservationStatus(),
            reservation.getReservationID()
        );
    }

    // Retrieves active reservations that have passed their pickup deadline
    // Supports functional requirement FR-13
    static findExpired(currentTime = new Date()) {

        // Convert the supplied time into ISO format
        // This matches the date format stored in SQLite
        const formattedTime = new Date(currentTime).toISOString();

        // Retrieve only active reservations whose pickup deadline
        // is earlier than or equal to the current time
        const sql = `
            SELECT *
            FROM Reservation
            WHERE reservationStatus = 'ACTIVE'
                AND pickupDeadline <= ?
            ORDER BY pickupDeadline ASC
        `;

        // Execute the query and retrieve all expired reservations
        const rows = db.prepare(sql).all(formattedTime);

        // Convert every database record into a Reservation object
        return rows.map(row => new Reservation(
            row.reservationID,
            row.customerID,
            row.resourceID,
            row.reservationDate,
            row.pickupDeadline,
            row.reservationStatus
        ));
    }

    // Retrieves all reservations belonging to a specific customer
    // Additional helper method used by the reservation boundary
    static findByCustomerID(customerID) {

        // Retrieve the customer's reservations
        // Display the most recently created reservations first
        const sql = `
            SELECT *
            FROM Reservation
            WHERE customerID = ?
            ORDER BY reservationDate DESC
        `;

        // Execute the query using the customer's ID
        const rows = db.prepare(sql).all(customerID);

        // Convert the database records into Reservation objects
        return rows.map(row => new Reservation(
            row.reservationID,
            row.customerID,
            row.resourceID,
            row.reservationDate,
            row.pickupDeadline,
            row.reservationStatus
        ));
    }

    // Retrieves the active reservation associated with a resource
    // Additional helper method used to prevent conflicting reservations
    static findActiveReservation(resourceID) {

        // SQL query used to find the resource's active reservation
        const sql = `
            SELECT *
            FROM Reservation
            WHERE resourceID = ?
                AND reservationStatus = 'ACTIVE'
        `;

        // Execute the query using the resource ID
        const row = db.prepare(sql).get(resourceID);

        // Return null if the resource has no active reservation
        if (!row) {
            return null;
        }

        // Convert the database record into a Reservation object
        return new Reservation(
            row.reservationID,
            row.customerID,
            row.resourceID,
            row.reservationDate,
            row.pickupDeadline,
            row.reservationStatus
        );
    }
}

// Export the ReservationDAO class so controllers can use it
module.exports = ReservationDAO;
