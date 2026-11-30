// Import the User superclass
const User = require("./User");

// Customer subclass that inherits attributes and methods from User
class Customer extends User {

    // Constructor used to initialize a Customer object
    constructor(userID, name, email, customerType,
                accountRestricted, outstandingFees) {

        // Call the superclass constructor to initialize inherited attributes
        super(userID, name, email);

        // Identifies whether the customer is a student or instructor
        this.customerType = customerType;

        // Indicates whether the customer's account is restricted
        // Converts the SQLite integer value (0 or 1) into a boolean
        this.accountRestricted = Boolean(accountRestricted);

        // Stores the total amount of outstanding fees owed by the customer
        this.outstandingFees = outstandingFees;
    }

    // Returns the customer's type (STUDENT or INSTRUCTOR)
    getCustomerType() {
        return this.customerType;
    }

    // Returns the customer's total outstanding fees
    getOutstandingFees() {
        return this.outstandingFees;
    }

    // Checks whether the customer has any outstanding fees
    // Returns true if the amount owed is greater than zero
    hasOutstandingFees() {
        return this.outstandingFees > 0;
    }

    // Checks whether the customer's account is restricted
    isAccountRestricted() {
        return this.accountRestricted;
    }

    // Determines whether the customer is eligible to reserve a resource
    // A customer must have an unrestricted account and no outstanding fees
    // Supports business rule BR-02 and functional requirement FR-25
    canReserve() {
        return !this.isAccountRestricted()
            && !this.hasOutstandingFees();
    }
}

// Export the Customer class so controllers and DAOs can use it
module.exports = Customer;