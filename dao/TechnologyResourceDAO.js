// Import the SQLite database connection
const db = require("../database/database");

// Import the TechnologyResource entity class
const TechnologyResource = require("../entity/TechnologyResource");

// Import WaitlistDAO to retrieve a resource's waitlist entries
const WaitlistDAO = require("./WaitlistDAO");

// Data access class responsible for managing technology resource records
class TechnologyResourceDAO {

    // Retrieves a technology resource using its unique ID
    static findByID(resourceID) {

        // SQL query used to retrieve a specific resource
        const sql = `
            SELECT *
            FROM TechnologyResource
            WHERE resourceID = ?
        `;

        // Execute the query using the supplied resource ID
        const row = db.prepare(sql).get(resourceID);

        // Return null if the requested resource does not exist
        if (!row) {
            return null;
        }

        // Retrieve the active waitlist entries for this resource
        const waitlistEntries =
            WaitlistDAO.findByResourceID(resourceID);

        // Construct a TechnologyResource object
        // Include the resource's associated waitlist entries
        return new TechnologyResource(
            row.resourceID,
            row.resourceName,
            row.resourceType,
            row.availability,
            row.condition,
            waitlistEntries
        );
    }

    // Saves a newly created technology resource to the database
    static save(resource) {

        // SQL statement used to insert a new resource
        const sql = `
            INSERT INTO TechnologyResource (
                resourceName,
                resourceType,
                availability,
                condition
            )
            VALUES (?, ?, ?, ?)
        `;

        // Execute the INSERT statement using the object's attributes
        const result = db.prepare(sql).run(
            resource.getResourceName(),
            resource.getResourceType(),
            resource.getAvailability(),
            resource.getCondition()
        );

        // Assign the automatically generated resource ID to the object
        resource.resourceID = Number(result.lastInsertRowid);
    }

    // Updates an existing technology resource in the database
    static update(resource) {

        // SQL statement used to update the resource's information
        const sql = `
            UPDATE TechnologyResource
            SET resourceName = ?,
                resourceType = ?,
                availability = ?,
                condition = ?
            WHERE resourceID = ?
        `;

        // Execute the UPDATE statement using the entity's current values
        db.prepare(sql).run(
            resource.getResourceName(),
            resource.getResourceType(),
            resource.getAvailability(),
            resource.getCondition(),
            resource.getResourceID()
        );
    }

    // Searches the catalogue using a keyword
    // Supports functional requirement FR-04
    static search(keyword) {

        // Search for resources whose name or type matches the keyword
        const sql = `
            SELECT *
            FROM TechnologyResource
            WHERE resourceName LIKE ?
                OR resourceType LIKE ?
            ORDER BY resourceName ASC
        `;

        // Add SQL wildcard characters before and after the keyword
        // This allows partial matches instead of exact matches
        const searchTerm = "%" + keyword + "%";

        // Execute the query and retrieve all matching resources
        const rows = db.prepare(sql).all(
            searchTerm,
            searchTerm
        );

        // Convert each matching record into a TechnologyResource object
        return rows.map(row => new TechnologyResource(
            row.resourceID,
            row.resourceName,
            row.resourceType,
            row.availability,
            row.condition,

            // Retrieve the resource's associated waitlist entries
            WaitlistDAO.findByResourceID(row.resourceID)
        ));
    }

    // Retrieves all technology resources from the database
    // Additional helper method used to display the resource catalogue
    // Supports functional requirement FR-03
    static findAll() {

        // SQL query used to retrieve all technology resources
        const sql = `
            SELECT *
            FROM TechnologyResource
            ORDER BY resourceName ASC
        `;

        // Execute the query and retrieve every resource
        const rows = db.prepare(sql).all();

        // Convert each record into a TechnologyResource object
        return rows.map(row => new TechnologyResource(
            row.resourceID,
            row.resourceName,
            row.resourceType,
            row.availability,
            row.condition,

            // Populate the resource's waitlist array
            WaitlistDAO.findByResourceID(row.resourceID)
        ));
    }
}

// Export the DAO so controllers can access resource information
module.exports = TechnologyResourceDAO;
