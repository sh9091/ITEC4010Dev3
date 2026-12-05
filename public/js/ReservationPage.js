let currentReservations = [];
let currentWaitlists = [];

// Boundary class responsible for displaying reservations
// and waitlist information
class ReservationPage {

    // Retrieve and display the customer's reservations
    async displayReservations() {

        // Request reservations belonging to the selected customer
        // server.js calls ReservationController.getCustomerReservations()
        const reservations = await apiRequest(
            `/api/reservations?customerID=${currentCustomerID}`
        );

        currentReservations = reservations;

        // Retrieve the reservation table
        const table =
            document.getElementById("reservationTable");

        // Remove previously displayed reservations
        table.replaceChildren();

        // Display a message if the customer has no reservations
        if (reservations.length === 0) {

            const row = table.insertRow();
            const cell = addTableCell(row, "No reservations.");
            cell.colSpan = 4;

            return;
        }
 
        // Display each reservation in a separate row
        reservations.forEach(reservation => {

            // Create a new table row
            const row = table.insertRow();

            // Display the resource name
            addTableCell(row, reservation.resourceName);

            // Convert and display the pickup deadline
            addTableCell(
                row,
                new Date(reservation.pickupDeadline).toLocaleString("en-CA", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit"
                })
            );

            // Display the reservation status
            addTableCell(row, reservation.reservationStatus);

            // Create the action cell
            const actionCell = row.insertCell();

            // Only active reservations can be cancelled
            if (reservation.reservationStatus === "ACTIVE") {

                // Create a cancellation button
                const button = document.createElement("button");

                button.textContent = "Cancel";

                // Cancel the reservation when clicked
                button.onclick = () => {
                    this.cancelReservation(
                        reservation.reservationID
                    );
                };

                // Add the button to the table
                actionCell.appendChild(button);
            }
        });
    }


    // Cancel an existing reservation
    async cancelReservation(reservationID) {

        try {

            // Ask the customer to confirm the cancellation
            if (!confirm("Cancel this reservation?")) {
                return;
            }

            // Send a cancellation request to the backend
            // server.js calls ReservationController.cancelReservation()
            const result = await apiRequest(
                `/api/reservations/${reservationID}` +
                `?customerID=${currentCustomerID}`,
                {
                    method: "DELETE"
                }
            );

            // Display the cancellation confirmation
            alert(result.message);

            // Refresh the resource and reservation information
            await refreshPage();

        } catch (error) {

            // Display the backend error
            alert(error.message);
        }
    }


    // Retrieve and display the customer's waitlist entries
    async displayWaitlists() {

        // Request waitlist entries for the selected customer
        // server.js calls WaitlistController.getCustomerWaitlistEntries()
        const entries = await apiRequest(
            `/api/waitlists?customerID=${currentCustomerID}`
        );

        currentWaitlists = entries;

        const activeEntries = entries.filter(
            entry => entry.waitlistStatus === "WAITING"
        );

        // Retrieve the waitlist table
        const table = document.getElementById("waitlistTable");

        // Remove previously displayed entries
        table.replaceChildren();

        // Display a message if the customer has no entries
        if (activeEntries.length === 0) {

            const row = table.insertRow();
            const cell = addTableCell(row, "No waitlist entries.");
            cell.colSpan = 4;

            return;
        }

        // Display each waitlist entry
        activeEntries.forEach(entry => {

            // Create a new table row
            const row = table.insertRow();

            // Display the resource name
            addTableCell(row, entry.resourceName);

            // Display the customer's current waitlist position
            // Selected or cancelled entries have no active position
            addTableCell(row, entry.position ?? "-");

            // Display the waitlist status
            addTableCell(row, entry.waitlistStatus);

            // Create the action cell
            const actionCell = row.insertCell();

            // Only active waitlist entries can be cancelled
            if (entry.waitlistStatus === "WAITING") {

                // Create a Leave Waitlist button
                const button = document.createElement("button");

                button.textContent = "Leave Waitlist";

                // Remove the customer from the waitlist when clicked
                button.onclick = () => {
                    this.leaveWaitlist(entry.waitlistEntryID);
                };

                // Add the button to the table
                actionCell.appendChild(button);
            }
        });
    }


    // Remove the customer from a waitlist
    async leaveWaitlist(waitlistEntryID) {

        try {

            // Ask the customer to confirm
            if (!confirm("Leave this waitlist?")) {
                return;
            }

            // Send a request to the backend
            // server.js calls WaitlistController.leaveWaitlist()
            const result = await apiRequest(
                `/api/waitlists/${waitlistEntryID}` +
                `?customerID=${currentCustomerID}`,
                {
                    method: "DELETE"
                }
            );

            // Display the confirmation
            alert(result.message);

            // Refresh the displayed information
            await refreshPage();

        } catch (error) {

            // Display the backend error
            alert(error.message);
        }
    }
}


// Create an instance of the reservation boundary class
const reservationPage = new ReservationPage();


// ---------------------------------------
// PAGE INITIALIZATION AND REFRESHING
// ---------------------------------------

// Refresh the information displayed on the website
async function refreshPage() {

    try {

        // Display the selected customer's information
        await displayCustomer();

        // Retrieve the current search keyword
        const keyword =
            document.getElementById("searchInput").value;

        // Refresh the resource catalogue
        await resourceCataloguePage.displayResources(keyword);

        // Refresh the customer's reservations
        await reservationPage.displayReservations();

        // Refresh the customer's waitlist entries
        await reservationPage.displayWaitlists();

        // Refresh resource details if a resource is selected
        if (resourceDetailsPage.selectedResourceID !== null) {

            await resourceDetailsPage.displayResourceDetails(
                resourceDetailsPage.selectedResourceID
            );
        }

    } catch (error) {

        // Display any errors encountered during the refresh
        alert(error.message);
    }
}


// Detect when another demo customer is selected
document.getElementById("customerSelect").onchange = event => {

    // Update the current customer ID
    currentCustomerID = Number(event.target.value);

    // Clear the previously selected resource
    resourceDetailsPage.clearDetails();

    // Display information belonging to the new customer
    refreshPage();
};


// Load the website's information when the page opens
refreshPage();
