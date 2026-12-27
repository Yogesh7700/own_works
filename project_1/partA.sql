CREATE DATABASE InventoryDB;
USE InventoryDB;
CREATE TABLE Supplier (
    SID VARCHAR(10) PRIMARY KEY,
    Sname VARCHAR(50),
    branch VARCHAR(50),
    city VARCHAR(50),
    phone VARCHAR(15)
);
CREATE TABLE Part (
    PID VARCHAR(10) PRIMARY KEY,
    Pname VARCHAR(50),
    color VARCHAR(20),
    price DECIMAL(10, 2)
);
CREATE TABLE Supplies (
    SID VARCHAR(10),
    PID VARCHAR(10),
    qty INT,
    date_supplied DATE,
    FOREIGN KEY (SID) REFERENCES Supplier(SID),
    FOREIGN KEY (PID) REFERENCES Part(PID)
);
INSERT INTO Supplier (SID, Sname, branch, city, phone) VALUES
('S01', 'TechSource', 'Downtown', 'New York', '212-555-0101'),
('S02', 'ElectroWorld', 'Westside', 'San Francisco', '415-555-0202'),
('S03', 'BuildIt Inc', 'North', 'Chicago', '312-555-0303'),
('S04', 'Alpha Supply', 'East', 'Boston', '617-555-0404'),
('S05', 'Omega Parts', 'South', 'Austin', '512-555-0505');
INSERT INTO Part (PID, Pname, color, price) VALUES
('P01', 'Keyboard', 'Black', 25.00),
('P02', 'Mouse', 'White', 15.50),
('P03', 'Monitor', 'Silver', 150.00),
('P04', 'USB Cable', 'Blue', 5.00),
('P05', 'Webcam', 'Black', 45.00);
INSERT INTO Supplies (SID, PID, qty, date_supplied) VALUES
('S01', 'P01', 100, '2023-10-01'),
('S02', 'P03', 20, '2023-10-05'),
('S03', 'P02', 50, '2023-10-10'),
('S01', 'P04', 200, '2023-10-12'),
('S04', 'P05', 30, '2023-10-15'),
('S05', 'P01', 75, '2023-10-20');
SELECT * FROM Supplier;
SELECT * FROM Part;
SELECT * FROM Supplies;
SELECT Sname, city
FROM Supplier;
SELECT Sname, phone
FROM Supplier
WHERE city = 'austin';
INSERT INTO Supplier (SID, Sname, branch, city, phone)
VALUES ('S06', 'Delhi Tech', 'North Branch', 'Delhi', '011-555-0909');
SELECT Sname, phone
FROM Supplier
WHERE city = 'Delhi';


SELECT Sname 
FROM Supplier 
WHERE Sname LIKE '%lk%';
SELECT Sname 
FROM Supplier 
WHERE Sname LIKE '_R%';
SELECT Sname 
FROM Supplier 
WHERE Sname LIKE 'V%A';
-- Adds 'TalkTalk' (Contains 'lk')
INSERT INTO Supplier (SID, Sname, branch, city, phone) 
VALUES ('S10', 'TalkTalk', 'West', 'London', '555-0010');

-- Adds 'DreamWorks' ('r' is in the 2nd position)
INSERT INTO Supplier (SID, Sname, branch, city, phone) 
VALUES ('S11', 'DreamWorks', 'Studio', 'LA', '555-0011');

-- Adds 'Victoria' (Starts with V, ends with a)
INSERT INTO Supplier (SID, Sname, branch, city, phone) 
VALUES ('S12', 'Victoria', 'Main', 'Sydney', '555-0012');

#5
USE InventoryDB;
SELECT 
    MIN(price) AS Minimum_Cost, 
    MAX(price) AS Maximum_Cost, 
    AVG(price) AS Average_Cost, 
    SUM(price) AS Total_Sum_Cost
FROM Part;

SELECT COUNT(*) AS Total_Part_Count
FROM Part;

SELECT AVG(P.price) AS Average_Supply_Cost
FROM Part P
JOIN Supplies S ON P.PID = S.PID
JOIN Supplier Sup ON S.SID = Sup.SID
WHERE Sup.Sname = 'TechSource';

#6
SELECT color, SUM(price) AS Total_Price
FROM Part
GROUP BY color
ORDER BY Total_Price DESC;

INSERT INTO Supplier (SID, Sname, branch, city, phone) VALUES 
('S08', 'City Supplies', 'Downtown', 'New York', '212-555-9999'),
('S133', 'Metro Parts', 'Downtown', 'New York', '212-555-8888');
SELECT branch, COUNT(SID) AS Supplier_Count
FROM Supplier
GROUP BY branch
HAVING COUNT(SID) > 2;

#6
ALTER TABLE Supplier 
MODIFY phone VARCHAR(20);

ALTER TABLE Supplier 
change city address varchar(50);

ALTER TABLE Supplies DROP FOREIGN KEY supplies_ibfk_2; 
DROP TABLE Part;