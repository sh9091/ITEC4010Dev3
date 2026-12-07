# Technology Resource Rental System

Overview

This project is a prototype of a technology resource rental system for York University library users. It allows customers to browse resources, reserve available equipment, join waitlists, and manage reservations.

Features

- Browse and search technology resources
- View availability and condition
- Reserve available resources
- Join and leave waitlists
- View reservation and waitlist status
- Cancel reservations
- Automatically promote the next customer on a waitlist
- Block customers with outstanding fees from making reservations
- Prevent damaged resources from being reserved
- Store data using SQLite

How to Run

1. Open Terminal and go to the project folder:
cd ~/Downloads/ITEC4010Dev3


2. Install dependencies:
npm install


3. Start the server:
node --watch server.js


4. Open the website:
http://localhost:3000


Reset the Database

To reset the prototype to the original sample data:
rm database/rental.db
node --watch server.js

Prototype Demo

For presentation purposes, the pickup deadline is temporarily set to 3 minutes so the reservation expiration process can be demonstrated.

The actual system requirement is a 12-business-hour pickup window.

Implemented

- Resource catalogue and search
- Reservations
- Waitlists
- Reservation cancellation
- Automatic waitlist promotion
- Reservation expiration
- Outstanding-fee restriction
- SQLite database storage

 Simulated / Future Improvements

- York University login/authentication
- Email or SMS notifications
- University payment integration
- Full staff pickup and return process
- Live library operating hours and holiday schedules

 Authors

Adanna Bielu  
Salma Hassan

ITEC 4010 — Systems Analysis & Design II