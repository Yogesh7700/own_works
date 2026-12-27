use project_1;

create database waste;
create table waste_item(
itemId int primary key,
itemName varchar(255),
isRecyclable boolean,
disposalInstructions text
);
INSERT INTO Waste_item (itemId, itemName, isRecyclable, disposalInstructions)VALUES (1, 'Plastic Water Bottle', TRUE, 'Rinse and put in the blue bin.');
INSERT INTO Waste_item (itemId, itemName, isRecyclable, disposalInstructions)VALUES (2, 'cardboard box', TRUE, 'break down the box and put it in paper bin.');
INSERT INTO Waste_item (itemId, itemName, isRecyclable, disposalInstructions) VALUES (5, 'Glass Jar', TRUE, 'Rinse thoroughly and place in green recycling bin.');
INSERT INTO Waste_item (itemId, itemName, isRecyclable, disposalInstructions) VALUES (3, 'Pizza Box', FALSE, 'If greasy, dispose in general waste. If clean, can be recycled.');
INSERT INTO Waste_item (itemId, itemName, isRecyclable, disposalInstructions) VALUES (4, 'Aluminum Can', TRUE, 'Crush if possible and place in metal recycling.');
INSERT INTO Waste_item (itemId, itemName, isRecyclable, disposalInstructions)VALUES (10, 'Smartphone', TRUE, 'Take to e-waste recycling center. Do not put in regular bins.');
INSERT INTO Waste_item (itemId, itemName, isRecyclable, disposalInstructions) VALUES (6, 'Batteries', TRUE, 'Take to battery recycling drop-off point. Hazardous if landfilled.');
INSERT INTO Waste_item (itemId, itemName, isRecyclable, disposalInstructions) VALUES (7, 'Banana Peel', TRUE, 'Compost in green waste bin or home compost system.');
INSERT INTO Waste_item (itemId, itemName, isRecyclable, disposalInstructions) VALUES (8, 'Coffee Cup', FALSE, 'Most are lined with plastic - dispose in general waste.');
INSERT INTO Waste_item (itemId, itemName, isRecyclable, disposalInstructions) VALUES (9, 'Newspaper', TRUE, 'Place in paper recycling bin. Keep dry.');
CREATE TABLE Disposal_Location (
    locationId INT PRIMARY KEY,
    locationName VARCHAR(255),
    address VARCHAR(255),
    acceptedItems TEXT
);
INSERT INTO Disposal_Location (locationId, locationName, address, acceptedItems)
VALUES (1, 'Community Recycling Center', '123 Main Street', 'Paper, cardboard, plastic bottles, aluminum cans.');

INSERT INTO Disposal_Location (locationId, locationName, address, acceptedItems)
VALUES (2, 'E-Waste Drop-off Point', '456 Oak Avenue', 'Batteries, smartphones, old electronics.');