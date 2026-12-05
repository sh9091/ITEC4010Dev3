// Boundary class responsible for resource details
class ResourceDetailsPage {

    // Store the ID of the currently selected resource
    selectedResourceID = null;


    // Retrieve and display a specific resource
    async displayResourceDetails(resourceID) {

        try {

            // Retrieve the resource from the backend
            // server.js calls ResourceController.getResourceDetails()
            const resource = await apiRequest(
                `/api/resources/${resourceID}`
            );

            // Store the selected resource ID
            this.selectedResourceID = resourceID;

            // Display the resource's information
            document.getElementById("resourceDetails").textContent =
                `${resource.resourceName} | ` +
                `Type: ${resource.resourceType} | ` +
                `Availability: ${resource.availability} | ` +
                `Condition: ${resource.condition}`;

            // Retrieve the reservation button
            const button = document.getElementById("reserveButton");

            // Check whether this customer already has an active reservation
            const hasActiveReservation = currentReservations.some(
                reservation =>
                    reservation.resourceID === resourceID &&
                    reservation.reservationStatus === "ACTIVE"
            );

            // Check whether this customer is already on the waitlist
            const isAlreadyWaiting = currentWaitlists.some(
                entry =>
                    entry.resourceID === resourceID &&
                    entry.waitlistStatus === "WAITING"
            );

            // Reset the button
            button.hidden = false;
            button.disabled = false;

            // Hide the button for damaged or lost resources
            if (resource.availability === "DAMAGED" ||
                resource.availability === "LOST") {

                button.hidden = true;

            } else if (hasActiveReservation) {

                button.textContent = "Already Reserved";
                button.disabled = true;

            } else if (isAlreadyWaiting) {

                button.textContent = "Already on Waitlist";
                button.disabled = true;

            } else {

                button.textContent =
                    resource.availability === "AVAILABLE"
                        ? "Reserve Resource"
                        : "Request / Join Waitlist";
            }

        } catch (error) {

            // Clear the previous resource if retrieval fails
            this.clearDetails();

            // Display the backend error
            alert(error.message);
        }
    }


    // Request the selected technology resource
    async requestReservation() {

        // Stop if no resource has been selected
        if (this.selectedResourceID === null) {
            return;
        }

        try {

            // Send a reservation request to server.js
            // server.js calls ReservationController.requestReservation()
            const result = await apiRequest(
                `/api/reservations?customerID=${currentCustomerID}`,
                {
                    method: "POST",

                    // Specify that the request contains JSON
                    headers: {
                        "Content-Type": "application/json"
                    },

                    // Send the selected resource ID
                    body: JSON.stringify({
                        resourceID: this.selectedResourceID
                    })
                }
            );

            // Display the reservation or waitlist confirmation
            if (result.type === "RESERVATION") {

                // Convert the pickup deadline into readable local time
                const deadline = new Date(
                    result.pickupDeadline
                ).toLocaleString("en-CA", {
                    month: "short",
                    day: "numeric",
                    year: "numeric",
                    hour: "numeric",
                    minute: "2-digit"
                });

                // Display the reservation confirmation
                alert(
                    result.message +
                    "\nPickup deadline: " + deadline
                );

            } else {

                // Display the customer's waitlist position
                alert(
                    result.message +
                    "\nWaitlist position: " + result.position
                );
            }

            // Refresh the page's information after the request
            await refreshPage();

        } catch (error) {

            // Display business-rule errors from the controller
            // Example: customer has outstanding fees
            alert(error.message);
        }
    }


    // Clear the selected resource's details
    clearDetails() {

        // Remove the selected resource ID
        this.selectedResourceID = null;

        // Restore the default details message
        document.getElementById("resourceDetails").textContent =
            "Select a resource from the catalogue.";

        // Hide the reservation button
        document.getElementById("reserveButton").hidden = true;
    }
}


// Create an instance of the resource details boundary
const resourceDetailsPage = new ResourceDetailsPage();


// Connect the reservation button to the boundary class
document.getElementById("reserveButton").onclick = () => {

    resourceDetailsPage.requestReservation();
};
