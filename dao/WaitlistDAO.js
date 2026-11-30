// Import the SQLite database connection
const db = require("../database/database");

// Import the WaitlistEntry entity class
const WaitlistEntry = require("../entity/WaitlistEntry");

// Data access class responsible for storing and retrieving waitlist entries
class WaitlistDAO {

    // Retrieves an individual waitlist entry using its unique ID
    static findByID(waitlistEntryID) {

        // SQL query used to find a specific waitlist entry
        const sql = `
            SELECT *
            FROM WaitlistEntry
            WHERE waitlistEntryID = ?
        `;

        // Execute the query using the supplied waitlist entry ID
        const row = db.prepare(sql).get(waitlistEntryID);

        // Return null if the waitlist entry does not exist
        if (!row) {
            return null;
        }

        // Convert the database record into a WaitlistEntry object
        return new WaitlistEntry(
            row.waitlistEntryID,
            row.customerID,
            row.resourceID,
            row.joinDate,
            row.waitlistStatus
        );
    }

    // Saves a newly created WaitlistEntry object to the database
    static save(entry) {

        // SQL statement used to insert a new waitlist entry
        // SQLite automatically generates the waitlist entry ID
        const sql = `
            INSERT INTO WaitlistEntry (
                customerID,
                resourceID,
                joinDate,
                waitlistStatus
            )
            VALUES (?, ?, ?, ?)
        `;

        // Execute the INSERT statement using the object's attributes
        const result = db.prepare(sql).run(
            entry.getCustomerID(),
            entry.getResourceID(),
            entry.getJoinDate(),
            entry.getWaitlistStatus()
        );

        // Assign the automatically generated ID to the entity object
        entry.waitlistEntryID = Number(result.lastInsertRowid);
    }

    // Updates an existing waitlist entry in the database
    static updateEntry(entry) {

        // SQL statement used to update the entry's status
        // Used when a customer leaves or is selected from the waitlist
        const sql = `
            UPDATE WaitlistEntry
            SET waitlistStatus = ?
            WHERE waitlistEntryID = ?
        `;

        // Execute the UPDATE statement
        db.prepare(sql).run(
            entry.getWaitlistStatus(),
            entry.getWaitlistEntryID()
        );
    }

    // Retrieves all active waitlist entries for a specific resource
    // Additional helper method used by TechnologyResourceDAO
    static findByResourceID(resourceID) {

        // Retrieve customers who are currently waiting
        // Sort entries from earliest to latest join date
        // Use the entry ID to resolve identical join dates
        const sql = `
            SELECT *
            FROM WaitlistEntry
            WHERE resourceID = ?
                AND waitlistStatus = 'WAITING'
            ORDER BY joinDate ASC, waitlistEntryID ASC
        `;

        // Execute the query and retrieve all matching records
        const rows = db.prepare(sql).all(resourceID);

        // Convert every database record into a WaitlistEntry object
        // Return the resulting array of objects
        return rows.map(row => new WaitlistEntry(
            row.waitlistEntryID,
            row.customerID,
            row.resourceID,
            row.joinDate,
            row.waitlistStatus
        ));
    }

    // Retrieves all waitlist entries belonging to a specific customer
// Used to display the customer's waitlist information on the website
static findByCustomerID(customerID) {

    // SQL query used to retrieve the customer's waitlist entries
    // Include waiting, selected and cancelled entries
    const sql = `
        SELECT *
        FROM WaitlistEntry
        WHERE customerID = ?
        ORDER BY joinDate DESC, waitlistEntryID DESC
    `;

    // Execute the query using the supplied customer ID
    const rows = db.prepare(sql).all(customerID);

    // Convert each database record into a WaitlistEntry object
    return rows.map(row => new WaitlistEntry(
        row.waitlistEntryID,
        row.customerID,
        row.resourceID,
        row.joinDate,
        row.waitlistStatus
    ));
}
}


// Export the DAO so other classes can access waitlist records
module.exports = WaitlistDAO;
