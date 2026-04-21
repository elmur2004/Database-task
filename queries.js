/**
 * Database lab — queries.js
 * ---------------------
 * Standalone script: connect to the same DB, run example aggregate SELECTs.
 * Run after you have submitted at least one CV via the web form:
 *   node queries.js
 *   npm run queries
 */

const { connectDb, getPool } = require('./db');

async function runQueries() {
  await connectDb();
  const pool = getPool();

  // —— QUERY 1: COUNT — how many courses per person (LEFT JOIN keeps people with 0 courses)
  console.log('\n── QUERY 1: Number of courses per person ──');

  const [courseCounts] = await pool.query(`
    SELECT p.fName, p.lName, COUNT(c.idcourse) AS courseCount
    FROM person p
    LEFT JOIN course c ON c.person_idperson = p.idperson
    GROUP BY p.idperson
    ORDER BY courseCount DESC
  `);

  courseCounts.forEach(row =>
    console.log(`  ${row.fName} ${row.lName} → ${row.courseCount} course(s)`)
  );

  // —— QUERY 2: only persons with more than 1 project
  console.log('\n── QUERY 2: Persons with more than 1 project ──');

  const [topPerson] = await pool.query(`
    SELECT p.fName, p.lName, COUNT(pr.idproject) AS projectCount
    FROM person p
    INNER JOIN project pr ON pr.person_idperson = p.idperson
    GROUP BY p.idperson
    HAVING projectCount > 1
    ORDER BY projectCount DESC
  `);

  if (topPerson.length > 0) {
    topPerson.forEach(t =>
      console.log(`  ${t.fName} ${t.lName} — ${t.projectCount} project(s)`)
    );
  } else {
    console.log('  No data yet.');
  }

  // —— QUERY 3: DISTINCT — list unique countries in person table
  console.log('\n── QUERY 3: Unique countries ──');

  const [distinctCountries] = await pool.query(`
    SELECT DISTINCT country
    FROM person
    ORDER BY country ASC
  `);

  distinctCountries.forEach(row =>
    console.log(`  ${row.country || 'N/A'}`)
  );

  // —— QUERY 4: DELETE — remove persons with no city set
  // console.log('\n── QUERY 4: Delete persons with no city ──');

  // const [deleteResult] = await pool.query(`
  //   DELETE FROM person
  //   WHERE city IS NULL OR city = ''
  // `);

  // console.log(`  Deleted ${deleteResult.affectedRows} person(s) with no city.`);

  // —— QUERY 5: UPDATE — update email for person with id = 1
  console.log('\n── QUERY 5: Update email for person with id = 1 ──');

  const [updateResult] = await pool.query(`
    UPDATE person p SET p.email = 'test@updated.com' where p.idperson = 1 ;
  `);
  console.log(`  Updated ${updateResult.affectedRows} person(s) email(s).`);


  // ======================================== TASK =============================================================

  // —— TASK 1: Persons enrolled in MORE THAN 2 courses (full name + course count)
  console.log('\n── TASK 1: Persons enrolled in more than 2 courses ──');

  const [task1] = await pool.query(`
    SELECT CONCAT(p.fName, ' ', p.lName) AS fullName,
           COUNT(c.idcourse)             AS courseCount
    FROM   person p
    INNER  JOIN course c ON c.person_idperson = p.idperson
    GROUP  BY p.idperson
    HAVING courseCount > 2
    ORDER  BY courseCount DESC
  `);

  if (task1.length > 0) {
    task1.forEach(r =>
      console.log(`  ${r.fullName} → ${r.courseCount} course(s)`)
    );
  } else {
    console.log('  No person has more than 2 courses yet.');
  }

  // —— TASK 2: Each distinct country + number of persons in it (only countries with > 2 persons)
  console.log('\n── TASK 2: Countries with more than 2 persons ──');

  const [task2] = await pool.query(`
    SELECT country,
           COUNT(*) AS personCount
    FROM   person
    WHERE  country IS NOT NULL AND country <> ''
    GROUP  BY country
    HAVING personCount > 2
    ORDER  BY personCount DESC
  `);

  if (task2.length > 0) {
    task2.forEach(r =>
      console.log(`  ${r.country} → ${r.personCount} person(s)`)
    );
  } else {
    console.log('  No country has more than 2 persons yet.');
  }

  // —— TASK 3: UPDATE email of every person with at least 1 project to fName + lName + '@company.com'
  console.log('\n── TASK 3: Update email for persons with at least one project ──');

  const [task3] = await pool.query(`
    UPDATE person p
    INNER JOIN (
      SELECT DISTINCT person_idperson
      FROM   project
      WHERE  person_idperson IS NOT NULL
    ) pr ON pr.person_idperson = p.idperson
    SET p.Email = CONCAT(p.fName, p.lName, '@company.com')
  `);
  console.log(`  Updated ${task3.affectedRows} person(s) email(s).`);

  // —— TASK 4: DELETE all courses belonging to persons from a specific country
  const targetCountry = 'Egypt'; // ← change this to whichever country you want to clean up
  console.log(`\n── TASK 4: Delete all courses for persons from "${targetCountry}" ──`);

  const [task4] = await pool.query(
    `
      DELETE c
      FROM   course c
      INNER  JOIN person p ON p.idperson = c.person_idperson
      WHERE  p.country = ?
    `,
    [targetCountry]
  );
  console.log(`  Deleted ${task4.affectedRows} course(s) belonging to persons from ${targetCountry}.`);

  // —— TASK 5: Avg number of languages per person, grouped by country (only avg > 1)
  console.log('\n── TASK 5: Average languages per person, by country (avg > 1) ──');

  const [task5] = await pool.query(`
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
    ORDER  BY avgLanguages DESC
  `);

  if (task5.length > 0) {
    task5.forEach(r =>
      console.log(`  ${r.country} → avg ${r.avgLanguages} language(s)/person`)
    );
  } else {
    console.log('  No country has an average above 1 language per person yet.');
  }

  await pool.end();
}

runQueries().catch(err => console.error('Error:', err.message));
