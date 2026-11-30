// Entity class representing an individual waitlist entry
class WaitlistEntry {

    // Constructor used to initialize a WaitlistEntry object
    constructor(waitlistEntryID, customerID, resourceID,
                joinDate, waitlistStatus = "WAITING") {

        // Unique identifier assigned to the waitlist entry
        this.waitlistEntryID = waitlistEntryID;

        // Identifier of the customer who joined the waitlist
        this.customerID = customerID;

        // Identifier of the technology resource being requested
        this.resourceID = resourceID;

        // Date and time when the customer joined the waitlist
        this.joinDate = joinDate;

        // Current status of the waitlist entry
        // Defaults to WAITING when a new entry is created
        this.waitlistStatus = waitlistStatus;
    }

    // Returns the waitlist entry's unique identifier
    getWaitlistEntryID() {
        return this.waitlistEntryID;
    }

    // Returns the ID of the customer associated with the entry
    getCustomerID() {
        return this.customerID;
    }

    // Returns the ID of the requested resource
    getResourceID() {
        return this.resourceID;
    }

    // Returns the date and time the customer joined the waitlist
    getJoinDate() {
        return this.joinDate;
    }

    // Returns the current status of the waitlist entry
    getWaitlistStatus() {
        return this.waitlistStatus;
    }

    // Checks whether the customer is still waiting for the resource
    isWaiting() {
        return this.waitlistStatus === "WAITING";
    }

    // Cancels the waitlist entry when a customer leaves the waitlist
    cancel() {

        // Only waiting entries can be cancelled
        if (!this.isWaiting()) {
            return false;
        }

        // Update the status to CANCELLED
        this.waitlistStatus = "CANCELLED";

        return true;
    }

    // Marks the entry as selected when the resource becomes available
    markSelected() {

        // Only waiting entries can be selected
        if (!this.isWaiting()) {
            return false;
        }

        // Update the status to SELECTED
        this.waitlistStatus = "SELECTED";

        return true;
    }
}

// Export the class so controllers and DAOs can use it
module.exports = WaitlistEntry;
