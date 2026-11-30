// Import the SQLite database connection
const db = require("../database/database");

// Import the User and Customer entity classes
const User = require("../entity/User");
const Customer = require("../entity/Customer");

// Data access object responsible for managing user information
class UserDAO {

    // Retrieves a user from the database using their unique ID
    static findByID(userID) {

        // SQL query that joins the User and Customer tables
        // LEFT JOIN allows users without a Customer record
        // to also be retrieved
        const sql = `
            SELECT
                u.userID,
                u.name,
                u.email,
                c.customerType,
                c.accountRestricted,
                c.outstandingFees
            FROM User u
            LEFT JOIN Customer c
                ON u.userID = c.userID
            WHERE u.userID = ?
        `;

        // Prepare and execute the SQL query
        // The question mark is replaced safely with the user ID
        const row = db.prepare(sql).get(userID);

        // Return null if the requested user does not exist
        if (!row) {
            return null;
        }

        // If the user has a corresponding Customer record,
        // create and return a Customer object
        if (row.customerType !== null) {
            return new Customer(
                row.userID,
                row.name,
                row.email,
                row.customerType,
                row.accountRestricted,
                row.outstandingFees
            );
        }

        // Otherwise, create and return a general User object
        return new User(
            row.userID,
            row.name,
            row.email
        );
    }

    // Saves a new User or Customer object to the database
    static save(user) {

        // Execute both inserts within one database transaction
        // If either insert fails, all changes are rolled back
        const saveUser = db.transaction(() => {

            // SQL statement used to insert the common user information
            const userSQL = `
                INSERT INTO User (userID, name, email)
                VALUES (?, ?, ?)
            `;

            // Insert the user's information into the User table
            db.prepare(userSQL).run(
                user.getUserID(),
                user.getName(),
                user.getEmail()
            );

            // Check whether the user object is a Customer
            if (user instanceof Customer) {

                // SQL statement used to insert customer-specific data
                const customerSQL = `
                    INSERT INTO Customer (
                        userID,
                        customerType,
                        accountRestricted,
                        outstandingFees
                    )
                    VALUES (?, ?, ?, ?)
                `;

                // Insert the customer information into the Customer table
                db.prepare(customerSQL).run(
                    user.getUserID(),
                    user.getCustomerType(),

                    // Convert the JavaScript boolean into 0 or 1
                    user.isAccountRestricted() ? 1 : 0,

                    user.getOutstandingFees()
                );
            }
        });

        // Execute the database transaction
        saveUser();
    }
}

// Export the DAO so controllers can access user information
module.exports = UserDAO;
