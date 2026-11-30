const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

// Create or open the database
const db = new Database(
    path.join(__dirname, "rental.db")
);

// Enable foreign key constraints
db.pragma("foreign_keys = ON");

// Read the database schema
const schema = fs.readFileSync(
    path.join(__dirname, "schema.sql"),
    "utf8"
);

// Read the sample data
const seed = fs.readFileSync(
    path.join(__dirname, "seed.sql"),
    "utf8"
);

// Create database tables
db.exec(schema);

// Insert sample data
db.transaction(() => {
    db.exec(seed);
})();

console.log("Database initialized successfully.");
console.log("Sample data inserted successfully.");

module.exports = db;
