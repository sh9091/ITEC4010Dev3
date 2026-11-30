CREATE TABLE IF NOT EXISTS User (
    userID INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS Customer (
    userID INTEGER PRIMARY KEY,
    customerType TEXT NOT NULL,
    accountRestricted INTEGER NOT NULL DEFAULT 0,
    outstandingFees REAL NOT NULL DEFAULT 0,

    FOREIGN KEY (userID) REFERENCES User(userID)
);

CREATE TABLE IF NOT EXISTS TechnologyResource (
    resourceID INTEGER PRIMARY KEY AUTOINCREMENT,
    resourceName TEXT NOT NULL,
    resourceType TEXT NOT NULL,
    availability TEXT NOT NULL DEFAULT 'AVAILABLE',
    condition TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS Reservation (
    reservationID INTEGER PRIMARY KEY AUTOINCREMENT,
    customerID INTEGER NOT NULL,
    resourceID INTEGER NOT NULL,
    reservationDate TEXT NOT NULL,
    pickupDeadline TEXT NOT NULL,
    reservationStatus TEXT NOT NULL DEFAULT 'ACTIVE',

    FOREIGN KEY (customerID) REFERENCES Customer(userID),
    FOREIGN KEY (resourceID) REFERENCES TechnologyResource(resourceID)
);

CREATE TABLE IF NOT EXISTS WaitlistEntry (
    waitlistEntryID INTEGER PRIMARY KEY AUTOINCREMENT,
    customerID INTEGER NOT NULL,
    resourceID INTEGER NOT NULL,
    joinDate TEXT NOT NULL,
    waitlistStatus TEXT NOT NULL DEFAULT 'WAITING',

    FOREIGN KEY (customerID) REFERENCES Customer(userID),
    FOREIGN KEY (resourceID) REFERENCES TechnologyResource(resourceID)
);

CREATE UNIQUE INDEX IF NOT EXISTS unique_active_reservation
ON Reservation(resourceID)
WHERE reservationStatus = 'ACTIVE';

CREATE UNIQUE INDEX IF NOT EXISTS unique_waitlist_entry
ON WaitlistEntry(customerID, resourceID)
WHERE waitlistStatus = 'WAITING';
