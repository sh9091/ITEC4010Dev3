// Superclass representing a user of the Technology Resource Rental System
class User {

    // Constructor used to initialize a User object
    constructor(userID, name, email) {

        // Unique identifier assigned to the user
        this.userID = userID;

        // Full name of the user
        this.name = name;

        // Email address of the user
        this.email = email;
    }

    // Returns the user's unique identifier
    getUserID() {
        return this.userID;
    }

    // Returns the user's full name
    getName() {
        return this.name;
    }

    // Returns the user's email address
    getEmail() {
        return this.email;
    }
}

// Export the User class so other classes can import and use it
module.exports = User;