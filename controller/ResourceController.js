// Import the TechnologyResourceDAO class
// Used to retrieve technology resources from the database
const TechnologyResourceDAO =
    require("../dao/TechnologyResourceDAO");

// Controller class responsible for coordinating
// technology resource operations
class ResourceController {

    // Retrieves all technology resources for the catalogue
    // Supports functional requirement FR-03
    static getAllResources() {

        // Request all resources from the DAO
        const resources =
            TechnologyResourceDAO.findAll();

        // Return the array of TechnologyResource objects
        return resources;
    }

    // Searches the technology resource catalogue
    // Original method from the design class diagram
    // Supports functional requirement FR-04
    static searchResources(keyword) {

        // Check whether the search keyword is missing or empty
        if (!keyword || keyword.trim() === "") {

            // Display the entire catalogue if no keyword is entered
            return this.getAllResources();
        }

        // Remove unnecessary whitespace from the search keyword
        const searchTerm = keyword.trim();

        // Request matching resources from the DAO
        const resources =
            TechnologyResourceDAO.search(searchTerm);

        // Return the matching TechnologyResource objects
        return resources;
    }

    // Retrieves information about a specific technology resource
    // Supports functional requirement FR-05
    static getResourceDetails(resourceID) {

        // Retrieve the resource using its unique ID
        const resource =
            TechnologyResourceDAO.findByID(resourceID);

        // Return null if the requested resource does not exist
        if (!resource) {
            return null;
        }

        // Return the retrieved TechnologyResource object
        return resource;
    }
}

// Export the ResourceController class
// Allows other files to access its methods
module.exports = ResourceController;
