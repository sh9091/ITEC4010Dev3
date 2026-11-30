// Default demo customer is Alex Smith
let currentCustomerID = 1;


// ---------------------------------------
// SHARED FRONTEND FUNCTIONS
// ---------------------------------------

// Send an HTTP request to server.js
async function apiRequest(url, options = {}) {

    // Send the request to the backend
    const response = await fetch(url, options);

    // Convert the response from JSON into a JavaScript object
    const data = await response.json();

    // Check whether the backend returned an error
    if (!response.ok) {
        throw new Error(data.message || "Request failed.");
    }

    // Return the data received from the backend
    return data;
}


// Add a cell containing text to an HTML table row
function addTableCell(row, value) {

    // Create a new table cell
    const cell = row.insertCell();

    // Display the supplied value
    cell.textContent = value;

    // Return the cell
    return cell;
}


// Display information about the selected customer
async function displayCustomer() {

    // Retrieve the customer's information from the backend
    const customer = await apiRequest(
        `/api/customer?customerID=${currentCustomerID}`
    );

    // Display the customer's name
    document.getElementById("customerName").textContent =
        `Name: ${customer.name}`;

    // Display the customer type
    document.getElementById("customerType").textContent =
        `Type: ${customer.customerType}`;

    // Display the customer's outstanding fees
    document.getElementById("outstandingFees").textContent =
        `Outstanding Fees: $${customer.outstandingFees.toFixed(2)}`;

    // Display a warning if the customer cannot reserve equipment
    document.getElementById("accountWarning").textContent =
        customer.canReserve
            ? ""
            : "Your account is restricted from making reservations.";
}


// ---------------------------------------
// RESOURCE CATALOGUE BOUNDARY CLASS
// ---------------------------------------

class ResourceCataloguePage {

    // Retrieve and display matching technology resources
    async displayResources(keyword = "") {

        try {

            // Send a request to server.js
            // server.js calls ResourceController.searchResources()
            const resources = await apiRequest(
                `/api/resources?keyword=${encodeURIComponent(keyword)}`
            );

            // Retrieve the resource table
            const table = document.getElementById("resourceTable");

            // Remove previously displayed resources
            table.replaceChildren();

            // Check whether any matching resources were found
            if (resources.length === 0) {

                // Display an empty search result
                const row = table.insertRow();
                const cell = addTableCell(row, "No resources found.");
                cell.colSpan = 4;

                return;
            }

            // Display each resource in a separate table row
            resources.forEach(resource => {

                // Create a new table row
                const row = table.insertRow();

                // Display the resource's information
                addTableCell(row, resource.resourceName);
                addTableCell(row, resource.resourceType);
                addTableCell(row, resource.availability);

                // Create the cell for the View button
                const actionCell = row.insertCell();

                // Create the View button
                const button = document.createElement("button");

                button.textContent = "View";

                // Display resource details when the button is clicked
                button.onclick = () => {
                    resourceDetailsPage.displayResourceDetails(
                        resource.resourceID
                    );
                };

                // Add the button to the table row
                actionCell.appendChild(button);
            });

        } catch (error) {

            // Display errors returned by the backend
            alert(error.message);
        }
    }


    // Retrieve the search keyword and search for resources
    searchResources() {

        // Retrieve the value entered into the search field
        const keyword =
            document.getElementById("searchInput").value;

        // Display matching technology resources
        this.displayResources(keyword);
    }


    // Clear the search and display the entire catalogue
    clearSearch() {

        // Clear the search input
        document.getElementById("searchInput").value = "";

        // Retrieve all resources
        this.displayResources();
    }
}


// Create an instance of the catalogue boundary class
const resourceCataloguePage = new ResourceCataloguePage();


// Connect the Search button to the boundary class
document.getElementById("searchButton").onclick = () => {
    resourceCataloguePage.searchResources();
};


// Connect the Clear button to the boundary class
document.getElementById("clearButton").onclick = () => {
    resourceCataloguePage.clearSearch();
};
