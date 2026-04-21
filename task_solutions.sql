-- ============================================================================
-- Lab 7 — CRUD Task Solutions
-- Computer & Systems Engineering · Zagazig University
-- ============================================================================
-- Run on the `mycvproject` database (the same one created by db.js).
-- USE mycvproject;
-- ============================================================================


-- ---------------------------------------------------------------------------
-- TASK 1
-- Show persons who are enrolled in MORE THAN 2 courses.
-- Display their full name and the course count.
-- ---------------------------------------------------------------------------
SELECT CONCAT(p.fName, ' ', p.lName) AS fullName,
       COUNT(c.idcourse)             AS courseCount
FROM   person p
INNER  JOIN course c ON c.person_idperson = p.idperson
GROUP  BY p.idperson
HAVING courseCount > 2
ORDER  BY courseCount DESC;


-- ---------------------------------------------------------------------------
-- TASK 2
-- List each distinct country and the number of persons in it.
-- Only show countries with MORE THAN 2 persons.
-- ---------------------------------------------------------------------------
SELECT country,
       COUNT(*) AS personCount
FROM   person
WHERE  country IS NOT NULL AND country <> ''
GROUP  BY country
HAVING personCount > 2
ORDER  BY personCount DESC;


-- ---------------------------------------------------------------------------
-- TASK 3
-- Update the email of all persons who have at least one project.
-- Set it to: firstName + lastName + '@company.com'
-- ---------------------------------------------------------------------------
UPDATE person p
INNER JOIN (
    SELECT DISTINCT person_idperson
    FROM   project
    WHERE  person_idperson IS NOT NULL
) pr ON pr.person_idperson = p.idperson
SET p.Email = CONCAT(p.fName, p.lName, '@company.com');


-- ---------------------------------------------------------------------------
-- TASK 4
-- Delete all courses that belong to persons from a specific country.
-- (Replace 'Egypt' with the country you want to target.)
-- ---------------------------------------------------------------------------
DELETE c
FROM   course c
INNER  JOIN person p ON p.idperson = c.person_idperson
WHERE  p.country = 'Egypt';


-- ---------------------------------------------------------------------------
-- TASK 5
-- Show each country and the AVERAGE number of languages spoken by persons
-- from that country. Only show countries where the average is MORE THAN 1.
-- ---------------------------------------------------------------------------
SELECT sub.country,
       ROUND(AVG(sub.langCount), 2) AS avgLanguages
FROM (
    SELECT p.idperson,
           p.country,
           COUNT(l.idlanguage) AS langCount
    FROM   person   p
    LEFT   JOIN language l ON l.person_idperson = p.idperson
    WHERE  p.country IS NOT NULL AND p.country <> ''
    GROUP  BY p.idperson
) AS sub
GROUP  BY sub.country
HAVING avgLanguages > 1
ORDER  BY avgLanguages DESC;
