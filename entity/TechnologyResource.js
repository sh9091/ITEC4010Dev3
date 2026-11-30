// Entity class representing a technology resource
class TechnologyResource {

    // Constructor used to initialize a TechnologyResource object
    constructor(resourceID, resourceName, resourceType,
                availability, condition, waitlistEntries = []) {

        // Unique identifier assigned to the resource
        this.resourceID = resourceID;

        // Name of the technology resource
        this.resourceName = resourceName;

        // Type of resource, such as Laptop, Camera or Tablet
        this.resourceType = resourceType;

        // Current availability status of the resource
        this.availability = availability;

        // Physical condition of the resource
        this.condition = condition;

        // Array containing the resource's waitlist entries
        // Defaults to an empty array if no entries are provided
        this.waitlistEntries = waitlistEntries;
    }

    // Returns the resource's unique identifier
    getResourceID() {
        return this.resourceID;
    }

    // Returns the resource's name
    getResourceName() {
        return this.resourceName;
    }

    // Returns the resource's type
    getResourceType() {
        return this.resourceType;
    }

    // Returns the current availability status
    getAvailability() {
        return this.availability;
    }

    // Returns the physical condition of the resource
    getCondition() {
        return this.condition;
    }

    // Checks whether the resource is available for reservation
    // Returns true if the resource has an AVAILABLE status
    checkAvailability() {
        return this.availability === "AVAILABLE";
    }

    // Updates the resource's availability status
    updateAvailability(status) {
        this.availability = status;
    }

    // Adds a WaitlistEntry object to the resource's waitlist
    addWaitlistEntry(entry) {
        this.waitlistEntries.push(entry);
    }

    // Returns the resource's active waitlist entries
    // Excludes cancelled and selected entries
    getWaitlistEntries() {
        return this.waitlistEntries.filter(
            entry => entry.getWaitlistStatus() === "WAITING"
        );
    }

    // Checks whether any customers are waiting for the resource
    hasWaitlist() {
        return this.getWaitlistEntries().length > 0;
    }

    // Removes an entry from the resource's active waitlist
    // The entry is marked as cancelled to preserve its history
    removeWaitlistEntry(waitlistEntryID) {

        // Find the active entry with the matching ID
        const entry = this.getWaitlistEntries().find(
            entry => entry.getWaitlistEntryID() === waitlistEntryID
        );

        // Cancel the entry if it exists
        if (entry) {
            entry.cancel();
            return true;
        }

        // Return false if the entry was not found
        return false;
    }

    // Returns a customer's position in the active waitlist
    getWaitlistPosition(customerID) {

        // Find the customer's index in the active waitlist
        const index = this.getWaitlistEntries().findIndex(
            entry => entry.getCustomerID() === customerID
        );

        // Return null if the customer is not on the waitlist
        if (index === -1) {
            return null;
        }

        // Add one because JavaScript arrays start at index zero
        return index + 1;
    }

    // Returns the first customer entry in the active waitlist
    // Returns null if no customers are waiting
    getNextWaitlistEntry() {
        return this.getWaitlistEntries()[0] || null;
    }
}

// Export the class so controllers and DAOs can use it
module.exports = TechnologyResource;
