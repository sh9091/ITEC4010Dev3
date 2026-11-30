-- Sample users
INSERT OR IGNORE INTO User (userID, name, email)
VALUES
    (1, 'Alex Smith', 'alex@example.com'),
    (2, 'Sarah Brown', 'sarah@example.com'),
    (3, 'James Wilson', 'james@example.com'),
    (4, 'Emily Jones', 'emily@example.com');

-- Sample customers
INSERT OR IGNORE INTO Customer
    (userID, customerType, accountRestricted, outstandingFees)
VALUES
    (1, 'STUDENT', 0, 0),
    (2, 'STUDENT', 0, 0),
    (3, 'INSTRUCTOR', 0, 0),
    (4, 'STUDENT', 1, 25.00);

-- Sample technology resources
INSERT OR IGNORE INTO TechnologyResource
    (resourceID, resourceName, resourceType, availability, condition)
VALUES
    (101, 'Dell Latitude 5440', 'Laptop', 'AVAILABLE', 'GOOD'),
    (102, 'Apple MacBook Air', 'Laptop', 'AVAILABLE', 'GOOD'),
    (103, 'Canon EOS Rebel T7', 'Camera', 'RENTED', 'GOOD'),
    (104, 'Apple iPad', 'Tablet', 'AVAILABLE', 'GOOD'),
    (105, 'Logitech C920', 'Webcam', 'AVAILABLE', 'GOOD'),
    (106, 'Sony Digital Camera', 'Camera', 'DAMAGED', 'DAMAGED');
