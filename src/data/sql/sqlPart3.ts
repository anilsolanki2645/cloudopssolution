import type { Chapter } from '../../types/curriculum';

export const sqlPart3Chapters: Chapter[] = [
  {
    id: 'sql-ch9',
    track: 'sql',
    numberLabel: 'Chapter 9',
    title: 'Subqueries: Queries Within Queries',
    tagline: "Yes, Jack, I'd like a two-part question, please.",
    summary:
      'Turn Greg’s List into a real recruiting service! Learn how to nest one SELECT inside another (outer vs. inner queries), follow SQL’s subquery rules, return scalar values in WHERE and SELECT column lists, pair subqueries with NATURAL JOIN, and distinguish noncorrelated subqueries (IN / NOT IN) from correlated subqueries (EXISTS / NOT EXISTS).',
    topics: [
      {
        id: 'sql-ch9-intro-rules',
        title: 'Greg’s Recruiting Service: Outer vs. Inner Queries & Subquery Rules',
        subtitle: 'Replacing tedious two-step queries with a single nested query',
        readTimeMinutes: 8,
        pdfPages: '379–393 (PDF pp. 410–424)',
        storyHook:
          'So far, gregs_list has been a labor of love—helping Greg’s friends find dates, while making Greg exactly zero dollars. Lightbulb moment: why not launch a recruiting service matching contacts to open jobs? Greg adds three new tables (`job_current`, `job_desired`, `job_listings`)—and quickly discovers that running one query, copying its output by hand, and pasting it into a second query gets old fast.',
        sections: [
          {
            heading: 'Greg’s List Gets Into the Recruiting Business',
            body: [
              'To power his new recruiting business, Greg creates two one-to-one tables linked to `my_contacts` via `contact_id`—`job_current` (what the contact does now) and `job_desired` (what they want next)—plus a standalone `job_listings` table holding open positions and finder’s-fee salaries.',
              'Why keep `job_current` and `job_desired` in separate one-to-one tables instead of stuffing more columns into `my_contacts`? Two smart reasons: first, not every contact wants job-hunting help, so separate tables keep `NULL`s out of `my_contacts`. Second, salary data is sensitive—later Greg can restrict employees from reading salary tables without blocking `my_contacts`.',
            ],
            tablePreview: {
              title: 'Greg’s New Recruiting Tables (Joined to my_contacts by contact_id)',
              columns: ['Table', 'Columns', 'Relationship to my_contacts'],
              rows: [
                ['job_current', 'contact_id (PK/FK), title, salary, start_date', 'One-to-one with my_contacts'],
                ['job_desired', 'contact_id (PK/FK), title, salary_low, salary_high, available, years_exp', 'One-to-one with my_contacts'],
                ['job_listings', 'job_id (PK), title, salary, zip, description', 'Open roles from hiring companies'],
              ],
              caption:
                'Because job_current and job_desired share contact_id as a primary key with my_contacts, NATURAL JOIN connects them cleanly.',
            },
            codeBlocks: [
              {
                title: 'Step 1 (Manual Way): Query Web Developer candidates (p. 384)',
                language: 'sql',
                code: `SELECT mc.last_name, mc.first_name, mc.phone
FROM my_contacts AS mc
NATURAL JOIN job_desired AS jd
WHERE jd.title = 'Web Developer'
  AND jd.salary_low < 105000;`,
                explanation:
                  'For a Web Developer listing paying $95,000–$105,000, Greg looks at `salary_low` to find candidates whose minimum acceptable salary is below the top offer of $105,000.',
                runnable: true,
                expectedOutput:
                  'Returns matching Web Developer candidates in the full gregs_list schema.',
              },
              {
                title: 'Live SQL Lab Sandbox: Matching Web Developer candidates via email',
                language: 'sql',
                code: `SELECT mc.last_name, mc.first_name, mc.email, jd.salary_low
FROM my_contacts AS mc
NATURAL JOIN job_desired AS jd
WHERE jd.title = 'Web Developer'
  AND jd.salary_low < 105000;`,
                explanation:
                  'In our Live SQL Lab sandbox, `my_contacts` stores `email` instead of `phone`—click Run to see Jillian Anderson match right away!',
                runnable: true,
                expectedOutput:
                  'Anderson | Jillian | jill_anderson@breakneckpizza.com | 90000.',
              },
            ],
          },
          {
            heading: 'From Two Separate Queries to One Subquery',
            body: [
              'Greg has more job openings than he can fill! First he runs a query on `job_listings` to see every open job title (`Cook`, `Hairdresser`, `Waiter`, `Web Designer`, `Web Developer`). Next, he copies those five strings into an `IN (...)` list inside a second query against `job_current` and `my_contacts`.',
              'Typing results from Query #1 into Query #2 works—but every time a new job listing arrives, Query #2 goes stale. What if SQL could wrap Query #1 directly inside Query #2? Meet the **subquery**: an **inner query** wrapped inside parentheses within an **outer (containing) query**!',
            ],
            tablePreview: {
              title: 'Contacts Matching Open Job Listings (p. 387 & p. 393)',
              columns: ['firstname', 'lastname', 'phone', 'jobtitle'],
              rows: [
                ['Joe', 'Lonnigan', '(555) 555-3214', 'Cook'],
                ['Wendy', 'Hillerman', '(555) 555-8976', 'Waiter'],
                ['Sean', 'Miller', '(555) 555-4443', 'Web Designer'],
                ['Jared', 'Callaway', '(555) 555-5674', 'Web Developer'],
                ['Juan', 'Garza', '(555) 555-0098', 'Web Developer'],
              ],
              caption:
                'Using column aliases (AS firstname, lastname, phone, jobtitle) turns cluttered mc.first_name headers into clean output.',
            },
            codeBlocks: [
              {
                title: 'Combined Outer Query + Inner Query with column aliases (p. 387 & p. 393)',
                language: 'sql',
                code: `-- Query 1 alone:
SELECT title FROM job_listings GROUP BY title ORDER BY title;

-- Combined Outer Query + Inner Query (with clean column aliases):
SELECT mc.first_name AS firstname,
       mc.last_name AS lastname,
       mc.phone AS phone,
       jc.title AS jobtitle
FROM job_current AS jc
NATURAL JOIN my_contacts AS mc
WHERE jc.title IN (SELECT title FROM job_listings);`,
                explanation:
                  'Notice the inner query needs no `GROUP BY` or `ORDER BY` here—`IN` checks membership against the returned set of titles, and only the outer query ends with a semicolon!',
                runnable: true,
                expectedOutput:
                  'Contacts whose current job title appears in job_listings, returned in a single database round-trip.',
              },
              {
                title: 'Live SQL Lab Sandbox: Desired roles matching open job_listings',
                language: 'sql',
                code: `SELECT mc.first_name AS firstname,
       mc.last_name AS lastname,
       mc.email AS email,
       jd.title AS desired_role
FROM job_desired AS jd
NATURAL JOIN my_contacts AS mc
WHERE jd.title IN (SELECT title FROM job_listings);`,
                explanation:
                  'Run this in Live SQL Lab using `job_desired` and `email`—it matches all 3 recruiting prospects against `job_listings` in a single query!',
                runnable: true,
                expectedOutput:
                  'Jillian Anderson (Web Developer), Nigel Funches (Data Engineer), and Regis Sullivan (Data Engineer).',
              },
            ],
            callout: {
              type: 'anatomy',
              title: 'Anatomy of a Query Within a Query',
              text: 'SELECT some_column, another_column FROM table WHERE column = (SELECT column FROM table); — The outer (containing) query wraps the inner query (subquery). When paired with `=`, the inner query must return a **scalar value** (one row from one column).',
            },
          },
          {
            heading: 'SQL’s Rules of Subqueries',
            body: [
              'Before you start nesting `SELECT` statements everywhere, memorize SQL’s non-negotiable rules for subqueries:',
              '1. A subquery is **always** a single `SELECT` statement enclosed in **parentheses `(...)`**. 2. Subqueries **never** get their own semicolon—one semicolon goes at the **end** of the entire statement. 3. Subqueries can appear in **four places**: a `WHERE` / `SELECT` conditional clause, the `SELECT` column list as a column expression, a `FROM` clause, or a `HAVING` clause. 4. You can use subqueries inside `SELECT`, `INSERT`, `UPDATE`, and `DELETE`.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Out: Returning Multiple Rows to `=` Causes Chaos!',
              text: 'If your outer query uses a single-value comparison operator like `=`, `>`, or `<`, your inner query MUST return at most **one column and one row** (a scalar value). Return multiple rows to `=` and your RDBMS immediately throws an error! Use `IN` or `NOT IN` whenever the inner query can return a set of values.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why can’t I just do that Memphis `zip_code` lookup as a join instead of a subquery?',
            a: 'You totally can! `SELECT last_name, first_name FROM my_contacts mc NATURAL JOIN zip_code zc WHERE zc.city = \'Memphis\' AND zc.state = \'TN\';` returns the exact same people. Many developers find subqueries easier to read for step-by-step lookups, and SQL lets you choose.',
          },
          {
            q: 'Why do you say a subquery returns a "single value" when `IN (SELECT title FROM job_listings)` returned an entire column of titles?',
            a: '`IN` (and `NOT IN`) is the special exception that accepts a **set of values** from one column. When you use `=`, `>`, `<`, or `<>`, the subquery must return a single scalar cell (one row, one column).',
          },
          {
            q: 'What happens if I use `=` and my subquery accidentally returns two rows?',
            a: 'Chaos! Mass destruction! Well, actually your RDBMS refuses to guess which value to compare against and immediately halts with a subquery-returns-more-than-1-row error.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil ("Subquery Rules"): Which statement violates SQL’s official rules for subqueries?',
          codeSnippet: `SELECT mc.first_name, mc.last_name
FROM my_contacts mc
WHERE mc.zip_code = (
  SELECT zip_code FROM zip_code WHERE city = 'Memphis' AND state = 'TN';
);`,
          options: [
            'Putting a semicolon inside the inner query parentheses',
            'Using a single-row = operator with a subquery',
            'Aliasing my_contacts as mc in the outer query',
            'Using a subquery inside a WHERE clause',
          ],
          answer: 'Putting a semicolon inside the inner query parentheses',
          explanation:
            'Subqueries never get their own semicolon! Only one semicolon belongs at the very end of the entire query.',
        },
        toolbox: [
          'Subquery (Inner Query): A single SELECT statement wrapped inside parentheses within an Outer (Containing) Query.',
          'Scalar Value: A single row from a single column—required whenever a subquery is used with `=`, `>`, `<`, or as a `SELECT` column expression.',
          'Four valid positions: `WHERE` clause, `SELECT` column list, `FROM` clause (derived table), and `HAVING` clause.',
          'One semicolon rule: Put one `;` at the very end of the outer query—never inside the subquery.',
        ],
      },
      {
        id: 'sql-ch9-select-natural-join',
        title: 'Scalar Subqueries in SELECT Columns & With Natural Joins',
        subtitle: 'Dissecting word problems, comparing against MAX/AVG, and avoiding SELECT-list traps',
        readTimeMinutes: 8,
        pdfPages: '394–402 (PDF pp. 425–433)',
        storyHook:
          'The tricky part about subqueries isn’t the parentheses—it’s figuring out which piece of a human question belongs in the inner query! Greg wants to know: "Who makes the most money out of all my contacts?" and "Who earns more than Andy, who keeps bragging about his paycheck?"',
        sections: [
          {
            heading: 'Dissecting a Word Problem Step by Step',
            body: [
              'Treat SQL questions like math word problems: translate English phrases into tables, columns, and aggregate functions. In "Who makes the most money out of all my contacts?", "Who" points to `first_name` and `last_name` in `my_contacts`, while "the most money" screams `MAX(salary)` from `job_current`.',
              'Build the inner query first (`SELECT MAX(jc.salary) FROM job_current jc`), build the outer join to attach names to salaries (`FROM my_contacts AS mc NATURAL JOIN job_current AS jc`), then link them with `WHERE jc.salary = (...)`. Sure enough: **Mike Scala** pulls in `$187,000`—and still never picks up the check!',
            ],
            tablePreview: {
              title: 'Who Makes the Most Money? (p. 395)',
              columns: ['mc.first_name', 'mc.last_name', 'jc.salary'],
              rows: [['Mike', 'Scala', 187000]],
              caption:
                'The inner query evaluates MAX(salary) once (187000), and the outer query matches the row(s) earning that amount.',
            },
            codeBlocks: [
              {
                title: 'Finding the highest earner (Subquery vs. LIMIT 1)',
                language: 'sql',
                code: `-- Subquery approach (handles ties automatically!):
SELECT mc.first_name, mc.last_name, jc.salary
FROM my_contacts AS mc
NATURAL JOIN job_current AS jc
WHERE jc.salary = (SELECT MAX(jc2.salary) FROM job_current jc2);

-- Alternative using ORDER BY + LIMIT:
SELECT mc.first_name, mc.last_name, jc.salary
FROM my_contacts AS mc
NATURAL JOIN job_current AS jc
ORDER BY jc.salary DESC
LIMIT 1;`,
                explanation:
                  'Both queries work when there is one top earner—try the subquery in the Live SQL Lab! Note: if two contacts tie for the top salary, the subquery returns BOTH, whereas `LIMIT 1` silently drops the second person.',
                runnable: true,
                expectedOutput:
                  'In Live SQL Lab: Nigel Funches | Software Engineer | 115000.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'SQL Exposed Interview: How Do You Pick the Fastest Query?',
              text: 'SQL admits you can ask the same question several ways—but performance varies as tables grow! Avoid accidental cross joins, place conditions early, and when in doubt, benchmark different query shapes on realistic test tables. (Often joins outperform subqueries, though modern optimizers handle both well.)',
            },
          },
          {
            heading: 'A Subquery Inside the SELECT Column List',
            body: [
              'Subqueries don’t only live in `WHERE`—you can drop one right into your `SELECT` column list! In Greg’s normalized schema, `my_contacts` holds `zip_code` while `state` lives in the `zip_code` table. You can look up each contact’s `state` inline and alias it `AS state`.',
              'You can even do math with a `SELECT`-list subquery! In the Build-A-Subquery Workshop, Greg lists each Web Developer’s salary alongside `jc.salary - (SELECT AVG(salary) FROM job_current WHERE title = \'Web Developer\')` to instantly spot who is underpaid and eager to switch jobs.',
            ],
            codeBlocks: [
              {
                title: 'Subquery in the SELECT column list (p. 397)',
                language: 'sql',
                code: `-- Lookup state for each contact via a SELECT-column subquery:
SELECT mc.first_name, mc.last_name,
       (SELECT state
        FROM zip_code
        WHERE mc.zip_code = zip_code) AS state
FROM my_contacts mc;`,
                explanation:
                  'A subquery in the `SELECT` list MUST return at most one row and one column per outer row—otherwise SQL throws a cardinality error!',
                runnable: true,
                expectedOutput:
                  'In the full normalized schema: Joe Lonnigan (TX), Wendy Hillerman (CA), Sean Miller (NY), Jared Callaway (NJ), Juan Garza (CA).',
              },
              {
                title: 'Live SQL Lab Sandbox: Build-A-Subquery salary comparison (p. 402)',
                language: 'sql',
                code: `SELECT mc.first_name, mc.last_name, jc.salary,
       ROUND(jc.salary - (SELECT AVG(salary) FROM job_current), 2) AS diff_from_avg
FROM my_contacts mc
JOIN job_current jc ON mc.contact_id = jc.contact_id;`,
                explanation:
                  'Runs directly in Live SQL Lab! Subtracts the scalar average salary (`95666.67`) from each contact’s current salary right inside the `SELECT` column list.',
                runnable: true,
                expectedOutput:
                  'Jillian (-15666.67), Nigel (+19333.33), Regis (-3666.67).',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Strict Rule for SELECT-List Subqueries',
              text: 'If a subquery is used as a column expression in a `SELECT` statement, it can ONLY return **one value from one column**. Returning two columns (`SELECT city, state ...`) or multiple matching rows fails immediately.',
            },
          },
          {
            heading: 'Subquery With a Natural Join (Beating Andy’s Salary)',
            body: [
              'Greg’s friend Andy keeps bragging about his paycheck, and Greg suspects Andy’s salary is already sitting in `job_current`. First Greg writes a `NATURAL JOIN` using Andy’s email (`andy@weatherorama.com`) to fetch that single scalar salary.',
              'Instead of running two queries manually, Greg plugs the `NATURAL JOIN` right inside `WHERE jc.salary > (...)`! Now his outer query compares every contact’s salary against Andy’s dynamically—even if Andy gets a raise tomorrow.',
            ],
            tablePreview: {
              title: 'Contacts Earning More Than Andy (p. 399)',
              columns: ['mc.first_name', 'mc.last_name', 'jc.salary'],
              rows: [
                ['Gus', 'Logan', 46500],
                ['Bruce', 'Hill', 78000],
                ['Teresa', 'Semel', 48000],
                ['Randy', 'Wright', 49000],
                ['Julie', 'Moore', 120000],
              ],
              caption:
                'No ORDER BY was used, so rows come back in table order—and every salary shown exceeds Andy’s.',
            },
            codeBlocks: [
              {
                title: 'Natural Join inside a Subquery — Andy’s Salary (p. 398–399)',
                language: 'sql',
                code: `SELECT mc.first_name, mc.last_name, jc.salary
FROM my_contacts AS mc
NATURAL JOIN job_current AS jc
WHERE jc.salary > (
  SELECT jc2.salary
  FROM my_contacts mc2
  NATURAL JOIN job_current jc2
  WHERE mc2.email = 'andy@weatherorama.com'
);`,
                explanation:
                  'Notice how the inner query itself uses a `NATURAL JOIN` between `my_contacts` and `job_current` to turn an email address into a scalar salary.',
                runnable: true,
                expectedOutput:
                  'Returns every contact earning more than Andy (Gus Logan, Bruce Hill, Teresa Semel, Randy Wright, Julie Moore).',
              },
              {
                title: 'Live SQL Lab Sandbox: Contacts earning more than Jillian Anderson',
                language: 'sql',
                code: `SELECT mc.first_name, mc.last_name, jc.salary
FROM my_contacts AS mc
NATURAL JOIN job_current AS jc
WHERE jc.salary > (
  SELECT jc2.salary
  FROM my_contacts mc2
  NATURAL JOIN job_current jc2
  WHERE mc2.email = 'jill_anderson@breakneckpizza.com'
);`,
                explanation:
                  'Runs directly in Live SQL Lab—looks up Jillian’s salary (`80000`) via email and finds everyone earning more!',
                runnable: true,
                expectedOutput:
                  'Nigel Funches (115000) and Regis Sullivan (92000).',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Scalar Subqueries vs. Window Functions',
              text: 'Comparing each employee’s salary against `AVG(salary)` (`jc.salary - (SELECT AVG(salary) ...)`) is a classic analytics pattern! In modern cloud warehouses (BigQuery, Snowflake, PostgreSQL), you’ll see both scalar subqueries and Window Functions (`jc.salary - AVG(jc.salary) OVER ()`) used for cohort benchmarking.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Can you put a subquery INSIDE another subquery?',
            a: 'Definitely! You can nest subqueries multiple levels deep (we’ll do a 3-level nested query in the next topic). Most RDBMSs allow way more nesting levels than any readable query should ever use.',
          },
          {
            q: 'What’s the best strategy when building a tricky nested subquery?',
            a: 'Write and test the smallest inner query first! Verify it returns the exact scalar or single-column set you expect, then wrap the next layer around it like Russian nesting dolls.',
          },
        ],
        exercise: {
          prompt:
            'Build-A-Subquery Workshop (p. 401–402): Greg wants each Web Developer’s `first_name`, `last_name`, `salary`, and how much above or below the average Web Developer salary they earn. Which expression belongs in the `SELECT` column list?',
          options: [
            "jc.salary - (SELECT AVG(salary) FROM job_current WHERE title = 'Web Developer')",
            "jc.salary - AVG(jc.salary) WHERE title = 'Web Developer'",
            "SELECT AVG(salary) - jc.salary FROM job_current",
            "HAVING jc.salary - AVG(salary)",
          ],
          answer: "jc.salary - (SELECT AVG(salary) FROM job_current WHERE title = 'Web Developer')",
          explanation:
            'Putting the scalar `AVG(salary)` subquery inside parentheses lets SQL subtract the single average value from each row’s `jc.salary` right inside the `SELECT` list.',
        },
        toolbox: [
          'Word-problem method: Translate nouns to tables/columns, write the inner query first, then link it to the outer query.',
          'SELECT-list subquery: Computes a scalar value per row—great for lookup columns (`AS state`) or variance math (`salary - (SELECT AVG(...))`).',
          'Nested JOINs: Both outer queries and inner subqueries can freely use `NATURAL JOIN` or `INNER JOIN`.',
          'Performance mindset: Test query alternatives on realistic data volumes—joins and subqueries often solve the same problem at different speeds.',
        ],
      },
      {
        id: 'sql-ch9-noncorrelated',
        title: 'Noncorrelated Subqueries: `=`, `IN`, and `NOT IN`',
        subtitle: 'Standalone inner queries for scalar matches, set membership, and multi-level nesting',
        readTimeMinutes: 7,
        pdfPages: '399, 403–407 (PDF pp. 430, 434–438)',
        storyHook:
          'What do `= (SELECT MAX(salary) ...)`, `> (SELECT salary ...)`, and `IN (SELECT title ...)` all have in common? Highlight the inner query, copy-paste it into a blank SQL prompt, and hit Run—it works all by itself! That independence gives these subqueries an impressive-sounding name: **noncorrelated subqueries**.',
        sections: [
          {
            heading: 'What Makes a Subquery "Noncorrelated"?',
            body: [
              'If a subquery **stands completely alone** and doesn’t reference any table alias or column from the outer query, it is a **noncorrelated subquery**. (Drop that phrase at your next tech dinner party and non-SQL folks will be amazed.)',
              'Execution order is super clean: the RDBMS runs the **inner query once first**, takes the resulting scalar value (or set of values), and plugs that result into the `WHERE` condition of the **outer query**, which runs second.',
            ],
            callout: {
              type: 'anatomy',
              title: 'Execution Flow: Noncorrelated Subquery',
              text: 'Step 1 -> Inner query executes standalone once (e.g., returns `115000` or `(\'Web Developer\', \'Data Engineer\', \'Database Admin\')`). Step 2 -> Outer query runs using that fixed value/set in its `WHERE` clause.',
            },
          },
          {
            heading: 'Testing Set Membership With `IN` and `NOT IN`',
            body: [
              'While `=` and `>` demand a single scalar value, **`IN`** and **`NOT IN`** let a noncorrelated subquery return an entire column of values and test whether each outer row belongs to that set.',
              'Greg uses `IN` to find contacts whose current job matches his open `job_listings`—and flips it to **`NOT IN`** to discover contacts whose current job titles are *not* in `job_listings` yet, showing him which new employer accounts he should go hustle up!',
            ],
            codeBlocks: [
              {
                title: 'Matching vs. Unmatched Job Titles with IN and NOT IN (p. 403)',
                language: 'sql',
                code: `-- Contacts whose current job matches an open listing:
SELECT mc.first_name, mc.last_name, jc.title
FROM job_current jc
NATURAL JOIN my_contacts mc
WHERE jc.title IN (SELECT title FROM job_listings);

-- Contacts whose current job has NO open listing yet:
SELECT mc.first_name, mc.last_name, jc.title
FROM job_current jc
NATURAL JOIN my_contacts mc
WHERE jc.title NOT IN (SELECT title FROM job_listings);`,
                explanation:
                  'Run these in Live SQL Lab! In our sandbox data, `job_listings` has Web Developer, Data Engineer, and Database Admin, while `job_current` has Technical Writer, Software Engineer, and Data Analyst—so `NOT IN` surfaces all three contacts needing new listings!',
                runnable: true,
                expectedOutput:
                  'First query returns 0 rows in sandbox; second query returns Jillian Anderson, Nigel Funches, and Regis Sullivan.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Out for NULL Poison Inside `NOT IN`!',
              text: 'Here’s a classic SQL trap: if the subquery inside `NOT IN (...)` returns even a single `NULL` row, `WHERE x NOT IN (\'A\', \'B\', NULL)` evaluates to UNKNOWN for EVERY row and returns **zero rows**! Always filter `WHERE col IS NOT NULL` inside a `NOT IN` subquery—or use `NOT EXISTS` (next topic)!',
            },
          },
          {
            heading: 'Multi-Level Noncorrelated Subqueries & Handling Ties',
            body: [
              'Check out the Chapter 9 Workout on page 405–407: "List everyone who lives in the same `zip_code` as the person with the highest current salary." Why is that a trick question? Because **more than one person** could tie for the `MAX(salary)`!',
              'If two top earners live in different ZIP codes, the middle subquery returns multiple `zip_code` values—so the outer query MUST use `IN`, while the innermost subquery uses `=` because `MAX(salary)` is always one scalar number!',
            ],
            tablePreview: {
              title: 'Ch. 9 Noncorrelated Subquery Patterns (pp. 406–407)',
              columns: ['Question', 'Operator', 'Subquery Depth'],
              rows: [
                ['Jobs equal to highest listing salary', '= (SELECT MAX(salary) FROM job_listings)', '1 level (scalar)'],
                ['Contacts earning > average salary', '> (SELECT AVG(salary) FROM job_current)', '1 level (scalar)'],
                ['Web designers sharing a listing ZIP', 'IN (SELECT zip FROM job_listings WHERE title = \'web designer\')', '1 level (set)'],
                ['Everyone in top earner’s ZIP code(s)', 'zip_code IN (... WHERE jc.salary = (SELECT MAX(salary) ...))', '2 nested levels (set + scalar)'],
              ],
              caption:
                'Always ask yourself: could the inner query legitimately return more than one row? If yes, reach for IN instead of =.',
            },
            codeBlocks: [
              {
                title: 'Three-level query for ZIP codes of top earners (p. 407)',
                language: 'sql',
                code: `-- Book solution (handles ties with IN at outer level, = at inner MAX):
SELECT last_name, first_name
FROM my_contacts
WHERE zip_code IN (
  SELECT mc.zip_code
  FROM my_contacts mc
  NATURAL JOIN job_current jc
  WHERE jc.salary = (SELECT MAX(salary) FROM job_current)
);`,
                explanation:
                  'Look closely at how `=` pairs with `MAX(salary)` (always 1 value) while `IN` pairs with `mc.zip_code` (could be 1 or more tied top earners).',
                runnable: true,
                expectedOutput:
                  'In the normalized schema: all contacts sharing a ZIP code with the highest earner(s).',
              },
              {
                title: 'Live SQL Lab Sandbox: Contacts earning above average salary (p. 406)',
                language: 'sql',
                code: `SELECT mc.first_name, mc.last_name, jc.title, jc.salary
FROM my_contacts mc
NATURAL JOIN job_current jc
WHERE jc.salary > (SELECT AVG(salary) FROM job_current);`,
                explanation:
                  'Run this in Live SQL Lab! The inner query computes `AVG(salary)` (`95666.67`) once, then the outer query filters `jc.salary` against it.',
                runnable: true,
                expectedOutput:
                  'Nigel Funches | Software Engineer | 115000.',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why not just type in the list of job titles instead of writing a subquery with `IN`?',
            a: 'Hardcoded lists go out of date the second someone adds or removes a row in `job_listings`! A subquery dynamically re-reads the latest table contents every time it runs.',
          },
          {
            q: 'Why did the top-earner ZIP code exercise need `IN` if there’s only one `MAX(salary)`?',
            a: 'There is only one `MAX(salary)` number, so the innermost `jc.salary = (SELECT MAX(salary) ...)` uses `=`. But two different employees in two different cities might both earn that exact same maximum salary—so the middle query could return multiple ZIP codes, requiring `IN`!',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil (p. 405 & p. 407): Which query safely lists everyone living in the same `zip_code` as the person(s) earning the highest salary in `job_current`, even if two people tie for top pay?',
          options: [
            'SELECT last_name, first_name FROM my_contacts WHERE zip_code IN (SELECT mc.zip_code FROM my_contacts mc NATURAL JOIN job_current jc WHERE jc.salary = (SELECT MAX(salary) FROM job_current));',
            'SELECT last_name, first_name FROM my_contacts WHERE zip_code = (SELECT mc.zip_code FROM my_contacts mc NATURAL JOIN job_current jc WHERE jc.salary = (SELECT MAX(salary) FROM job_current));',
            'SELECT last_name, first_name FROM my_contacts WHERE zip_code IN (SELECT MAX(salary) FROM job_current);',
            'SELECT last_name, first_name FROM my_contacts WHERE salary = MAX(salary);',
          ],
          answer:
            'SELECT last_name, first_name FROM my_contacts WHERE zip_code IN (SELECT mc.zip_code FROM my_contacts mc NATURAL JOIN job_current jc WHERE jc.salary = (SELECT MAX(salary) FROM job_current));',
          explanation:
            'Using `=` on the innermost `MAX(salary)` is safe (always one number), while using `IN` on the middle `zip_code` subquery prevents a multi-row error if multiple top earners tie.',
        },
        toolbox: [
          'Noncorrelated Subquery: Inner query stands alone without referencing the outer query and runs once before the outer query.',
          '`IN` / `NOT IN`: Test whether a column value belongs (or doesn’t belong) to a single-column result set returned by a subquery.',
          'Tie safety: Use `IN` whenever multiple rows could share an aggregate value like `MAX(salary)`.',
          'Watch for NULLs: A single `NULL` inside a `NOT IN` subquery causes the entire `NOT IN` condition to return zero rows.',
        ],
      },
      {
        id: 'sql-ch9-correlated-exists',
        title: 'Correlated Subqueries With `EXISTS` and `NOT EXISTS`',
        subtitle: 'When the inner query depends on every row of the outer query',
        readTimeMinutes: 8,
        pdfPages: '408–416 (PDF pp. 439–447)',
        storyHook:
          'Greg wants to send an email blast to every contact in `my_contacts` who isn’t in `job_current` yet—plus spot contacts who have exactly 3 interests. Try copying the inner query out by itself this time and BOOM: error! Why? Because the inner query reaches out and grabs `mc.contact_id` from the outer query!',
        sections: [
          {
            heading: 'When the Inner Query Relies on the Outer Query',
            body: [
              'In a **correlated subquery**, the inner query cannot run on its own—it references a column from the outer query using the outer table’s alias (or **correlation name**), like `mc.contact_id`.',
              'Because the inner query depends on the current row of the outer query, the RDBMS effectively re-evaluates the inner query for each candidate row in the outer query: take a row from `my_contacts mc`, plug its `mc.contact_id` into the subquery, check the count, and repeat!',
            ],
            codeBlocks: [
              {
                title: 'Correlated subquery counting interests per contact (p. 408)',
                language: 'sql',
                code: `SELECT mc.first_name, mc.last_name
FROM my_contacts AS mc
WHERE 3 = (
  SELECT COUNT(*)
  FROM contact_interest
  WHERE contact_id = mc.contact_id
);`,
                explanation:
                  'Look at `mc.contact_id` inside the inner `WHERE` clause: `mc` was defined in the outer `FROM my_contacts AS mc`, making this subquery correlated!',
                runnable: true,
                expectedOutput:
                  'First and last names of every contact who has exactly 3 rows in contact_interest.',
              },
            ],
            callout: {
              type: 'anatomy',
              title: 'Anatomy of a Correlated Subquery',
              text: 'Outer query defines alias `mc` (`FROM my_contacts AS mc`) -> Inner query references `mc.contact_id` (`WHERE jc.contact_id = mc.contact_id`). Because the inner query can’t evaluate without `mc.contact_id`, it is **correlated** with the outer query.',
            },
          },
          {
            heading: 'Finding Matches and Gaps With `EXISTS` and `NOT EXISTS`',
            body: [
              'One of the highest-leverage patterns in all of SQL is pairing a correlated subquery with **`EXISTS`** or **`NOT EXISTS`**. Instead of comparing column values, `EXISTS` simply asks a yes/no question: "Does the inner query return **at least one row** for this outer row?"',
              'Greg uses **`NOT EXISTS`** to pull emails of contacts missing from `job_current` (so he can pitch them on joining his recruiting roster), and **`EXISTS`** to find contacts who appear at least once in `contact_interest`.',
            ],
            tablePreview: {
              title: 'What’s My Purpose? Query Breakdown (p. 409–410)',
              columns: ['SQL Fragment', 'What It Does'],
              rows: [
                ['mc.first_name firstname', 'Sets a clean column alias "firstname" in the output'],
                ['FROM my_contacts mc', 'Sets table alias "mc" (the correlation name)'],
                ['WHERE NOT EXISTS', 'Evaluates to TRUE when the inner subquery returns 0 rows'],
                ['SELECT * FROM job_current jc', 'Checks matching rows in job_current aliased as "jc"'],
                ['WHERE mc.contact_id = jc.contact_id', 'Links inner row to the current outer contact row'],
              ],
              caption:
                'When EXISTS sees the very first matching row, it immediately returns TRUE without needing to count the rest!',
            },
            codeBlocks: [
              {
                title: 'NOT EXISTS and EXISTS in action (p. 409–410 — runnable in Live SQL Lab!)',
                language: 'sql',
                code: `-- Contacts NOT yet in job_current (perfect for Greg's recruiting email blast!):
SELECT mc.first_name AS firstname,
       mc.last_name AS lastname,
       mc.email AS email
FROM my_contacts mc
WHERE NOT EXISTS (
  SELECT * FROM job_current jc
  WHERE mc.contact_id = jc.contact_id
);

-- Contacts who ARE in job_current (EXISTS):
SELECT mc.first_name AS firstname,
       mc.last_name AS lastname,
       mc.email AS email
FROM my_contacts mc
WHERE EXISTS (
  SELECT * FROM job_current jc
  WHERE mc.contact_id = jc.contact_id
);`,
                explanation:
                  'Both queries run cleanly right now in the Live SQL Lab! Notice `NOT EXISTS` returns the 6 contacts not listed in `job_current`, and `EXISTS` returns Jillian, Nigel, and Regis.',
                runnable: true,
                expectedOutput:
                  'Query 1: 6 contacts without a job_current row (Anne Toth, Anne Manson, etc.). Query 2: Jillian Anderson, Nigel Funches, Regis Sullivan.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why `SELECT *` Inside `EXISTS (...)` Is Totally Fine',
              text: '`EXISTS` doesn’t care *which* columns the inner query selects—it only checks whether at least one row exists! Writing `SELECT *` or `SELECT 1` inside `EXISTS (...)` signals "just check existence" and lets the query optimizer short-circuit as soon as it finds the first match.',
            },
          },
          {
            heading: 'Spoiler Alert: Are Subqueries Really Just Joins in Disguise?',
            body: [
              'At Greg’s kickoff party, he spots a shocking tabloid headline on *The Inqueryer*: **"The SHOCKING TRUTH about Subqueries REVEALED! Anything you can do with a subquery, you can do with a join!"**',
              'Wait—is that true?! How could a join ever find rows that *don’t* exist in another table like `NOT EXISTS` just did? Hold onto your pencil—**Outer Joins** in Chapter 10 are about to blow the lid right off this mystery.',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: `NOT EXISTS` Beats `NOT IN` in Production',
              text: 'In production pipelines (PostgreSQL, Snowflake, BigQuery, Spark SQL), Senior Data Engineers strongly prefer `WHERE NOT EXISTS (...)` over `WHERE id NOT IN (...)` for anti-joins. Why? `NOT EXISTS` is immune to `NULL` poison in the inner table and lets modern query planners convert it into a fast hash anti-join!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Can I combine `EXISTS` and `NOT EXISTS` in the same `WHERE` clause?',
            a: 'Yes! Just like any other conditions, you can combine them with `AND` or `OR`—for example, contacts who `EXISTS` in `contact_interest` `AND NOT EXISTS` in `job_current`.',
          },
          {
            q: 'If I don’t like subqueries, can I always use joins instead?',
            a: 'Almost every time, yes—though you need **outer joins** and **self-joins** in your toolkit first, which is exactly where Chapter 10 takes us next!',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil (p. 411 & p. 416): Write a query returning the `email` of people who have **at least one interest** in `contact_interest` AND **do not exist** in `job_current`. Which query solves it?',
          options: [
            'SELECT mc.email FROM my_contacts mc WHERE EXISTS (SELECT * FROM contact_interest ci WHERE mc.contact_id = ci.contact_id) AND NOT EXISTS (SELECT * FROM job_current jc WHERE mc.contact_id = jc.contact_id);',
            'SELECT mc.email FROM my_contacts mc WHERE EXISTS (SELECT * FROM contact_interest ci) OR NOT EXISTS (SELECT * FROM job_current jc);',
            'SELECT mc.email FROM my_contacts mc WHERE mc.contact_id IN (SELECT contact_id FROM contact_interest) AND mc.contact_id = (SELECT contact_id FROM job_current);',
            'SELECT mc.email FROM my_contacts mc NATURAL JOIN contact_interest ci WHERE jc.contact_id IS NULL;',
          ],
          answer:
            'SELECT mc.email FROM my_contacts mc WHERE EXISTS (SELECT * FROM contact_interest ci WHERE mc.contact_id = ci.contact_id) AND NOT EXISTS (SELECT * FROM job_current jc WHERE mc.contact_id = jc.contact_id);',
          explanation:
            'Correlating both `EXISTS` and `NOT EXISTS` on `mc.contact_id` joined with `AND` ensures each returned email has at least one row in `contact_interest` and zero rows in `job_current`.',
        },
        toolbox: [
          'Correlated Subquery: Inner query references a table alias (correlation name) from the outer query and depends on each outer row.',
          '`EXISTS`: Returns TRUE if the correlated subquery produces at least one matching row.',
          '`NOT EXISTS`: Returns TRUE if the correlated subquery produces zero matching rows—ideal for finding missing/unlinked records.',
          'Combining conditions: Chain `EXISTS` and `NOT EXISTS` with `AND`/`OR` just like any other `WHERE` predicate.',
        ],
      },
    ],
  },
  {
    id: 'sql-ch10',
    track: 'sql',
    numberLabel: 'Chapter 10',
    title: 'Outer Joins, Self Joins, and Unions',
    tagline: 'And after the inner join, a left outer join for a figure eight.',
    summary:
      'Go beyond inner joins! Preserve unmatched rows with LEFT and RIGHT OUTER JOINs, model manager/boss hierarchies with a self-referencing foreign key and Self-Join on clown_info, stack query outputs with UNION, UNION ALL, CREATE TABLE AS, INTERSECT, and EXCEPT, and compare subqueries head-to-head against joins.',
    topics: [
      {
        id: 'sql-ch10-outer-joins',
        title: 'Left & Right Outer Joins and Multiple Matches',
        subtitle: 'Finding unmatched rows and NULL gaps across one-to-many tables',
        readTimeMinutes: 8,
        pdfPages: '417–427 (PDF pp. 448–458)',
        storyHook:
          'Greg wants to clean up his `profession` lookup table: "I know there are old professions in there that nobody in `my_contacts` uses anymore. How can I spot them?" An `INNER JOIN` only shows professions that *do* match—we need a join that keeps every row from one table even when the other table has NO match!',
        sections: [
          {
            heading: 'Left vs. Right Tables: How a LEFT OUTER JOIN Works',
            body: [
              'With an `INNER JOIN`, table order doesn’t affect which rows come back—only matching pairs survive. With an **outer join**, table order is EVERYTHING!',
              'A **`LEFT OUTER JOIN`** takes **every single row** from the **LEFT** table (the table listed before `LEFT OUTER JOIN`, right after `FROM`) and tries to match it to rows in the **RIGHT** table (after `LEFT OUTER JOIN`). Whenever a row in the left table finds no match on the right, SQL still outputs that row—and fills the missing right-side columns with **`NULL`**!',
            ],
            tablePreview: {
              title: 'Swapped LEFT OUTER JOIN: toys LEFT OUTER JOIN girls (p. 422)',
              columns: ['girl', 'toy'],
              rows: [
                ['Cindy', 'hula hoop'],
                [null, 'balsa glider'],
                ['Jane', 'toy soldiers'],
                ['Sally', 'harmonica'],
                [null, 'baseball cards'],
                [null, 'tinker toys'],
                [null, 'etch-a-sketch'],
                [null, 'slinky'],
              ],
              caption:
                'With toys on the left and girls on the right, all 8 toys appear—and every unclaimed toy gets NULL in the girl column!',
            },
            codeBlocks: [
              {
                title: 'Swapped LEFT OUTER JOIN: toys LEFT OUTER JOIN girls (p. 421–422)',
                language: 'sql',
                code: `SELECT g.girl, t.toy
FROM toys t
LEFT OUTER JOIN girls g
  ON g.toy_id = t.toy_id;`,
                explanation:
                  'Notice that column order in `SELECT` (`g.girl, t.toy`) does NOT change which table is left or right—only table order around `LEFT OUTER JOIN` (`toys` on the left, `girls` on the right) matters.',
                runnable: true,
                expectedOutput:
                  'All 8 toys appear; unclaimed toys (balsa glider, baseball cards, tinker toys, etch-a-sketch, slinky) show NULL for girl.',
              },
              {
                title: 'Live SQL Lab Sandbox: toys LEFT OUTER JOIN boys (and boys LEFT OUTER JOIN toys)',
                language: 'sql',
                code: `-- Keep ALL toys, even if no boy owns them:
SELECT t.toy, b.boy
FROM toys t
LEFT OUTER JOIN boys b
  ON t.toy_id = b.toy_id;

-- Keep ALL boys, even Timmy (whose toy_id is NULL!):
SELECT b.boy, t.toy
FROM boys b
LEFT OUTER JOIN toys t
  ON b.toy_id = t.toy_id;`,
                explanation:
                  'Runs directly in Live SQL Lab! Watch `harmonica` get `NULL` in query 1, and `Timmy` get `NULL` in query 2!',
                runnable: true,
                expectedOutput:
                  'Query 1: harmonica -> NULL. Query 2: Timmy -> NULL.',
              },
            ],
            callout: {
              type: 'anatomy',
              title: 'Left Table vs. Right Table in an Outer Join',
              text: '`FROM left_table LEFT OUTER JOIN right_table ON ...` — `left_table` comes BEFORE the `JOIN` keyword (all its rows survive). `right_table` comes AFTER the `JOIN` keyword (unmatched rows become `NULL`). Note: `OUTER` is optional (`LEFT JOIN` = `LEFT OUTER JOIN`).',
            },
          },
          {
            heading: 'Outer Joins and Multiple Matches',
            body: [
              'What happens when multiple girls own the *same* toy? Suppose `toys` has `(1, \'squirt gun\')`, `(2, \'crazy straw\')`, and `(3, \'slinky\')`, while `girls` has Jen (`toy_id=1`), Cleo (`toy_id=1`), Sally (`toy_id=3`), and Martha (`toy_id=3`).',
              'In `FROM toys t LEFT OUTER JOIN girls g`, SQL scans every `girls` row for each toy: `squirt gun` matches twice (2 rows), `crazy straw` matches zero times (1 row with `NULL`), and `slinky` matches twice (2 rows)! Outer joins preserve unmatched rows **and** duplicate rows for one-to-many matches.',
            ],
            tablePreview: {
              title: 'Multiple Matches in toys LEFT OUTER JOIN girls (p. 424–425)',
              columns: ['girl', 'toy'],
              rows: [
                ['Jen', 'squirt gun'],
                ['Cleo', 'squirt gun'],
                [null, 'crazy straw'],
                ['Sally', 'slinky'],
                ['Martha', 'slinky'],
              ],
              caption:
                'One row per match, plus one NULL-padded row when a left-table row finds zero matches.',
            },
            callout: {
              type: 'brain-tip',
              title: 'How Greg Finds Unused Professions (Anti-Join Pattern)',
              text: 'Combine `LEFT OUTER JOIN` with `WHERE right_key IS NULL`! `SELECT p.profession FROM profession p LEFT OUTER JOIN my_contacts mc ON p.prof_id = mc.prof_id WHERE mc.contact_id IS NULL;` instantly isolates every unused profession!',
            },
          },
          {
            heading: 'The `RIGHT OUTER JOIN` (and Why `LEFT` Usually Wins)',
            body: [
              'A **`RIGHT OUTER JOIN`** is the exact mirror image of `LEFT OUTER JOIN`: it keeps every row from the **RIGHT** table (after the join) and fills unmatched left-table columns with `NULL`.',
              'So `FROM toys t RIGHT OUTER JOIN girls g ON g.toy_id = t.toy_id;` produces the exact same rows as `FROM girls g LEFT OUTER JOIN toys t ON g.toy_id = t.toy_id;`! Most SQL developers stick exclusively to `LEFT OUTER JOIN` (simply placing the primary table first) so readers never have to mentally flip directions.',
            ],
            codeBlocks: [
              {
                title: 'Equivalent RIGHT OUTER JOIN and LEFT OUTER JOIN (p. 426)',
                language: 'sql',
                code: `-- RIGHT OUTER JOIN (keeps every row from right table: girls)
SELECT g.girl, t.toy
FROM toys t
RIGHT OUTER JOIN girls g
  ON g.toy_id = t.toy_id;

-- Exact same result using LEFT OUTER JOIN (girls on the left)
SELECT g.girl, t.toy
FROM girls g
LEFT OUTER JOIN toys t
  ON g.toy_id = t.toy_id;`,
                explanation:
                  'Changing `LEFT` to `RIGHT` is a quick one-word swap, though consistently ordering tables from left to right with `LEFT OUTER JOIN` makes big multi-table queries far easier to read.',
                runnable: true,
                expectedOutput:
                  'Cindy | hula hoop, Jane | toy soldiers, Sally | harmonica.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'What About `FULL OUTER JOIN`?',
              text: 'Standard SQL defines `FULL OUTER JOIN` (keeps unmatched rows from BOTH left and right tables)—supported in PostgreSQL, Snowflake, BigQuery, Oracle, and modern SQLite. However, **MySQL does not support `FULL OUTER JOIN`** (you emulate it in MySQL by combining a `LEFT JOIN` and a `RIGHT JOIN` with `UNION`!).',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Is there any real difference between `LEFT OUTER JOIN` and `RIGHT OUTER JOIN`?',
            a: 'Only which side of the `JOIN` keyword keeps all of its rows! Any `RIGHT OUTER JOIN` can be rewritten as a `LEFT OUTER JOIN` by swapping the two table positions.',
          },
          {
            q: 'Wait—can I use `LEFT JOIN` instead of `LEFT OUTER JOIN`?',
            a: 'Yes! In SQL, the `OUTER` keyword is optional—`LEFT JOIN` and `LEFT OUTER JOIN` mean the exact same thing (just like `RIGHT JOIN` = `RIGHT OUTER JOIN`).',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil (p. 421–422 & Greg’s Unused Professions): Suppose `toys` has 8 toys (IDs 1–8) and `girls` only references `toy_id` 1, 3, and 4. How many rows does `SELECT g.girl, t.toy FROM toys t LEFT OUTER JOIN girls g ON g.toy_id = t.toy_id;` return?',
          options: [
            '8 rows (all 8 toys appear; the 5 unclaimed toys show NULL for girl)',
            '3 rows (only Jane, Sally, and Cindy appear)',
            '24 rows (a Cartesian product of 8 × 3)',
            '5 rows (only the unmatched toys appear)',
          ],
          answer: '8 rows (all 8 toys appear; the 5 unclaimed toys show NULL for girl)',
          explanation:
            'Because `toys` comes before `LEFT OUTER JOIN`, every row in `toys` is kept. Matched toys show their girl’s name, and unmatched toys show `NULL` in the `girl` column.',
        },
        toolbox: [
          '`LEFT OUTER JOIN`: Keeps every row from the left table and pairs matching rows from the right table (or pads with `NULL`).',
          '`RIGHT OUTER JOIN`: Mirror image of `LEFT OUTER JOIN`—evaluates the right table against the left table.',
          'Multiple matches: One-to-many matches produce one output row per match; unmatched rows still emit once with `NULL`.',
          'Anti-join trick: `LEFT OUTER JOIN ... WHERE right.id IS NULL` finds orphan/unused rows without `NOT IN`.',
        ],
      },
      {
        id: 'sql-ch10-self-joins',
        title: 'Self-Referencing Foreign Keys & the Self-Join',
        subtitle: 'Querying clown hierarchies inside a single table',
        readTimeMinutes: 7,
        pdfPages: '428–435 (PDF pp. 459–466)',
        storyHook:
          'Back in Dataville, the clowns are organizing! Mister Sniffles sits at the top of the clown hierarchy; Clarabelle and Snuggles report to him; Babe, Bonzo, and Pickles report to Clarabelle; while Elsie, Mr. Hobo, Scooter, and Zippo report to Snuggles. How do you store—and query—who reports to whom without building an extra table?',
        sections: [
          {
            heading: 'A Self-Referencing Foreign Key in `clown_info`',
            body: [
              'At first you might think we need a brand-new `clown_boss` table holding `(id, boss_id)`—one-to-one with `clown_info`. But since there’s no sensitive salary data to hide here, adding a second table is overkill!',
              'Instead, we simply add a `boss_id` column directly inside `clown_info`. That `boss_id` column stores the `id` of another clown *in the exact same table*. We call this a **self-referencing foreign key**: a table’s primary key reused inside that same table for another purpose. (In the book, Mister Sniffles uses his own `id = 10` as his `boss_id` to avoid a `NULL`.)',
            ],
            tablePreview: {
              title: 'clown_info With Self-Referencing Foreign Key boss_id (p. 432)',
              columns: ['id', 'name', 'boss_id'],
              rows: [
                [1, 'Elsie', 3],
                [2, 'Pickles', 5],
                [3, 'Snuggles', 10],
                [4, 'Mr. Hobo', 3],
                [5, 'Clarabelle', 10],
                [6, 'Scooter', 3],
                [7, 'Zippo', 3],
                [8, 'Babe', 5],
                [9, 'Bonzo', 5],
                [10, 'Mister Sniffles', 10],
              ],
              caption:
                'Elsie (id 1) has boss_id = 3, which points right back to id = 3 (Snuggles) in this very same table!',
            },
            callout: {
              type: 'anatomy',
              title: 'Self-Referencing Foreign Key Defined',
              text: 'A **self-referencing foreign key** is the primary key of a table (`clown_info.id`) used as a foreign key column (`clown_info.boss_id`) inside **that same table** to express parent-child or manager-subordinate relationships.',
            },
          },
          {
            heading: 'Pretending One Table Is Two Tables: The Self-Join',
            body: [
              '`SELECT name, boss_id FROM clown_info;` only gives us cryptic boss numbers (`3`, `5`, `10`). We want the clown’s name AND their boss’s name side by side (`Elsie | Snuggles`)!',
              'Imagine you had two identical copies of the table: `clown_info1` and `clown_info2`. You’d join `c1.boss_id = c2.id`. Thanks to **table aliases**, you don’t duplicate anything! A **self-join** references `clown_info` twice in the same query—once aliased `c1` (the employee clown) and once aliased `c2` (the boss clown).',
            ],
            codeBlocks: [
              {
                title: 'Self-Join on clown_info (Book INNER JOIN + Live SQL Lab LEFT JOIN)',
                language: 'sql',
                code: `-- Book Self-Join (p. 435 — returns every clown whose boss_id matches an id):
SELECT c1.name AS clown, c2.name AS boss
FROM clown_info c1
INNER JOIN clown_info c2
  ON c1.boss_id = c2.id;

-- Safer Self-Join using LEFT JOIN (keeps Mister Sniffles when boss_id IS NULL in Live SQL Lab!):
SELECT c1.name AS clown, c2.name AS boss
FROM clown_info c1
LEFT JOIN clown_info c2
  ON c1.boss_id = c2.id;`,
                explanation:
                  'In the Live SQL Lab seed, Mister Sniffles has `boss_id = NULL` instead of `10`! Using `LEFT JOIN` ensures Mister Sniffles still appears (with `boss = NULL`) instead of disappearing.',
                runnable: true,
                expectedOutput:
                  'Each clown paired with their boss’s name (e.g., Elsie -> Snuggles, Snuggles -> Mister Sniffles).',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Table Aliases Are Mandatory in a Self-Join!',
              text: 'If you write `FROM clown_info INNER JOIN clown_info ON boss_id = id`, SQL has no idea *which* copy of `clown_info` you mean and immediately throws an ambiguous table/column error. Always give each reference a distinct alias (`c1` and `c2`, or `emp` and `mgr`)!',
            },
          },
          {
            heading: 'Hierarchies in the Real World',
            body: [
              'Self-joins appear everywhere in production systems: employee org charts (`employee.manager_id -> employee.id`), threaded comments (`comment.parent_id -> comment.id`), category trees (`category.parent_category_id`), and manufacturing bills of materials.',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Recursive CTEs Beyond One Hop',
              text: 'A single self-join (`c1` to `c2`) looks one level up the hierarchy (clown -> direct boss). When you need to walk an arbitrary number of levels (clown -> boss -> director -> CEO) in Snowflake, PostgreSQL, BigQuery, or SQLite, SQL pairs the self-join pattern with `WITH RECURSIVE` Common Table Expressions (CTEs)!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Can you use an `OUTER JOIN` (like `LEFT OUTER JOIN`) in a self-join?',
            a: 'Yes! In fact, `LEFT OUTER JOIN` is usually *better* than `INNER JOIN` when the top boss (like a CEO or Mister Sniffles) stores `NULL` for `boss_id`, because an `INNER JOIN` would drop the top boss from the results.',
          },
          {
            q: 'Wait—doesn’t joining a table to itself double my disk storage?',
            a: 'Not at all! `c1` and `c2` are just temporary query aliases pointing to the exact same single `clown_info` table.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil (p. 433–435): Given `clown_info(id, name, boss_id)`, which `ON` condition correctly matches each clown (`c1`) to their boss (`c2`)?',
          options: [
            'ON c1.boss_id = c2.id',
            'ON c1.id = c2.id',
            'ON c1.boss_id = c2.boss_id',
            'ON clown_info.boss_id = clown_info.id',
          ],
          answer: 'ON c1.boss_id = c2.id',
          explanation:
            'Take `boss_id` from the employee instance (`c1`) and match it to the primary key `id` of the boss instance (`c2`), then select `c1.name` and `c2.name AS boss`.',
        },
        toolbox: [
          'Self-Referencing Foreign Key: Reuses a table’s own primary key inside another column of that same table (like `boss_id` referencing `id`).',
          'Self-Join: Joins a table to itself using two distinct table aliases (`c1` and `c2`) as if they were two separate tables.',
          'Always alias both copies (`c1.name, c2.name AS boss`) so SQL knows which role each column comes from.',
        ],
      },
      {
        id: 'sql-ch10-unions',
        title: '`UNION`, `UNION ALL`, `CREATE TABLE AS`, `INTERSECT` & `EXCEPT`',
        subtitle: 'Stacking query results vertically and finding overlaps or differences',
        readTimeMinutes: 8,
        pdfPages: '436–442, 453 (PDF pp. 467–473, 484)',
        storyHook:
          'Joins glue columns together *horizontally* across matching keys. Now Greg asks something totally different: "I have job titles scattered across three separate tables—`job_current`, `job_desired`, and `job_listings`. How do I stack all those titles into one giant vertical list?" Enter `UNION`!',
        sections: [
          {
            heading: 'Stacking Queries With `UNION` (and Its Strict Rules)',
            body: [
              'A **`UNION`** combines the rows of two or more `SELECT` statements into a single result table. Think of `UNION` as overlapping Venn circles—by default, **`UNION` automatically strips out duplicates**, returning each distinct value once.',
              'Greg tries sticking `ORDER BY title` onto every `SELECT` inside his `UNION` and hits an immediate error! Why? Because `UNION` follows strict rules: **only ONE `ORDER BY`** is allowed, right at the **very end** of the entire `UNION` statement; every `SELECT` must return the **exact same number of columns** with identical expressions/aggregates; and column data types must match or be convertible.',
            ],
            tablePreview: {
              title: 'UNION vs. UNION ALL Output Sample (p. 439–440)',
              columns: ['UNION (Distinct Only)', 'UNION ALL (Keeps All Duplicates)'],
              rows: [
                ['Baker', 'Baker, Baker (×2)'],
                ['Cat Herder', 'Cat Herder'],
                ['Cat Wrangler', 'Cat Wrangler'],
                ['Clown', 'Clown, Clown, Clown (×3)'],
                ['Dog Trainer', 'Dog Trainer, Dog Trainer (×2)'],
                ['Lawyer', 'Lawyer, Lawyer, Lawyer, Lawyer (×4)'],
              ],
              caption:
                'UNION deduplicates across all SELECTs; UNION ALL preserves every row from every SELECT.',
            },
            codeBlocks: [
              {
                title: 'UNION and UNION ALL across Greg’s three job tables (p. 439–440)',
                language: 'sql',
                code: `-- Deduplicated alphabetical list of all job titles across 3 tables:
SELECT title FROM job_current
UNION
SELECT title FROM job_desired
UNION
SELECT title FROM job_listings
ORDER BY title;

-- Keep every single occurrence (including duplicates) with UNION ALL:
SELECT title FROM job_current
UNION ALL
SELECT title FROM job_desired
UNION ALL
SELECT title FROM job_listings
ORDER BY title;`,
                explanation:
                  'Both queries run directly in the Live SQL Lab! Notice `Web Developer` and `Data Engineer` appear once in `UNION`, and twice each in `UNION ALL`.',
                runnable: true,
                expectedOutput:
                  'UNION returns 6 unique titles; UNION ALL returns all 9 rows sorted alphabetically.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Rule #1 of UNION: Same Column Count, One `ORDER BY` at the End!',
              text: 'You cannot `SELECT` two columns in the first query and one column in the second query, and you cannot put `ORDER BY` after intermediate `SELECT`s. Put a single `ORDER BY` on the very last `SELECT` to sort the combined result set.',
            },
          },
          {
            heading: 'Data Type Conversion & `CREATE TABLE ... AS UNION`',
            body: [
              'What happens if you `UNION` an `INTEGER` column (`contact_id` from `job_current`) with a `VARCHAR` column or a `DECIMAL(12,2)` column (`salary` from `job_listings`)? SQL widens to a common compatible type—converting `INTEGER` to `VARCHAR` (if paired with text) or `DEC(12,2)` (if paired with decimal currency)!',
              'To save and inspect a `UNION` result permanently (or run `DESC` on it), wrap any `SELECT` or `UNION` inside **`CREATE TABLE my_union AS ...`**. Note: in a `UNION`, the **column names** in the final result always come from the *first* `SELECT`!',
            ],
            codeBlocks: [
              {
                title: 'Persisting a UNION into a real table with CREATE TABLE AS (p. 441)',
                language: 'sql',
                code: `CREATE TABLE my_union AS
SELECT title FROM job_current
UNION
SELECT title FROM job_desired
UNION
SELECT title FROM job_listings;

SELECT * FROM my_union ORDER BY title;`,
                explanation:
                  '`CREATE TABLE <name> AS <SELECT/UNION>` materializes the combined output as a brand-new table you can inspect, query, or `DROP TABLE my_union;` afterward.',
                runnable: true,
                expectedOutput:
                  'Creates my_union with 6 unique job titles.',
              },
            ],
          },
          {
            heading: 'Overlap & Difference: `INTERSECT` and `EXCEPT`',
            body: [
              'Two cousin set operators work just like `UNION`: **`INTERSECT`** returns only rows present in **BOTH** the first query AND the second query (the overlap of two Venn circles), while **`EXCEPT`** returns rows present in the **first** query that are **NOT** in the second query.',
              'Careful: in *Head First SQL*, MySQL 5.x did not support `INTERSECT` or `EXCEPT` at all! (MySQL finally added them in version 8.0.31, whereas PostgreSQL, Snowflake, BigQuery, Oracle—using `MINUS`—and SQLite in our Live SQL Lab support them out of the box.)',
            ],
            codeBlocks: [
              {
                title: 'INTERSECT and EXCEPT on job_current vs. job_desired (p. 442)',
                language: 'sql',
                code: `-- Job titles that appear in BOTH job_desired AND job_listings:
SELECT title FROM job_desired
INTERSECT
SELECT title FROM job_listings;

-- Job titles people currently hold that are NOT in job_listings:
SELECT title FROM job_current
EXCEPT
SELECT title FROM job_listings;`,
                explanation:
                  'Try this in Live SQL Lab (SQLite supports both `INTERSECT` and `EXCEPT` natively!). Look how concise `EXCEPT` is compared to writing a `NOT IN` subquery.',
                runnable: true,
                expectedOutput:
                  'INTERSECT returns Data Engineer and Web Developer; EXCEPT returns Data Analyst, Software Engineer, Technical Writer.',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Always Prefer `UNION ALL` When Deduplication Isn’t Needed',
              text: 'In cloud warehouses (Snowflake, BigQuery, Spark), `UNION` triggers an expensive cluster-wide sort/hash shuffle just to remove duplicates! If your stacked tables are already disjoint (like monthly event partitions `events_2025_01` and `events_2025_02`), use **`UNION ALL`** for instant, zero-shuffle streaming speed.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Does changing the order of the `SELECT` statements in a `UNION` change the output?',
            a: 'Not for the set of values returned (`UNION` returns the same combined rows regardless of order)—though the **column headers** are always inherited from the very first `SELECT` statement.',
          },
          {
            q: 'What if I `UNION` an `INTEGER` column with a `VARCHAR` column?',
            a: 'Since arbitrary text like `\'Chef\'` can’t become an integer, SQL promotes the resulting column to `VARCHAR` and converts the integers to text strings. If the two types aren’t convertible at all, the query fails.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil (p. 441 & p. 453): If you run `CREATE TABLE my_table AS SELECT contact_id FROM job_current UNION SELECT salary FROM job_listings;` where `contact_id` is `INT` and `salary` is `DEC(12,2)`, what column name and data type will `DESC my_table;` show?',
          options: [
            'Column named contact_id with data type DEC(12,2)',
            'Column named salary with data type INT',
            'Two columns: contact_id (INT) and salary (DEC(12,2))',
            'An error because INT and DEC(12,2) cannot be unioned',
          ],
          answer: 'Column named contact_id with data type DEC(12,2)',
          explanation:
            'The first `SELECT` supplies the column name (`contact_id`), and SQL widens the type from `INT` to `DEC(12,2)` so both integer IDs and decimal salaries fit without precision loss.',
        },
        toolbox: [
          '`UNION`: Stacks results from multiple matching-width `SELECT`s and removes duplicate rows (one `ORDER BY` at the very end).',
          '`UNION ALL`: Same as `UNION`, but keeps all duplicates and runs faster.',
          '`CREATE TABLE name AS ...`: Materializes any `SELECT` or `UNION` output into a persistent table.',
          '`INTERSECT`: Returns rows found in both queries; `EXCEPT`: Returns rows in the first query but not the second (supported in SQLite/Postgres/MySQL 8.0.31+).',
        ],
      },
      {
        id: 'sql-ch10-subqueries-vs-joins',
        title: 'Subqueries vs. Joins: The Shocking Truth Revealed',
        subtitle: 'Converting between joins and subqueries—and knowing when each wins',
        readTimeMinutes: 7,
        pdfPages: '443–451 (PDF pp. 474–482)',
        storyHook:
          'Remember *The Inqueryer* tabloid claim at the end of Chapter 9—that anything you can do with a subquery, you can do with a join? Time to put that headline under the microscope, translate a subquery to a join (and a self-join into a correlated subquery!), and settle the Fireside Chat between Join and Subquery.',
        sections: [
          {
            heading: 'Rewriting a Subquery as a Join (and a Self-Join as a Subquery)',
            body: [
              'Remember our very first subquery from Chapter 9 (`WHERE jc.title IN (SELECT title FROM job_listings)`)? Replacing that `WHERE` clause with `INNER JOIN job_listings jl ON jc.title = jl.title;` produces the **exact same contacts** because an `INNER JOIN` only keeps rows where `jc.title` matches a title in `job_listings`!',
              'And it goes both ways! Even Chapter 10’s self-join (`clown_info c1 INNER JOIN clown_info c2 ON c1.boss_id = c2.id`) can be rewritten as a **correlated subquery** right inside the `SELECT` column list.',
            ],
            codeBlocks: [
              {
                title: 'Two-way conversion: Subquery <-> Join (p. 444 & p. 449)',
                language: 'sql',
                code: `-- 1) Ch. 9 Subquery rewritten as an INNER JOIN (p. 444):
SELECT mc.first_name, mc.last_name, jc.title
FROM job_current AS jc
NATURAL JOIN my_contacts AS mc
INNER JOIN job_listings jl
  ON jc.title = jl.title;

-- 2) Ch. 10 Self-Join rewritten as a Correlated Subquery (p. 449):
SELECT c1.name AS clown,
       (SELECT name FROM clown_info WHERE c1.boss_id = id) AS boss
FROM clown_info c1;`,
                explanation:
                  'Try both in Live SQL Lab! Notice how the correlated subquery version naturally returns Mister Sniffles with `boss = NULL` just like a `LEFT JOIN` self-join.',
                runnable: true,
                expectedOutput:
                  'Query 2 returns all 10 clowns from clown_info with their boss name (and NULL for Mister Sniffles).',
              },
            ],
          },
          {
            heading: 'Fireside Chat: When Is a Subquery Better Than a Join?',
            body: [
              'Wait—if you already wrote working subqueries, should you rewrite them all as joins? **No!** But each shines in specific situations:',
              '**Where Joins Win**: When you need columns from **multiple tables** in your final `SELECT` results (a `WHERE` subquery only filters—it can’t return columns from the inner table!), and often when optimizing large multi-table lookups. **Where Subqueries Win**: When filtering against an **aggregate** like `AVG(salary)` (`WHERE jc.salary > (SELECT AVG(salary) FROM job_current)`—you can’t put `AVG()` directly in `WHERE` and you can’t fake it with `ORDER BY ... LIMIT`!), and inside `INSERT`, `UPDATE`, and `DELETE` statements.',
            ],
            tablePreview: {
              title: 'Join vs. Subquery Scorecard (pp. 445–448)',
              columns: ['Task', 'Best Tool', 'Why?'],
              rows: [
                ['Return columns from 2+ tables', 'JOIN', 'Subqueries in WHERE cannot expose inner-table columns'],
                ['Compare rows to AVG(salary)', 'Subquery', 'Aggregates are illegal directly inside WHERE; LIMIT cannot solve > AVG'],
                ['Single highest salary title (no ties)', 'ORDER BY + LIMIT 1 or Subquery', 'Both work; subquery handles ties safely'],
                ['Check non-existence / filter UPDATE/DELETE', 'Subquery (NOT EXISTS) or LEFT JOIN', 'Subqueries plug straight into INSERT/UPDATE/DELETE'],
              ],
              caption:
                'Both belong in your toolbox—pick whichever makes your intent clearest and runs fastest on your engine.',
            },
            callout: {
              type: 'brain-tip',
              title: 'Look Ahead: Trouble Ahead for Greg’s Growing Team!',
              text: 'Greg’s recruiting business is booming, so he hires helpers—**Jim** and **Frank**—who can barely spell `SELECT`! What happens the day multiple semi-trained people start inserting, updating, and querying the exact same tables at the same time? Welcome to Chapter 11: Defensive Databases!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Wait—can I replace EVERY subquery with `ORDER BY ... DESC LIMIT 1`?',
            a: 'Nope! `LIMIT 1` works for finding a single `MAX` or `MIN` (if there are no ties), but it completely fails for `WHERE jc.salary > (SELECT AVG(salary) FROM job_current)` because "above average" can’t be sliced with a fixed row count.',
          },
          {
            q: 'Are joins really faster than subqueries?',
            a: 'Historically in older MySQL 5.x, joins were almost always faster than correlated subqueries. Today’s modern query optimizers (MySQL 8, PostgreSQL, Snowflake) rewrite many subqueries into hash/merge joins automatically—so write for clarity first, then profile with `EXPLAIN`!',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil (p. 447–448): Look at `SELECT mc.first_name, mc.last_name FROM my_contacts mc NATURAL JOIN job_current jc WHERE jc.salary > (SELECT AVG(salary) FROM job_current);`. Are you better off keeping the subquery here, or replacing it with `ORDER BY ... LIMIT`?',
          options: [
            'Better off keeping the subquery (LIMIT cannot compute or filter against AVG)',
            'Better off replacing it with ORDER BY jc.salary DESC LIMIT 1',
            'Better off replacing it with a CROSS JOIN',
            'Neither works because AVG is illegal inside subqueries',
          ],
          answer: 'Better off keeping the subquery (LIMIT cannot compute or filter against AVG)',
          explanation:
            'Unlike `MAX(salary)`, you cannot sort salaries and take a fixed `LIMIT` to find everyone above the average—you need the subquery (or a CTE/window function) to compute `AVG(salary)`.',
        },
        toolbox: [
          'Most `IN` subqueries convert cleanly into `INNER JOIN`s, and `NOT EXISTS` converts into `LEFT OUTER JOIN ... WHERE key IS NULL`.',
          'Choose **Joins** when you need columns from multiple tables in your output.',
          'Choose **Subqueries** for `WHERE` aggregate comparisons (`> AVG(...)`) and nested `INSERT`/`UPDATE`/`DELETE` conditions.',
        ],
      },
    ],
  },
  {
    id: 'sql-ch11',
    track: 'sql',
    numberLabel: 'Chapter 11',
    title: 'Constraints, Views, and Transactions',
    tagline: 'See, this is where you went wrong. For "quantity" you entered "a whole bunch."',
    summary:
      'Welcome to Defensive Databases, Part 1! Prevent bad data entry from teammates using CHECK constraints, package complex or sensitive queries into Views (with updatable rules, WITH CHECK OPTION, and DROP VIEW), prevent ATM disasters and race conditions via ACID principles, and control multi-step changes safely with START TRANSACTION, COMMIT, ROLLBACK, and MySQL InnoDB.',
    topics: [
      {
        id: 'sql-ch11-check-constraints',
        title: 'Jim’s Mistakes & `CHECK` Constraints',
        subtitle: 'Stopping mystery values like gender = "X" before they corrupt your tables',
        readTimeMinutes: 7,
        pdfPages: '455–462 (PDF pp. 486–493)',
        storyHook:
          'Greg hires Jim to enter new clients into `my_contacts`. On day one, Jim gets a client named Pat Murphy—no gender listed! Remembering "avoid NULLs," Jim decides to invent his own value: `\'X\'`. Three months later, Greg runs demographic counts: 5,975 females + 6,982 males = 12,957... out of 12,970 total rows! Where did 13 mystery people go?!',
        sections: [
          {
            heading: 'Unconstrained Data Entry Strikes Back',
            body: [
              'When Jim guessed `\'X\'` instead of asking or leaving `NULL`, SQL happily accepted it because `gender CHAR(1)` only checked that the string was 1 character long—not *which* character it was!',
              'How do you stop humans (and buggy app scripts) from inventing invalid values? With a **`CHECK` constraint**—a rule attached to a column that rejects any `INSERT` or `UPDATE` failing a `WHERE`-style condition.',
            ],
            tablePreview: {
              title: 'Greg’s Missing Demographics Mystery (p. 459)',
              columns: ['Query', 'Result'],
              rows: [
                ["SELECT COUNT(*) AS Females FROM my_contacts WHERE gender = 'F';", 5975],
                ["SELECT COUNT(*) AS Males FROM my_contacts WHERE gender = 'M';", 6982],
                ['SELECT COUNT(*) AS Total FROM my_contacts;', 12970],
                ["SELECT gender FROM my_contacts WHERE gender <> 'M' AND gender <> 'F';", "13 rows of 'X'!"],
              ],
              caption:
                '5,975 + 6,982 = 12,957, leaving 13 mystery \'X\' rows courtesy of Jim.',
            },
            codeBlocks: [
              {
                title: 'Creating and Altering tables with CHECK constraints (p. 460–461)',
                language: 'sql',
                code: `-- Restrict piggy_bank coins to P, N, D, or Q:
CREATE TABLE piggy_bank_checked (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  coin CHAR(1) CHECK (coin IN ('P', 'N', 'D', 'Q'))
);

-- Adding a CHECK constraint to an existing table (Standard SQL / MySQL 8+):
-- ALTER TABLE my_contacts ADD CONSTRAINT chk_gender CHECK (gender IN ('M', 'F'));

-- Combining multiple CHECK conditions with SUBSTRING (p. 461):
CREATE TABLE mystery_table (
  column1 INT CHECK (column1 > 200),
  column2 CHAR(1) CHECK (column2 NOT IN ('x', 'y', 'z')),
  column3 VARCHAR(3) CHECK ('A' = SUBSTR(column3, 1, 1)),
  column4 VARCHAR(3) CHECK ('A' = SUBSTR(column4, 1, 1) AND '9' = SUBSTR(column4, 2, 1))
);`,
                explanation:
                  'Try running this in Live SQL Lab! (Note: SQLite uses `SUBSTR()` instead of `SUBSTRING()`, and both SQLite and modern MySQL 8.0.16+ actively enforce `CHECK` constraints—so inserting `\'X\'` or `150` fails with a constraint error!)',
                runnable: true,
                expectedOutput:
                  'Creates piggy_bank_checked and mystery_table with active column-level CHECK validation.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch It! Historical MySQL 5.x Ignored `CHECK` Constraints',
              text: '*Head First SQL* warns that MySQL 5.x parses `CHECK (...)` syntax without actually enforcing it! Good news if you run modern databases: **MySQL 8.0.16+**, **PostgreSQL**, and **SQLite** DO enforce `CHECK` constraints. On legacy MySQL 5 servers, DBAs enforced rules using `BEFORE INSERT` triggers or `VIEW ... WITH CHECK OPTION`.',
            },
          },
          {
            heading: 'What Can Go Inside a `CHECK` Constraint?',
            body: [
              'Think of `CHECK (...)` just like a `WHERE` clause: you can use `IN`, `NOT IN`, `BETWEEN`, `AND`, `OR`, comparison operators (`>`, `<`, `>=`), and string functions like `SUBSTRING`—**with one catch: you cannot put a subquery inside a `CHECK` constraint!**',
            ],
            callout: {
              type: 'brain-tip',
              title: 'How Jim Could Have Avoided `\'X\'` Without Guessing',
              text: 'If you genuinely don’t know a value yet, leaving a nullable column as `NULL` (or adding an explicit `\'U\'` / Unknown option agreed on in the schema) is infinitely better than making up secret codes like `\'X\'` that break downstream reports!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Can I put anything in a `CHECK` constraint that works in a `WHERE` clause?',
            a: 'Almost everything—`AND`, `OR`, `IN`, `NOT`, `BETWEEN`, and scalar functions all work! The big exception is subqueries: standard SQL forbids `SELECT` subqueries inside `CHECK`.',
          },
          {
            q: 'What happens if someone tries to `INSERT` a value that fails the `CHECK`?',
            a: 'The RDBMS throws an error and rejects the entire `INSERT`—keeping dirty mystery values completely out of your table!',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil (p. 461–462): Look at `column4 VARCHAR(3) CHECK (\'A\' = SUBSTRING(column4, 1, 1) AND \'9\' = SUBSTRING(column4, 2, 1))`. Which value would be ALLOWED in `column4`?',
          options: [
            "'A9Z'",
            "'9A1'",
            "'B90'",
            "'A85'",
          ],
          answer: "'A9Z'",
          explanation:
            'Character 1 (`SUBSTRING(column4, 1, 1)`) must be `\'A\'`, and character 2 (`SUBSTRING(column4, 2, 1)`) must be `\'9\'`. Up to 3 characters fit in `VARCHAR(3)`, so `\'A9Z\'` passes both checks!',
        },
        toolbox: [
          '`CHECK` constraint: Restricts values allowed during `INSERT` and `UPDATE` using `WHERE`-style conditions (no subqueries).',
          'Combine multiple checks with `AND`, `OR`, `IN`, `NOT IN`, `BETWEEN`, and functions.',
          'Engine check: Enforced natively in SQLite, PostgreSQL, and MySQL 8.0.16+ (older MySQL 5.x silently ignored `CHECK`).',
        ],
      },
      {
        id: 'sql-ch11-views',
        title: 'Views: `CREATE VIEW`, `WITH CHECK OPTION` & `DROP VIEW`',
        subtitle: 'Virtual tables that simplify complex queries, hide sensitive columns, and guard inserts',
        readTimeMinutes: 8,
        pdfPages: '463–477, 491 (PDF pp. 494–508, 522)',
        storyHook:
          'Every single morning, Frank types the exact same multi-line joins to pull Web Designers from `job_desired` and Technical Writer openings from `job_listings`. Saving queries in a `.txt` file risks accidental edits or deletion. Instead, why not save the query right *inside the database* as a **View**?',
        sections: [
          {
            heading: 'Creating and Querying Virtual Tables With `CREATE VIEW`',
            body: [
              'A **view** is a saved `SELECT` query stored inside your database that acts like a **virtual table**. Creating one is effortless—just prefix any working `SELECT` statement with **`CREATE VIEW view_name AS`**!',
              'When you run `SELECT * FROM web_designers;`, the database executes your saved query on the fly (just like a subquery in `FROM (...) AS web_designers`), so you **always see fresh live data** whenever underlying tables are updated! Three huge wins: views hide query complexity, shield apps when base tables evolve, and hide sensitive columns (like credit cards or salaries) from users who don’t need them.',
            ],
            tablePreview: {
              title: 'SELECT * FROM web_designers; Output (p. 466)',
              columns: ['first_name', 'last_name', 'phone', 'email'],
              rows: [
                ['John', 'Martinez', '5559872', 'jm@someemail.com'],
                ['Samantha', 'Hoffman', '5556948', 'sammy@someemail.com'],
                ['Todd', 'Hertz', '5557888', 'tod@someemail.com'],
                ['Fred', 'McDougal', '5557744', 'fm@someemail.com'],
              ],
              caption:
                'Frank simply types SELECT * FROM web_designers; instead of retyping a multi-table join every day.',
            },
            codeBlocks: [
              {
                title: 'Creating Frank’s views and the multi-join job_raises view (p. 465 & p. 470)',
                language: 'sql',
                code: `-- 1) View for Web Designer candidates:
CREATE VIEW web_designers AS
SELECT mc.first_name, mc.last_name, mc.email
FROM my_contacts mc
NATURAL JOIN job_desired jd
WHERE jd.title = 'Web Designer';

-- 2) View for Technical Writer listings:
CREATE VIEW tech_writer_jobs AS
SELECT title, salary, description, zip
FROM job_listings
WHERE title = 'Technical Writer';

-- 3) Frank's 3-table raise calculator view (p. 470):
CREATE VIEW job_raises AS
SELECT mc.first_name, mc.last_name, mc.email,
       jc.contact_id, jc.salary, jd.salary_low,
       jd.salary_low - jc.salary AS raise
FROM job_current jc
INNER JOIN job_desired jd ON jc.contact_id = jd.contact_id
INNER JOIN my_contacts mc ON jc.contact_id = mc.contact_id;

SELECT * FROM job_raises ORDER BY last_name;`,
                explanation:
                  'Run these in Live SQL Lab! Notice `job_raises` hides a 3-table inner join and salary math behind one clean `SELECT * FROM job_raises ORDER BY last_name;` query.',
                runnable: true,
                expectedOutput:
                  'Shows each contact’s current salary, desired salary_low, and computed raise sorted by last_name.',
              },
            ],
            callout: {
              type: 'anatomy',
              title: 'What a View Is Actually Doing Under the Hood',
              text: 'A view stores **zero copied rows**—only its `SELECT` definition persists! Running `SELECT * FROM web_designers;` behaves identically to running `SELECT * FROM (SELECT ... WHERE jd.title = \'Web Designer\') AS web_designers;`.',
            },
          },
          {
            heading: 'Updatable Views & `WITH CHECK OPTION`',
            body: [
              'Surprise: you can actually `INSERT`, `UPDATE`, and `DELETE` through a view to modify its underlying table—**if it is an updatable view**! To be updatable, a view must include **all `NOT NULL` columns** of the base table and contain **no** aggregates (`SUM`, `COUNT`, `AVG`), `GROUP BY`, `DISTINCT`, `HAVING`, `IN`, or `NOT IN`.',
              'Wait—look at the `piggy_bank` twist on page 473–474: if you create `pb_quarters` (`WHERE coin = \'Q\'`) *without* `CHECK OPTION`, `INSERT INTO pb_quarters VALUES (NULL, \'D\', 1942);` **succeeds**, sneaking a dime into `piggy_bank` through a quarters view! Add **`WITH CHECK OPTION`** (like on `pb_dimes`), and the RDBMS rejects any `INSERT` or `UPDATE` that violates the view’s `WHERE` clause!',
            ],
            tablePreview: {
              title: 'Final piggy_bank After pb_quarters & pb_dimes Exercise (p. 474)',
              columns: ['id', 'coin', 'coin_year', 'Why?'],
              rows: [
                [11, 'Q', 1993, "Inserted into pb_quarters — matches WHERE coin = 'Q'"],
                [12, 'D', 1942, 'Inserted into pb_quarters — succeeded because NO CHECK OPTION!'],
                ['(Error)', 'Q', 2005, "Rejected by pb_dimes — WITH CHECK OPTION blocked 'Q' != 'D'!"],
              ],
              caption:
                'Notice DELETE and UPDATE on pb_quarters for \'N\' or \'P\' affect 0 rows because the view only exposes rows where coin = \'Q\'.',
            },
            codeBlocks: [
              {
                title: 'Live SQL Lab Sandbox: Creating, querying, and dropping pb_quarters (p. 472 & p. 477)',
                language: 'sql',
                code: `CREATE VIEW pb_quarters AS
SELECT * FROM piggy_bank WHERE coin = 'Q';

SELECT * FROM pb_quarters;

DROP VIEW pb_quarters;`,
                explanation:
                  'Runs cleanly in Live SQL Lab! Shows only quarter rows from `piggy_bank`, then removes the virtual view with `DROP VIEW` without touching `piggy_bank`.',
                runnable: true,
                expectedOutput:
                  'Returns rows 1 (Q, 1950) and 4 (Q, 1999) from piggy_bank, then drops pb_quarters.',
              },
              {
                title: 'Updatable views & WITH CHECK OPTION in MySQL / PostgreSQL (p. 473–474)',
                language: 'sql',
                code: `-- Without CHECK OPTION, 'D' sneaks through pb_quarters into piggy_bank:
CREATE VIEW pb_quarters AS
SELECT * FROM piggy_bank WHERE coin = 'Q';
INSERT INTO pb_quarters (coin, coin_year) VALUES ('D', 1942);

-- WITH CHECK OPTION rejects 'Q' because it violates WHERE coin = 'D':
CREATE VIEW pb_dimes AS
SELECT * FROM piggy_bank WHERE coin = 'D'
WITH CHECK OPTION;
-- INSERT INTO pb_dimes (coin, coin_year) VALUES ('Q', 2005); -- Fails!`,
                explanation:
                  'In MySQL and PostgreSQL, simple views covering all `NOT NULL` columns are directly updatable—so `WITH CHECK OPTION` is what prevents out-of-scope inserts like `\'Q\'` into `pb_dimes`. (Note: SQLite keeps views read-only by default unless paired with `INSTEAD OF` triggers, so this MySQL/PostgreSQL pattern is shown for reference.)',
                runnable: false,
                expectedOutput:
                  'In MySQL / PostgreSQL: pb_quarters accepts (D, 1942); pb_dimes blocks (Q, 2005) due to WITH CHECK OPTION.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Imitating `CHECK` Constraints in Legacy MySQL',
              text: 'Because `WITH CHECK OPTION` checks every `INSERT` and `UPDATE` against the view’s `WHERE` clause, creating a view `WHERE gender IN (\'M\', \'F\') WITH CHECK OPTION` for Jim stops `\'X\'` cold even on older MySQL versions!',
            },
          },
          {
            heading: 'Inspecting and Dropping Views (`SHOW TABLES`, `DESC`, `DROP VIEW`)',
            body: [
              'In MySQL, views show up alongside regular tables when you run `SHOW TABLES;`, and `DESC web_designers;` displays the view’s column structure. Always clean up retired views with **`DROP VIEW view_name;`**—and drop dependent views *before* dropping their underlying tables.',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Views Are the Backbone of dbt & Analytics',
              text: 'In modern Cloud Data Warehouses (Snowflake, BigQuery, Redshift) and **dbt (data build tool)**, almost every analytics model starts as a `CREATE VIEW`! Views expose clean, masked, business-friendly datasets to BI dashboards (Looker, Tableau, Power BI) while keeping PII columns hidden.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What happens if I drop a table that a view is built on?',
            a: 'The view becomes broken (referencing a missing table)! Different RDBMSs react differently, so it’s best practice to run `DROP VIEW` before you drop the base table it depends on.',
          },
          {
            q: 'Why would anyone ever `INSERT` through a view instead of directly into the table?',
            a: 'Usually it’s simpler to modify the base table directly—the two main exceptions are exposing only a safe subset of columns (letting remaining nullable columns default to `NULL`), or enforcing `WITH CHECK OPTION` rules.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil (p. 473–474): Given `CREATE VIEW pb_dimes AS SELECT * FROM piggy_bank WHERE coin = \'D\' WITH CHECK OPTION;`, what happens when you run `INSERT INTO pb_dimes VALUES (NULL, \'Q\', 2005);`?',
          options: [
            'It fails with an error because \'Q\' violates the view’s WHERE coin = \'D\' clause',
            'It inserts \'Q\' into piggy_bank anyway because views don’t validate data',
            'It converts \'Q\' into \'D\' automatically',
            'It deletes all quarters from piggy_bank',
          ],
          answer: 'It fails with an error because \'Q\' violates the view’s WHERE coin = \'D\' clause',
          explanation:
            '`WITH CHECK OPTION` forces every `INSERT` and `UPDATE` through the view to satisfy the view’s `WHERE` condition (`coin = \'D\'`), blocking `\'Q\'`.',
        },
        toolbox: [
          '`CREATE VIEW name AS SELECT ...`: Saves a query as a reusable virtual table that always reflects fresh underlying data.',
          'Updatable View: Contains all `NOT NULL` columns of the base table and no `GROUP BY`, `DISTINCT`, `HAVING`, `IN`, or aggregates (`SUM`/`COUNT`/`AVG`).',
          '`WITH CHECK OPTION`: Blocks `INSERT`/`UPDATE` through a view unless the new row satisfies the view’s `WHERE` clause.',
          '`DROP VIEW name;`: Removes a view cleanly without deleting rows from the base table.',
        ],
      },
      {
        id: 'sql-ch11-atm-acid',
        title: 'Dataville Savings & Loan ATM Disasters & ACID Properties',
        subtitle: 'Why multi-step database operations need all-or-nothing ACID guarantees',
        readTimeMinutes: 7,
        pdfPages: '478–483 (PDF pp. 509–514)',
        storyHook:
          'Mrs. Ethel P. Humphries walks up to the Dataville Savings & Loan ATM to transfer **1,000 samoleons** from checking (`1000`) to savings (`30`). She hits Transfer. Checking drops to `0`—then *BEEP*—the power goes out before savings is credited! When power returns, she has `0` in checking and `30` in savings. Where, oh where, did Mrs. Humphries’ samoleons go?!',
        sections: [
          {
            heading: 'Two Ways Databases Go Wild at the ATM',
            body: [
              'Mrs. Humphries’ disappearing 1,000 samoleons wasn’t caused by bad math—it happened because her transfer required **two separate changes** (`UPDATE checking` minus 1,000, then `UPDATE savings` plus 1,000) that weren’t protected as a single indivisible unit.',
              'Meanwhile across town, **John and Mary** share an account holding **350 samoleons** and visit two different ATMs at the exact same moment! Both ATMs check the balance (`350 >= 300`, plenty of money!), both dispense `300` cash while Mary fiddles for her phone, and both subtract `300`—leaving them with 600 samoleons in cash and **`-250` samoleons** in the bank!',
            ],
            tablePreview: {
              title: 'Two Classic Database Failures at Dataville Savings & Loan (pp. 478–480)',
              columns: ['Incident', 'What Went Wrong', 'Result Without Transactions'],
              rows: [
                ['Mrs. Humphries (Power Outage)', 'Step 1 (deduct checking) ran; power died before Step 2 (credit savings)', '1,000 samoleons vanished into thin air!'],
                ['John & Mary (Two ATMs at Once)', 'Mary’s ATM read 350 before John’s withdrawal finished & locked the row', 'Both withdrew 300 -> account hit -250!'],
              ],
              caption:
                'In both stories, individual SQL statements looked valid in isolation—the disaster happened because multi-step work wasn’t grouped safely.',
            },
            callout: {
              type: 'watch-out',
              title: 'The Golden Rule of Transactions',
              text: 'A **transaction** is a set of SQL statements that accomplish a **single logical unit of work**. During a transaction, if ALL steps cannot be completed cleanly without interference, **NONE of them should be completed**.',
            },
          },
          {
            heading: 'The Classic ACID Test',
            body: [
              'How do you know if your RDBMS truly protects multi-step SQL changes like a real transaction? Check all four letters of **ACID**:',
              '- **A — Atomicity**: All pieces of the transaction complete, or **none** of them do. Mrs. Humphries’ 1,000 samoleons vanished because Atomicity wasn’t enforced during the blackout.\n- **C — Consistency**: A completed transaction leaves the database in a valid, balanced state. Total samoleons before and after transfer still add up cleanly—no money created or destroyed.\n- **I — Isolation**: Every transaction sees a consistent snapshot isolated from concurrent transactions. Mary’s ATM shouldn’t have been allowed to read and spend the old `350` balance until John’s ATM finished and unlocked the account.\n- **D — Durability**: Once a transaction completes, it stays saved safely—surviving power outages or crashes via durable transaction logs stored separately from main memory.',
            ],
            callout: {
              type: 'anatomy',
              title: 'ACID Mnemonic for Cloud & SQL Interviews',
              text: '**A**tomicity (All-or-Nothing) · **C**onsistency (Valid Rules & Balances) · **I**solation (No Concurrent Dirty Reads/Races) · **D**urability (Survives Crashes & Power Loss via Write-Ahead Logs).',
            },
          },
          {
            heading: 'ACID Beyond Traditional Banks',
            body: [
              'Any time two SQL statements depend on each other—transferring money, decrementing inventory while creating an order row, or updating a primary table and an audit log—wrap them in an ACID transaction.',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: ACID Comes to Data Lakes!',
              text: 'Relational cloud databases (Amazon RDS, Aurora, Cloud SQL) provide ACID transactions automatically via InnoDB/PostgreSQL. Even better: modern **Data Lakehouse** formats like **Delta Lake** and **Apache Iceberg** bring ACID Atomicity & Isolation directly onto S3/GCS Parquet files so parallel Spark jobs never leave half-written tables!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Wait—how does Isolation actually stop John and Mary from double-spending?',
            a: 'When John’s ATM begins a transaction and modifies/locks the account row, Isolation blocks (or serializes) Mary’s ATM from reading/spending stale balance data until John’s transaction either commits (`50` left—insufficient for `300`!) or rolls back.',
          },
          {
            q: 'How does Durability protect data if the server plug gets yanked out?',
            a: 'Databases write committed changes to an append-only **transaction log (write-ahead log)** on durable storage. On restart after a crash, the engine replays committed log entries and undoes incomplete ones!',
          },
        ],
        exercise: {
          prompt:
            'Which two ACID properties were violated in the Dataville ATM stories: (1) Mrs. Humphries losing 1,000 samoleons halfway through a power outage, and (2) Mary’s ATM reading John’s un-updated 350 balance at the same time?',
          options: [
            '(1) Atomicity & (2) Isolation',
            '(1) Consistency & (2) Durability',
            '(1) Isolation & (2) Atomicity',
            '(1) Durability & (2) Consistency',
          ],
          answer: '(1) Atomicity & (2) Isolation',
          explanation:
            'Half a transfer completing violates **Atomicity** (all-or-nothing), while two concurrent sessions colliding on stale un-locked balances violates **Isolation**.',
        },
        toolbox: [
          'Transaction: A group of SQL statements executed together as one indivisible unit of work.',
          '**A**tomicity: All statements succeed together or all roll back together.',
          '**C**onsistency: Constraints, balances, and invariants hold before and after every transaction.',
          '**I**solation: Concurrent transactions don’t corrupt each other; **D**urability: Committed changes survive crashes/power loss.',
        ],
      },
      {
        id: 'sql-ch11-transactions-innodb',
        title: '`START TRANSACTION`, `COMMIT`, `ROLLBACK` & MySQL Storage Engines',
        subtitle: 'Hands-on transaction control and switching MySQL tables to InnoDB',
        readTimeMinutes: 8,
        pdfPages: '484–492 (PDF pp. 515–523)',
        storyHook:
          'Now let’s rewind Mrs. Humphries’ ATM trip and watch what happens when we wrap her transfer inside SQL’s three safety keywords: `START TRANSACTION`, `COMMIT`, and `ROLLBACK`. Plus, how to make sure your MySQL table uses a storage engine that actually supports transactions!',
        sections: [
          {
            heading: '`START TRANSACTION`, `COMMIT`, and `ROLLBACK` in Action',
            body: [
              'SQL gives you three simple commands to control transactions: **`START TRANSACTION;`** tells your RDBMS to start tracking every SQL change that follows; **`ROLLBACK;`** erases every change back to the exact state before `START TRANSACTION`; and **`COMMIT;`** permanently saves the whole batch.',
              'Until you issue `COMMIT;`, no permanent changes occur for other users! So when Mrs. Humphries’ ATM loses main power right after subtracting `1000` from checking—before reaching the `INSERT`/`UPDATE` on savings—the ATM’s emergency power triggers `ROLLBACK;`, and Mrs. Humphries wakes up with all `1,000` samoleons safely back in checking!',
            ],
            codeBlocks: [
              {
                title: 'Testing ROLLBACK vs. COMMIT on piggy_bank (p. 487)',
                language: 'sql',
                code: `-- MySQL uses START TRANSACTION; SQLite (Live SQL Lab) uses BEGIN TRANSACTION;
-- Run this in Live SQL Lab to watch ROLLBACK undo an UPDATE on piggy_bank!
BEGIN TRANSACTION;
SELECT * FROM piggy_bank;
UPDATE piggy_bank SET coin = 'Q' WHERE coin = 'P';
SELECT * FROM piggy_bank;  -- Temporary change visible inside transaction
ROLLBACK;
SELECT * FROM piggy_bank;  -- Back to original 'P'!

-- Now commit an update on bank_accounts (checking -> savings transfer):
BEGIN TRANSACTION;
UPDATE bank_accounts SET balance = balance - 100 WHERE owner = 'Greg';
UPDATE bank_accounts SET balance = balance + 100 WHERE owner = 'Nigel';
COMMIT;
SELECT * FROM bank_accounts;`,
                explanation:
                  'Look at how safe transactions make testing risky `UPDATE` or `DELETE` statements: inspect the intermediate `SELECT`, and if anything looks off, run `ROLLBACK;`!',
                runnable: true,
                expectedOutput:
                  'First block restores piggy_bank coin = \'P\' after ROLLBACK; second block transfers 100 from Greg (900) to Nigel (350) permanently.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Transaction Sandbox Trick',
              text: 'About to run a scary `UPDATE` or `DELETE` in production? Wrap it in `START TRANSACTION;` (`BEGIN;` in Postgres/SQLite), run a `SELECT` afterward to verify you only touched the right rows, and then decide `COMMIT;` or `ROLLBACK;`! Just don’t leave transactions hanging open—the transaction log keeps growing until you finish.',
            },
          },
          {
            heading: 'MySQL Storage Engines: Why `InnoDB` Matters',
            body: [
              'Remember running `SHOW CREATE TABLE my_contacts;` back in Chapter 4 and seeing `ENGINE=MyISAM` at the bottom? Surprise: in MySQL, the **storage engine** is the behind-the-scenes layer that stores your table data—and **MyISAM does NOT support transactions**!',
              'In MySQL, you must use **`InnoDB`** (or legacy **`BDB`**) for ACID transactions and foreign key enforcement. (Since MySQL 5.5, `InnoDB` became the default engine—and in modern MySQL 8, use `ENGINE = InnoDB` rather than the older `TYPE = InnoDB` shown in the 2007 book.)',
            ],
            codeBlocks: [
              {
                title: 'Checking and switching MySQL storage engine (p. 486)',
                language: 'sql',
                code: `-- Inspect current storage engine in MySQL:
SHOW CREATE TABLE my_contacts;

-- Head First SQL (MySQL 5.0 syntax):
ALTER TABLE my_contacts TYPE = InnoDB;

-- Modern MySQL 5.5+ / 8.0+ syntax:
ALTER TABLE my_contacts ENGINE = InnoDB;`,
                explanation:
                  'These are MySQL-specific storage-engine commands (`SHOW CREATE TABLE` and `ALTER TABLE ... ENGINE = InnoDB`). Once switched to `InnoDB`, `START TRANSACTION`, `COMMIT`, and `ROLLBACK` work seamlessly.',
                runnable: false,
                expectedOutput:
                  'In MySQL: Table storage engine updated to InnoDB (transaction-safe).',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'MySQL vs. SQLite/Postgres Syntax Reminder',
              text: 'MySQL uses `START TRANSACTION;` (also accepts `BEGIN;`), whereas SQLite in Live SQL Lab uses `BEGIN TRANSACTION;` or `BEGIN;`. And remember: always close a transaction with `COMMIT;` or `ROLLBACK;` so you don’t hold locks or bloat the transaction log.',
            },
          },
          {
            heading: 'Tracing Multi-Transaction Outcomes Step by Step',
            body: [
              'Let’s trace the Sharpen Your Pencil puzzle from page 488 & 492! Starting with 4 coins in `piggy_bank`: `(1, Q, 1950)`, `(2, P, 1972)`, `(3, N, 2005)`, `(4, Q, 1999)`:',
              '1. `START TRANSACTION; UPDATE ... SET coin=\'Q\' WHERE coin=\'P\' AND coin_year < 1970; COMMIT;` -> No penny before 1970, no change.\n2. `START TRANSACTION; UPDATE ... SET coin=\'N\' WHERE coin=\'Q\'; ROLLBACK;` -> Rolled back, no change!\n3. `START TRANSACTION; UPDATE ... SET coin=\'Q\' WHERE coin=\'N\' AND coin_year > 1950; ROLLBACK;` -> Rolled back, no change!\n4. `START TRANSACTION; UPDATE ... SET coin=\'D\' WHERE coin=\'Q\' AND coin_year > 1980; COMMIT;` -> **Row 4 (1999) becomes `\'D\'`!**\n5. `START TRANSACTION; UPDATE ... SET coin=\'P\' WHERE coin=\'N\' AND coin_year > 1970; COMMIT;` -> **Row 3 (2005) becomes `\'P\'`!**',
            ],
            tablePreview: {
              title: 'Final piggy_bank Table After All 5 Transactions (p. 492)',
              columns: ['id', 'coin', 'coin_year'],
              rows: [
                [1, 'Q', 1950],
                [2, 'P', 1972],
                [3, 'P', 2005],
                [4, 'D', 1999],
              ],
              caption:
                'Transactions 2 and 3 rolled back completely; only committed transactions 4 and 5 modified rows 4 and 3.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Do I have to type `START TRANSACTION;` first, or do `COMMIT` and `ROLLBACK` work by themselves?',
            a: 'You MUST start with `START TRANSACTION;` (or `BEGIN;`)! Without it, SQL usually runs in **auto-commit mode**, immediately committing every statement permanently the moment you hit Enter—leaving nothing for `ROLLBACK` to undo.',
          },
          {
            q: 'Why shouldn’t I wrap my entire workday inside one giant `START TRANSACTION;`?',
            a: 'Because your RDBMS records every pending change in its transaction log and holds row locks until you `COMMIT` or `ROLLBACK`. Long-running open transactions bloat logs and block other users!',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil (p. 488 & p. 492): Starting with `(1, Q, 1950)`, `(2, P, 1972)`, `(3, N, 2005)`, `(4, Q, 1999)`, what is the final `coin` value for rows 1, 2, 3, and 4 after: (a) `SET coin=\'N\' WHERE coin=\'Q\'; ROLLBACK;`, (b) `SET coin=\'D\' WHERE coin=\'Q\' AND coin_year > 1980; COMMIT;`, and (c) `SET coin=\'P\' WHERE coin=\'N\' AND coin_year > 1970; COMMIT;`?',
          options: [
            '1: Q, 2: P, 3: P, 4: D',
            '1: N, 2: P, 3: P, 4: D',
            '1: Q, 2: P, 3: N, 4: Q',
            '1: D, 2: P, 3: Q, 4: D',
          ],
          answer: '1: Q, 2: P, 3: P, 4: D',
          explanation:
            'Step (a) rolls back completely, leaving rows 1 and 4 as `Q`. Step (b) commits changing row 4 (1999 > 1980) to `D`. Step (c) commits changing row 3 (2005 > 1970) from `N` to `P`.',
        },
        toolbox: [
          '`START TRANSACTION;` (MySQL) / `BEGIN TRANSACTION;` (SQLite): Begins tracking changes before committing.',
          '`COMMIT;`: Permanently saves all changes made since `START TRANSACTION`.',
          '`ROLLBACK;`: Cancels and undoes every change back to before `START TRANSACTION`.',
          '`InnoDB` (MySQL): Required transaction-safe storage engine (`ALTER TABLE tbl ENGINE = InnoDB;`); `MyISAM` ignores transactions.',
        ],
      },
    ],
  },
  {
    id: 'sql-ch12',
    track: 'sql',
    numberLabel: 'Chapter 12',
    title: 'Security: Protecting Your Assets',
    tagline: 'Hey Dexter, not so fast—you don’t have permission.',
    summary:
      'Welcome to Defensive Databases, Part 2! Stop clown saboteurs like "George" by locking down the root user account, creating individual users with CREATE USER, enforcing the Principle of Least Privilege with GRANT and WITH GRANT OPTION, surgically removing rights via REVOKE / CASCADE / RESTRICT, eliminating shared-account nightmares, and organizing teams using CREATE ROLE, DROP ROLE, and WITH ADMIN OPTION.',
    topics: [
      {
        id: 'sql-ch12-root-users-least-privilege',
        title: 'Protecting `root`, `CREATE USER` & the Principle of Least Privilege',
        subtitle: 'Locking down admin access and giving newcomers zero permissions by default',
        readTimeMinutes: 7,
        pdfPages: '493–499 (PDF pp. 524–530)',
        storyHook:
          'Clown tracking took off in Dataville, so the City Council hired a whole team to log sightings. Bad news: a clown disguised in plain clothes under the codename **"George"** infiltrated the team and vandalized `clown_info` and `activities`—creating duplicate rows (`Snuggles`, `Snugles`, `Snuggels`) and turning `juggler` into `juggeler`, `jugler`, and `jugular`! Time to take away everyone’s `root` keys.',
        sections: [
          {
            heading: 'Step 1: Protect the `root` Account Immediately',
            body: [
              'By default, a fresh database starts with one omnipotent admin user—**`root`**—often with **no password at all**! Anyone reaching your terminal or GUI as `root` can `DROP DATABASE`, `DELETE` rows, or steal sensitive records.',
              'We never restrict what `root` is allowed to do (you need one super-admin who can create users and assign grants), so the very first security step is setting a strong **`root` password**! Notice `@\'localhost\'` specifies connections coming from the same machine where the database runs (for remote clients, you specify a hostname or IP like `root@kumquats.oreilly.com`).',
            ],
            codeBlocks: [
              {
                title: 'Setting the root password (MySQL & Oracle syntax, p. 497)',
                language: 'sql',
                code: `-- Head First SQL (MySQL 5.x syntax):
SET PASSWORD FOR 'root'@'localhost' = PASSWORD('b4dc10wnZ');

-- Modern MySQL 8.0+ syntax:
ALTER USER 'root'@'localhost' IDENTIFIED BY 'b4dc10wnZ';

-- Oracle syntax (for comparison):
-- ALTER USER root IDENTIFIED BY b4dc10wnZ;`,
                explanation:
                  'Admin user-management DDL varies across RDBMSs (MySQL, PostgreSQL, Oracle). Never leave `root` passwordless in development or production!',
                runnable: false,
                expectedOutput:
                  'In MySQL: Query OK — root@localhost password updated.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'SQL Standard Does NOT Specify User Creation!',
              text: 'Every RDBMS implements `CREATE USER` and password commands slightly differently (`SET PASSWORD` in MySQL 5, `ALTER USER` in MySQL 8 / PostgreSQL / Oracle). Always verify exact account syntax in your specific RDBMS docs.',
            },
          },
          {
            heading: 'Step 2: Create Individual Accounts (`CREATE USER`) With Zero Privileges',
            body: [
              'Wait—how does SQL even remember users, passwords, and permissions? **In internal system tables, of course!** (For example, MySQL keeps them in the `mysql` system database.)',
              'When you create a new account like Elsie using **`CREATE USER elsie IDENTIFIED BY \'c13v3rp4s5w0rd\';`**, she can log in, **and do absolutely nothing else**—she can’t even `SELECT` from `clown_info`! That default-deny baseline enforces the **Principle of Least Privilege**: give every user *only* the exact permissions their job requires, and nothing more.',
            ],
            tablePreview: {
              title: 'woodland_cottage Least-Privilege Matrix (p. 499)',
              columns: ['Table / Column', 'Who Needs Access', 'Allowed Operations'],
              rows: [
                ['chores', 'Person in charge only', 'INSERT, UPDATE, DELETE'],
                ['chores (instructions col)', 'Everyone EXCEPT dopey', 'Column-restricted SELECT'],
                ['talking_animals', 'Everyone EXCEPT grumpy', 'SELECT (bashful has ALL / ALTER)'],
              ],
              caption:
                'Permissions can be scoped down to specific databases, tables, operations, and even individual columns!',
            },
            codeBlocks: [
              {
                title: 'Creating a user account (and MySQL 5 combined shortcut, p. 498 & p. 519)',
                language: 'sql',
                code: `-- Create Elsie with a strong password (zero privileges by default):
CREATE USER elsie IDENTIFIED BY 'c13v3rp4s5w0rd';

-- Head First SQL (MySQL 5.x shortcut combining CREATE USER + GRANT):
-- GRANT SELECT ON clown_info TO elsie IDENTIFIED BY 'c13v3rp4s5w0rd';`,
                explanation:
                  'Note that MySQL 8 removed automatic user creation inside `GRANT`—always run `CREATE USER` first and `GRANT` second!',
                runnable: false,
                expectedOutput:
                  'In MySQL / PostgreSQL: Account `elsie` created with login-only baseline.',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Database Users <-> Cloud IAM Least Privilege',
              text: 'Just as `CREATE USER` creates an identity with zero privileges until `GRANT` adds permissions, AWS/GCP/Azure IAM users and Service Accounts start with **explicit/implicit Deny** until you attach least-privilege IAM Policies. Never share `root` credentials in app configs or Airflow/Lambda environment variables!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What does `@\'localhost\'` actually mean in `' + "'root'@'localhost'" + '`?',
            a: '`localhost` means the SQL client is running on the **exact same computer** as the database server. If you connect across the network from another machine, the host portion specifies that remote hostname or IP address instead.',
          },
          {
            q: 'Couldn’t I restrict Elsie to certain tables right inside `CREATE USER`?',
            a: 'Keeping `CREATE USER` (authentication: who you are) separate from `GRANT` (authorization: what you can touch) is way cleaner—because users’ jobs evolve over time without needing to recreate their accounts!',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil (p. 495–496): After George’s sabotage of the Dataville clown-tracking database, new hires must pass background checks before modifying data. What should new employees be allowed vs. blocked from doing?',
          options: [
            'Allowed: SELECT on all 5 clown tables | Blocked: DROP TABLE, INSERT, UPDATE, ALTER, DELETE',
            'Allowed: SELECT and DELETE on clown_info | Blocked: DROP TABLE only',
            'Allowed: ALTER and UPDATE on activities | Blocked: SELECT',
            'Allowed: Login as root with a shared password',
          ],
          answer: 'Allowed: SELECT on all 5 clown tables | Blocked: DROP TABLE, INSERT, UPDATE, ALTER, DELETE',
          explanation:
            'New hires only need read-only `SELECT` access on `clown_info`, `info_activities`, `activities`, `info_location`, and `location` to look up clowns—blocking all destructive/write commands until vetted.',
        },
        toolbox: [
          'Protect `root` first: Give the superuser account a strong password immediately (`ALTER USER` / `SET PASSWORD`).',
          '`CREATE USER name IDENTIFIED BY \'pwd\';`: Creates an account that starts with zero table permissions.',
          'Principle of Least Privilege: Grant only the exact operations, tables, and columns each user needs.',
        ],
      },
      {
        id: 'sql-ch12-grant',
        title: '`GRANT` Variations & `WITH GRANT OPTION`',
        subtitle: 'Mastering table, column, database-wide, multi-user, and delegatable grants',
        readTimeMinutes: 8,
        pdfPages: '500–503, 509, 519 (PDF pp. 531–534, 540, 550)',
        storyHook:
          'Elsie’s account is ready—she can sign in, stare at an empty prompt, and do nothing! Let’s use **`GRANT`** to give Elsie read access across the clown-tracking tables, then jump into the `woodland_cottage` database (`doc`, `happy`, `sleepy`, `dopey`, `sneezy`, `bashful`) to learn every `GRANT` variation in SQL.',
        sections: [
          {
            heading: 'Basic `GRANT` Statements & Multi-Table Permissions',
            body: [
              'To let Elsie query `clown_info` and join it with `activities`, `location`, `info_activities`, and `info_location`, `root` issues a `GRANT SELECT` statement for each table.',
              'Want to grant multiple privileges (`SELECT, INSERT`) or target multiple users (`TO happy, sleepy`) at once? Simply separate privileges or usernames with commas!',
            ],
            codeBlocks: [
              {
                title: 'Granting Elsie read access across the clown-tracking tables (p. 500)',
                language: 'sql',
                code: `GRANT SELECT ON clown_info TO elsie;
GRANT SELECT ON activities TO elsie;
GRANT SELECT ON location TO elsie;
GRANT SELECT ON info_activities TO elsie;
GRANT SELECT ON info_location TO elsie;`,
                explanation:
                  'Each statement grants read-only `SELECT` on one specific table to `elsie`—she still cannot `INSERT`, `UPDATE`, `DELETE`, or `DROP`.',
                runnable: false,
                expectedOutput:
                  'In MySQL / PostgreSQL: Grants SELECT on all 5 clown-tracking tables to elsie.',
              },
            ],
            callout: {
              type: 'anatomy',
              title: 'Anatomy of a GRANT Statement',
              text: '`GRANT <privilege_list> ON <database.table | table> TO <user_list> [WITH GRANT OPTION];` — Privileges include `SELECT`, `INSERT`, `UPDATE`, `DELETE`, `ALTER`, or `ALL`.',
            },
          },
          {
            heading: 'All Six `GRANT` Variations (Columns, `ALL`, Wildcards & `WITH GRANT OPTION`)',
            body: [
              'From the `woodland_cottage` exercises on pages 501–503, here are the six powerhouse variations of `GRANT`:',
              '- **Multiple users**: `GRANT DELETE ON chores TO happy, sleepy;`\n- **`WITH GRANT OPTION`**: Allows the recipient to pass that exact privilege on to *other* users!\n- **Column-level privilege**: `GRANT SELECT (chore_name) ON chores TO dopey;` restricts Dopey to reading only `chore_name` (hiding `instructions`!).\n- **Multiple privileges**: `GRANT SELECT, INSERT ON talking_animals TO sneezy;`\n- **`GRANT ALL`**: Shorthand giving `SELECT`, `UPDATE`, `INSERT`, and `DELETE` (and more, depending on RDBMS) on that object.\n- **Wildcard scope (`db.*` / `*.*`)**: `GRANT SELECT ON woodland_cottage.* TO doc;` grants `SELECT` on every table in `woodland_cottage` at once (`*.*` covers every table in every database!).',
            ],
            tablePreview: {
              title: 'GRANT Variations Cheat Sheet (pp. 501–503)',
              columns: ['Syntax Example', 'Effect'],
              rows: [
                ['GRANT INSERT ON magic_animals TO doc;', 'Single privilege on one table to one user'],
                ['GRANT DELETE ON chores TO happy, sleepy;', 'Same privilege granted to multiple users'],
                ['GRANT SELECT (chore_name) ON chores TO dopey;', 'Column-level access—hides all other columns'],
                ['GRANT SELECT, INSERT ON talking_animals TO sneezy;', 'Multiple comma-separated privileges'],
                ['GRANT ALL ON talking_animals TO bashful;', 'Full data privileges on the table'],
                ['GRANT SELECT ON woodland_cottage.* TO doc;', 'Every table inside woodland_cottage database'],
                ['... WITH GRANT OPTION;', 'Lets recipient grant that same privilege to others'],
              ],
              caption:
                'Warning: Granting INSERT on a single column without other NOT NULL columns (or without SELECT) is rarely useful!',
            },
            codeBlocks: [
              {
                title: 'woodland_cottage GRANT examples (p. 502)',
                language: 'sql',
                code: `GRANT SELECT (chore_name) ON chores TO dopey;
GRANT SELECT, INSERT ON talking_animals TO sneezy;
GRANT ALL ON talking_animals TO bashful;
GRANT DELETE ON talking_animals TO sleepy WITH GRANT OPTION;
GRANT SELECT ON woodland_cottage.* TO doc;`,
                explanation:
                  'In MySQL, `*.*` means all databases and all tables (`GRANT SELECT ON *.* TO elsie;`). Only hand out `WITH GRANT OPTION` to trusted leads!',
                runnable: false,
                expectedOutput:
                  'In MySQL: Updates column, table, and database privilege tables for dopey, sneezy, bashful, sleepy, and doc.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Out for Useless Column-Level Grants & Over-Broad `WITH GRANT OPTION`',
              text: 'Granting `INSERT (location)` on a multi-column table where other columns are `NOT NULL` can’t insert a full row—column grants are mostly useful with `SELECT` (or `UPDATE` alongside `SELECT`). And never attach `WITH GRANT OPTION` lightly: a user could accidentally hand write permissions to half the company!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What happens if I grant `INSERT` on just ONE column of a table?',
            a: 'Usually nothing useful! Unless every other column in that table allows `NULL` or has a `DEFAULT` (or it’s a 1-column table), the user won’t be able to insert a complete row.',
          },
          {
            q: 'Can I use `GRANT` on **views** just like tables?',
            a: 'Yes! You can `GRANT SELECT` (or even `GRANT SELECT (col)` on specific columns!) on a view—making Views + `GRANT` the ultimate combination for hiding sensitive columns.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil (p. 501–502): Which `GRANT` statement gives `sleepy` permission to `DELETE` from `talking_animals` AND allows `sleepy` to give that `DELETE` permission to anyone else?',
          options: [
            'GRANT DELETE ON talking_animals TO sleepy WITH GRANT OPTION;',
            'GRANT ALL ON talking_animals TO sleepy;',
            'GRANT DELETE, GRANT ON talking_animals TO sleepy;',
            'GRANT DELETE ON talking_animals.* TO sleepy CASCADE;',
          ],
          answer: 'GRANT DELETE ON talking_animals TO sleepy WITH GRANT OPTION;',
          explanation:
            'Appending `WITH GRANT OPTION` enables `sleepy` to propagate that specific `DELETE` privilege on `talking_animals` to other users.',
        },
        toolbox: [
          '`GRANT privs ON target TO users;`: Assigns table, column (`SELECT (col)`), or wildcard (`db.*`, `*.*`) permissions.',
          '`GRANT ALL`: Shorthand for full table permissions (`SELECT`, `INSERT`, `UPDATE`, `DELETE`, etc.).',
          '`WITH GRANT OPTION`: Permits the recipient to delegate that same privilege to other users.',
        ],
      },
      {
        id: 'sql-ch12-revoke',
        title: '`REVOKE`, `GRANT OPTION`, `CASCADE` & `RESTRICT`',
        subtitle: 'Taking privileges back cleanly without breaking (or missing) downstream users',
        readTimeMinutes: 7,
        pdfPages: '504–509 (PDF pp. 535–540)',
        storyHook:
          'Uh oh—someone accidentally gave Elsie `ALL` on `clown_info` and `DELETE` on `locations`! Worse: `root` gave `sleepy` `DELETE` on `chores` `WITH GRANT OPTION`, and `sleepy` passed `DELETE` along to `sneezy`. What happens to `sneezy` when `root` revokes `sleepy`’s privilege?',
        sections: [
          {
            heading: 'The `REVOKE` Statement & Stripping `GRANT OPTION` Only',
            body: [
              'The syntax for **`REVOKE`** mirrors `GRANT`—just swap `GRANT` for `REVOKE`, and `TO` for `FROM` (`REVOKE SELECT ON clown_info FROM elsie;`).',
              'Want to keep `happy` and `sleepy` deleting chores, while stopping them from handing that privilege out to more people? Use **`REVOKE GRANT OPTION ON DELETE ON chores FROM happy, sleepy;`**—they keep `DELETE`, and only lose the delegation power!',
            ],
            codeBlocks: [
              {
                title: 'Basic REVOKE and removing only GRANT OPTION (p. 504)',
                language: 'sql',
                code: `-- Remove Elsie's SELECT privilege completely:
REVOKE SELECT ON clown_info FROM elsie;

-- Strip delegation rights while letting happy & sleepy keep DELETE:
REVOKE GRANT OPTION ON DELETE ON chores FROM happy, sleepy;`,
                explanation:
                  'Notice how surgical `REVOKE` can be: remove specific operations (`INSERT, UPDATE, DELETE`) while leaving `SELECT` untouched.',
                runnable: false,
                expectedOutput:
                  'In MySQL / PostgreSQL: Revokes the specified privileges or GRANT OPTION.',
              },
            ],
            callout: {
              type: 'anatomy',
              title: 'Anatomy of REVOKE (Mirror of GRANT)',
              text: '`REVOKE [GRANT OPTION ON] <privilege_list> ON <target> FROM <user_list> [CASCADE | RESTRICT];` — Always verify which privileges remain afterward!',
            },
          },
          {
            heading: 'Revoking With Precision: `CASCADE` vs. `RESTRICT`',
            body: [
              'Trace the delegation chain: `root` -> gives `DELETE` (`WITH GRANT OPTION`) to `sleepy` -> `sleepy` gives `DELETE` to `sneezy`. Now `root` wants to revoke `DELETE` from `sleepy`. SQL offers two keywords to control the ripple effect:',
              '- **`CASCADE`**: Tears down the entire downstream chain—revoking `DELETE` from `sleepy` **AND** automatically revoking it from `sneezy` (and anyone `sneezy` gave it to).\n- **`RESTRICT`**: Acts as a safety brake! If `sleepy` has already delegated that privilege to someone else (`sneezy`), `REVOKE ... RESTRICT;` **aborts with an error** and changes *nothing*, warning `root` that another user would be affected.',
            ],
            tablePreview: {
              title: 'CASCADE vs. RESTRICT Behavior (p. 506)',
              columns: ['Command', 'Effect on sleepy', 'Effect on sneezy', 'Result'],
              rows: [
                ['REVOKE DELETE ON chores FROM sleepy CASCADE;', 'Loses DELETE', 'Loses DELETE too!', 'Succeeds across full chain'],
                ['REVOKE DELETE ON chores FROM sleepy RESTRICT;', 'Keeps DELETE', 'Keeps DELETE', 'Fails with error (safety stop!)'],
              ],
              caption:
                'In most SQL systems CASCADE is the default behavior if neither keyword is specified (check your RDBMS!).',
            },
            codeBlocks: [
              {
                title: 'CASCADE vs. RESTRICT & Fixing Elsie’s Over-Privileged Account (p. 506 & p. 508)',
                language: 'sql',
                code: `-- Chain revocation (removes from sleepy AND sneezy):
REVOKE DELETE ON chores FROM sleepy CASCADE;

-- Safe revocation (throws error if sleepy passed privilege to sneezy):
REVOKE DELETE ON chores FROM sleepy RESTRICT;

-- Returning Elsie to safe SELECT-only status (p. 508):
REVOKE INSERT, UPDATE, DELETE ON locations FROM elsie;
REVOKE INSERT, UPDATE, DELETE ON clown_info FROM elsie;
REVOKE INSERT ON activities FROM elsie;
REVOKE DELETE ON info_location FROM elsie CASCADE;`,
                explanation:
                  'Another clean pattern when someone’s privileges are hopelessly tangled: `REVOKE ALL` (or `REVOKE ALL PRIVILEGES, GRANT OPTION`) and then re-`GRANT SELECT` from scratch!',
                runnable: false,
                expectedOutput:
                  'In PostgreSQL / Standard SQL (MySQL checks privilege existence per grant): Elsie is restored to SELECT-only.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Two Tricky `REVOKE` Edge Cases',
              text: '1) Trying to `REVOKE` a privilege a user never held throws an error. 2) What if BOTH `root` and `sleepy` independently granted `sneezy` the same privilege, and `root` revokes `sleepy CASCADE`? Some RDBMSs track grant provenance and keep `sneezy`’s direct grant from `root`; others don’t! Check your database manual.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Is `CASCADE` the default if I leave off both `CASCADE` and `RESTRICT`?',
            a: 'In general SQL, `CASCADE` is typically the default (though MySQL’s privilege system handles non-cascading `REVOKE` differently across versions—always verify in your RDBMS!).',
          },
          {
            q: 'What happens if I try to `REVOKE INSERT` from a user who never had `INSERT`?',
            a: 'Your RDBMS returns an error letting you know no such `GRANT` existed for that user in the first place.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil (p. 507–508): Someone accidentally ran `GRANT DELETE, SELECT ON info_location TO elsie WITH GRANT OPTION;`. Which statement safely strips `DELETE` (plus any downstream delegations) while leaving Elsie able to `SELECT`?',
          options: [
            'REVOKE DELETE ON info_location FROM elsie CASCADE;',
            'REVOKE ALL ON info_location FROM elsie;',
            'DROP USER elsie;',
            'REVOKE SELECT ON info_location FROM elsie RESTRICT;',
          ],
          answer: 'REVOKE DELETE ON info_location FROM elsie CASCADE;',
          explanation:
            'Targeting `DELETE` with `CASCADE` removes `DELETE` from Elsie (and anyone she delegated it to) while keeping her `SELECT` access intact.',
        },
        toolbox: [
          '`REVOKE privs ON target FROM users;`: Removes specified privileges (mirror image of `GRANT`).',
          '`REVOKE GRANT OPTION ON priv ON target FROM users;`: Removes delegation ability while keeping the base privilege.',
          '`CASCADE`: Revokes down the entire delegation chain; `RESTRICT`: Aborts with an error if downstream users would be affected.',
        ],
      },
      {
        id: 'sql-ch12-roles',
        title: 'Shared Account Risks, `CREATE ROLE`, `DROP ROLE` & `WITH ADMIN OPTION`',
        subtitle: 'Why sharing logins fails, managing privilege groups with Roles, and securing Greg’s List',
        readTimeMinutes: 8,
        pdfPages: '510–519 (PDF pp. 541–550)',
        storyHook:
          'When your company grows to 10 data-entry clerks, 3 power admins, and several web apps, typing 15 names into every `GRANT` gets exhausting. "Wait," asks a reader, "why not just create ONE shared login for all 10 data-entry people and pass the password around?" Meet Randy, Simon, and Paula—three walking disasters proving why shared accounts are a nightmare!',
        sections: [
          {
            heading: 'Why Sharing a Single Account Is Bad News',
            body: [
              'Look at what happens the moment you let a group share one username and password:',
              '1. **Lowest-common-denominator risk (Randy)**: Randy needs full admin access to do his job, so everyone sharing that login inherits destructive power they shouldn’t have.\n2. **Lockouts (Simon)**: Simon changes the shared password and forgets to email the team—nobody can get into the database!\n3. **Zero accountability (Paula)**: Paula keeps corrupting rows with broken `UPDATE`s, and the audit logs all blame the same shared login—so nobody knows who needs coaching!',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Share Credentials Across Humans or Services',
              text: 'Every human user and every application service must have its **own individual login** for auditing, password rotation, and instant offboarding when someone leaves.',
            },
          },
          {
            heading: 'Grouping Permissions Cleanly With Roles (`CREATE ROLE`, `GRANT`, `DROP ROLE`)',
            body: [
              'How do you keep individual accounts *without* repeating `GRANT` 100 times? **Roles!** A **role** is a named bundle of privileges. You `CREATE ROLE data_entry;`, grant table permissions to `data_entry`, and then simply assign `GRANT data_entry TO doc;`!',
              'When your schema adds a new table tomorrow, you update the `data_entry` role ONCE and every clerk immediately inherits it. When a role is no longer needed, remove it with **`DROP ROLE data_entry;`** (be careful—dropping a role immediately removes those privileges from every user holding it!).',
            ],
            tablePreview: {
              title: 'talking_animals Table Controlled by data_entry Role (p. 512)',
              columns: ['animal_id', 'animal_type', 'sings', 'dances'],
              rows: [
                [1, 'blue bird', 'Y', 'Y'],
                [2, 'badger', 'Y', 'Y'],
                [3, 'deer', 'N', 'N'],
                [4, 'squirrel', 'Y', 'Y'],
              ],
              caption:
                'Granting SELECT and INSERT on talking_animals to data_entry lets you onboard doc (and 10 peers) with one line each.',
            },
            codeBlocks: [
              {
                title: 'Creating, granting, delegating (WITH ADMIN OPTION), revoking, and dropping roles (pp. 511–514)',
                language: 'sql',
                code: `-- 1) Create a role and bundle privileges into it:
CREATE ROLE data_entry;
GRANT SELECT, INSERT ON talking_animals TO data_entry;

-- 2) Assign the role to an individual user (with delegation rights!):
GRANT data_entry TO doc WITH ADMIN OPTION;

-- 3) Now doc can grant the role to happy:
GRANT data_entry TO happy;

-- 4) Revoke role cleanly (CASCADE strips happy too; RESTRICT blocks if delegated):
REVOKE data_entry FROM doc CASCADE;
-- REVOKE data_entry FROM doc RESTRICT;

-- 5) Drop the role when retired:
DROP ROLE data_entry;`,
                explanation:
                  '*Head First SQL* notes that MySQL 5.x did not have roles yet (`CREATE ROLE` arrived in **MySQL 8.0**!), while PostgreSQL, Oracle, and SQL Server supported roles natively. Notice roles use **`WITH ADMIN OPTION`** (instead of `WITH GRANT OPTION`) for delegating role membership!',
                runnable: false,
                expectedOutput:
                  'In MySQL 8.0+ / PostgreSQL: Creates role data_entry, grants privileges, delegates via WITH ADMIN OPTION, cascades revoke, and drops role.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Denied Permissions Override Granted Permissions!',
              text: 'Yes, a user can hold **multiple roles** at once! Just watch out for conflicts: in SQL and Cloud IAM alike, an explicit **DENY** always takes precedence over a `GRANT` / Allow.',
            },
          },
          {
            heading: 'Be Greg Finale: Securing Frank, Jim, and Joe on `gregs_list`',
            body: [
              'Time to graduate from `gregs_list` security boot camp! Greg locks down `root`, creates separate accounts for **Frank** (matches jobs, deletes filled `job_listings`, reads `my_contacts`), **Jim** (inserts & reads across `gregs_list.*`, NO `DELETE`—we know Jim!), and **Joe** (web guy doing `SELECT`-only on original matchmaking tables, NO job/salary tables).',
            ],
            codeBlocks: [
              {
                title: 'Be Greg Solution: Complete Least-Privilege Setup for gregs_list (p. 518)',
                language: 'sql',
                code: `-- 1) Protect root:
SET PASSWORD FOR 'root'@'localhost' = PASSWORD('gr3GRulz');

-- 2) Create individual user accounts:
CREATE USER frank IDENTIFIED BY 'jobM4tcH';
CREATE USER jim   IDENTIFIED BY 'N0mOr3Xs';
CREATE USER joe   IDENTIFIED BY 's3LeCTd00d';

-- 3) Least-privilege GRANTs per employee:
GRANT DELETE ON job_listings TO frank;
GRANT SELECT ON my_contacts TO frank;

GRANT SELECT, INSERT ON gregs_list.* TO jim;

-- Joe: SELECT only on original matchmaking tables (no job_current/desired/listings!)
GRANT SELECT ON my_contacts TO joe;
GRANT SELECT ON profession TO joe;
GRANT SELECT ON zip_code TO joe;
GRANT SELECT ON status TO joe;
GRANT SELECT ON contact_interest TO joe;
GRANT SELECT ON interests TO joe;
GRANT SELECT ON contact_seeking TO joe;
GRANT SELECT ON seeking TO joe;`,
                explanation:
                  'Notice how Greg isolates salary/job tables from Joe, blocks `DELETE` from Jim, and scopes Frank strictly to `job_listings` deletions and `my_contacts` lookups! (In the book’s handwritten note on p. 518, Joe’s tables are listed comma-separated after `ON`—separate `GRANT` statements shown above work directly in MySQL.)',
                runnable: false,
                expectedOutput:
                  'In MySQL: Secures root and configures least-privilege permissions for frank, jim, and joe.',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Role-Based Access Control (RBAC) Everywhere',
              text: 'SQL `CREATE ROLE` is the exact foundation of **RBAC** in **Snowflake** (`ACCOUNTADMIN`, `SYSADMIN`, `DATA_ENGINEER`, `ANALYST_READONLY`), **PostgreSQL**, and **AWS IAM Roles**. Bundle permissions into roles, assign roles to individual users or compute services, and audit every change!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'If a role is assigned to 10 users and I run `DROP ROLE data_entry;`, do those users immediately lose its permissions?',
            a: 'Yes! Dropping a role acts just like revoking all its bundled privileges from every user who held it—so double-check who relies on a role before dropping it.',
          },
          {
            q: 'What’s the difference between `WITH GRANT OPTION` and `WITH ADMIN OPTION`?',
            a: '`WITH GRANT OPTION` delegates a **table/column privilege** (`GRANT SELECT ... WITH GRANT OPTION`). `WITH ADMIN OPTION` delegates a **role** (`GRANT data_entry TO doc WITH ADMIN OPTION`). Both support `REVOKE ... CASCADE` and `RESTRICT`!',
          },
        ],
        exercise: {
          prompt:
            'Be Greg Challenge (p. 516–518): Jim says, "I’m learning `DELETE`, so Greg tells me not to use it. Of course, what he doesn’t know..." Which `GRANT` protects `gregs_list` while letting Jim read and add contacts?',
          options: [
            'GRANT SELECT, INSERT ON gregs_list.* TO jim;',
            'GRANT ALL ON gregs_list.* TO jim;',
            'GRANT SELECT, INSERT, DELETE ON gregs_list.* TO jim;',
            'GRANT DELETE ON my_contacts TO jim WITH GRANT OPTION;',
          ],
          answer: 'GRANT SELECT, INSERT ON gregs_list.* TO jim;',
          explanation:
            'Granting only `SELECT` and `INSERT` on `gregs_list.*` lets Jim add and read records while cleanly blocking `DELETE`, `UPDATE`, and `DROP`.',
        },
        toolbox: [
          'Never use shared logins: Every person gets a unique username (`CREATE USER`) for accountability and easy revocation.',
          '`CREATE ROLE` / `DROP ROLE`: Bundle privileges into reusable roles and assign them to users (`GRANT role TO user`).',
          '`WITH ADMIN OPTION`: Allows a role holder to grant that role to other users (paired with `CASCADE` / `RESTRICT` on `REVOKE`).',
          'Database-wide shorthand: `ON database_name.*` grants across every table in that database.',
        ],
      },
    ],
  },
  {
    id: 'sql-appendices',
    track: 'sql',
    numberLabel: 'Appendices',
    title: 'Top Ten Leftovers, MySQL Setup & Tools Roundup',
    tagline: 'Even after all that, there’s a bit more—plus your complete SQL toolbox in one place.',
    summary:
      'Finish strong with Appendix I’s Top 10 SQL Leftovers (RDBMS GUIs, reserved words & operators, ALL/ANY/SOME, integer & date/time types, temporary tables, CAST, CURRENT_USER/NOW, numeric functions, B-tree indexing, and 2-minute PHP/MySQL), Appendix II’s MySQL installation walkthrough, and Appendix III’s complete SQL Tools Roundup.',
    topics: [
      {
        id: 'sql-app-guis-reserved-all-any',
        title: '#1–#3 Leftovers: RDBMS GUIs, Reserved Words & `ALL`/`ANY`/`SOME`',
        subtitle: 'Visual database tools, naming traps to dodge, and multi-value subquery quantifiers',
        readTimeMinutes: 7,
        pdfPages: '525–531 (PDF pp. 556–562)',
        storyHook:
          'Before you put the book down, there are ten super-handy SQL leftovers you’ll bump into on real projects! Let’s kick off with the first three: visual GUIs so you aren’t stuck in a tiny black terminal forever, reserved words that blow up `CREATE TABLE`, and three magical subquery keywords—`ALL`, `ANY`, and `SOME`.',
        sections: [
          {
            heading: '#1 GUI Tools for Your RDBMS',
            body: [
              'Typing SQL into a console proves you actually know the language—but day to day, a **Graphical User Interface (GUI)** makes browsing schemas, inspecting tables, and testing queries way faster.',
              '*Head First SQL* highlights **MySQL Administrator** and **MySQL Query Browser** (evolved today into **MySQL Workbench**), **CocoaMySQL** (Mac; modern successor **Sequel Ace**), **phpMyAdmin** (browser-based for web hosts), **Navicat**, and **SQLyog**—plus modern cross-database favorites like **DBeaver** and **DataGrip**.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'GUI + CLI Combo',
              text: 'Use a GUI to explore schemas, run multi-tab analytics queries, and export CSVs—but keep your raw SQL console skills sharp for SSH sessions, CI/CD migrations, and Docker containers where no GUI exists!',
            },
          },
          {
            heading: '#2 Reserved Words and Special Characters',
            body: [
              'Never name a database, table, or column after an SQL **reserved keyword** like `SELECT`, `ORDER`, `TABLE`, `GROUP`, `DATE`, `USER`, or `CHECK`! If you want an order table, name it `customer_orders` with underscores (`_`).',
              'Also keep special characters out of identifiers (letters and underscores only!): remember `*` (all columns / multiply), `()` (grouping / subqueries / functions), `;` (statement terminator), `.` (`table.column` / decimals), `_` & `%` (wildcards ONLY with `LIKE`), `!` (`NOT`), `\'...\'` (strings—prefer single quotes over double quotes), `\\` (escape apostrophes), and comparison operators (`=`, `<>`, `!=`, `<`, `>`, `<=`, `>=`).',
            ],
            tablePreview: {
              title: 'Essential SQL Special Characters & Operators (p. 528)',
              columns: ['Symbol', 'Primary Meaning in SQL'],
              rows: [
                ['*', 'All columns in SELECT *, or multiplication between numbers'],
                ['( )', 'Groups math operations, holds function arguments & subqueries'],
                [';', 'Terminates a SQL statement'],
                ['_ and %', 'Single-char and multi-char wildcards (only inside LIKE!)'],
                ["' ' and \\", 'Single quotes wrap strings; backslash escapes quotes inside strings'],
                ['<>  !=', 'Not equal to (both mean not equal)'],
              ],
              caption:
                'Full reserved words reference on p. 529 spans ABSOLUTE through WRITE.',
            },
            callout: {
              type: 'watch-out',
              title: 'Why Naming a Column `order` or `user` Bites Later',
              text: 'Even if one RDBMS lets you force a reserved word using backticks (`` `order` ``) or double quotes (`"user"`), every downstream SQL query, ORM, and coworker will trip over it. Stick to descriptive snake_case names like `order_date` and `account_user`!',
            },
          },
          {
            heading: '#3 Subquery Quantifiers: `ALL`, `ANY`, and `SOME`',
            body: [
              'In Chapter 9, `IN` tested exact equality against a set of subquery values. What if you want `>` or `<` against an entire set? Enter **`ALL`**, **`ANY`**, and **`SOME`**!',
              'Consider `restaurant_ratings`: `Pizza House (3)`, `The Shack (7)`, `Arthur\'s (9)`, `Ribs \'n\' More (5)`. The inner query `WHERE rating > 3 AND rating < 9` returns the set `(5, 7)`:',
              '- **`> ALL (5, 7)`**: Larger than the **biggest** value in the set (`> 7`) -> returns `Arthur\'s (9)`.\n- **`< ALL (5, 7)`**: Smaller than the **smallest** value (`< 3` -> `< 5`) -> returns `Pizza House (3)`.\n- **`>= ALL (5, 7)`**: Larger than or equal to the biggest (`>= 7`) -> `The Shack (7)` and `Arthur\'s (9)`.\n- **`> ANY (5, 7)`** (or **`> SOME (5, 7)`**, an identical alias): Larger than the **smallest** value (`> 5`) -> `The Shack (7)` and `Arthur\'s (9)`!',
            ],
            tablePreview: {
              title: 'restaurant_ratings Data & Quantifier Cheat Sheet (pp. 530–531)',
              columns: ['name', 'rating', 'Quantifier', 'Meaning Against Set (5, 7)'],
              rows: [
                ['Pizza House', 3, '> ALL', 'Greater than max(set): > 7 -> Arthur\'s'],
                ['The Shack', 7, '< ALL', 'Less than min(set): < 5 -> Pizza House'],
                ["Arthur's", 9, '> ANY / > SOME', 'Greater than min(set): > 5 -> The Shack, Arthur\'s'],
                ["Ribs 'n' More", 5, '< ANY / < SOME', 'Less than max(set): < 7 -> Pizza House, Ribs \'n\' More'],
              ],
              caption:
                'Think of ALL as "must beat EVERY member" and ANY/SOME as "must beat AT LEAST ONE member".',
            },
            codeBlocks: [
              {
                title: 'ALL, ANY, and SOME with restaurant_ratings (pp. 530–531)',
                language: 'sql',
                code: `-- Standard SQL / MySQL / PostgreSQL syntax:
SELECT name, rating
FROM restaurant_ratings
WHERE rating > ALL (
  SELECT rating FROM restaurant_ratings
  WHERE rating > 3 AND rating < 9
);

SELECT name, rating
FROM restaurant_ratings
WHERE rating > ANY (
  SELECT rating FROM restaurant_ratings
  WHERE rating > 3 AND rating < 9
);`,
                explanation:
                  'Note: MySQL and PostgreSQL support `ALL`, `ANY`, and `SOME` directly. In SQLite (Live SQL Lab), see the runnable `MAX()` / `MIN()` equivalent right below!',
                runnable: false,
                expectedOutput:
                  'First returns Arthur\'s (9); second returns The Shack (7) and Arthur\'s (9).',
              },
              {
                title: 'Live SQL Lab Sandbox: SQLite MAX() / MIN() equivalent of ALL and ANY',
                language: 'sql',
                code: `WITH restaurant_ratings(name, rating) AS (
  VALUES ('The Shack', 7), ('Arthur''s', 9), ('Bistro', 5), ('Diner', 3)
)
SELECT name, rating, '> ALL(3..9)' AS rule
FROM restaurant_ratings
WHERE rating > (SELECT MAX(rating) FROM restaurant_ratings WHERE rating > 3 AND rating < 9)
UNION ALL
SELECT name, rating, '> ANY(3..9)' AS rule
FROM restaurant_ratings
WHERE rating > (SELECT MIN(rating) FROM restaurant_ratings WHERE rating > 3 AND rating < 9);`,
                explanation:
                  'Runs directly in Live SQL Lab! Uses `MAX()` for `> ALL` and `MIN()` for `> ANY` over an inline `restaurant_ratings` CTE.',
                runnable: true,
                expectedOutput:
                  'Arthur\'s (9) satisfies > ALL; The Shack (7) and Arthur\'s (9) satisfy > ANY.',
              },
            ],
            callout: {
              type: 'anatomy',
              title: 'ALL vs. ANY Quick Memory Trick',
              text: '`> ALL` = larger than the **largest** in the set; `< ALL` = smaller than the **smallest** in the set. `> ANY` = larger than the **smallest** in the set; `< ANY` = smaller than the **largest** in the set.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Is there any difference between `ANY` and `SOME`?',
            a: 'None! In standard SQL and MySQL, `SOME` is an exact synonym for `ANY`—pick whichever reads better in your English mental model.',
          },
          {
            q: 'Why can’t I just use `MAX()` or `MIN()` instead of `ALL` and `ANY`?',
            a: 'You often can (and in SQLite you *have* to)! `> ALL (SELECT x ...)` is equivalent to `> (SELECT MAX(x) ...)` when the set is non-empty and free of `NULL`s.',
          },
        ],
        exercise: {
          prompt:
            'Using `restaurant_ratings` (`Pizza House: 3`, `Ribs \'n\' More: 5`, `The Shack: 7`, `Arthur\'s: 9`), which restaurants does `SELECT name FROM restaurant_ratings WHERE rating >= ALL (SELECT rating FROM restaurant_ratings WHERE rating > 3 AND rating < 9);` return?',
          options: [
            "The Shack and Arthur's",
            "Arthur's only",
            "Ribs 'n' More, The Shack, and Arthur's",
            'Pizza House only',
          ],
          answer: "The Shack and Arthur's",
          explanation:
            'The inner query returns `(5, 7)`. Values `>= ALL (5, 7)` must be `>= 7`, matching `The Shack` (7) and `Arthur\'s` (9).',
        },
        toolbox: [
          'Use GUIs (MySQL Workbench, phpMyAdmin, DBeaver) alongside CLI SQL for speed and visibility.',
          'Avoid reserved words (`SELECT`, `ORDER`, `DATE`, `USER`) and special characters in table/column names.',
          '`> ALL` beats the max of a set; `> ANY` / `> SOME` beats at least the min of a set.',
        ],
      },
      {
        id: 'sql-app-types-temp-cast',
        title: '#4–#6 Leftovers: More Data Types, Temporary Tables & `CAST()`',
        subtitle: 'Fine-tuning integers & dates, session-only tables, and on-the-fly type conversion',
        readTimeMinutes: 7,
        pdfPages: '532–535 (PDF pp. 563–566)',
        storyHook:
          'Leftovers #4 through #6 sharpen your precision tools: picking the exact integer size and date formatter for your data, spinning up disposable **temporary tables** that vanish automatically when you sign out, and converting messy string dates or integers on the fly with **`CAST()`**.',
        sections: [
          {
            heading: '#4 More on Data Types (`BOOLEAN`, Integer Ranges & `DATE_FORMAT`)',
            body: [
              '**`BOOLEAN`**: Great for true/false flags—behind the scenes your RDBMS stores `1` for true and `0` for false (and accepts `1`/`true` or `0`/`false`, or `NULL`).',
              '**Signed vs. Unsigned Integers**: By default, signed integers store negative through positive numbers (`INT(SIGNED)`: `-2,147,483,648` to `2,147,483,647`), while unsigned integers double the positive ceiling (`0` to `4,294,967,295`). MySQL also offers **`TINYINT`**, **`SMALLINT`**, **`MEDIUMINT`**, and **`BIGINT`** so tiny flags don’t waste 8 bytes.',
              '**Date & Time Formatting**: MySQL stores `DATE` (`YYYY-MM-DD`), `DATETIME` (`YYYY-MM-DD HH:MM:SS`), `TIMESTAMP` (`YYYYMMDDHHMMSS` / ISO), and `TIME` (`HH:MM:SS`)—and **`DATE_FORMAT(a_date, \'%M %Y\')`** turns `2007-08-25 22:10:00` into `August 2007`!',
            ],
            tablePreview: {
              title: 'MySQL Integer Data Type Ranges (p. 532)',
              columns: ['Type', 'Signed Range', 'Unsigned Range'],
              rows: [
                ['TINYINT', '-128 to 127', '0 to 255'],
                ['SMALLINT', '-32,768 to 32,767', '0 to 65,535'],
                ['MEDIUMINT', '-8,388,608 to 8,388,607', '0 to 16,777,215'],
                ['INT', '-2,147,483,648 to 2,147,483,647', '0 to 4,294,967,295'],
                ['BIGINT', '-9.22 × 10^18 to +9.22 × 10^18', '0 to 1.84 × 10^19'],
              ],
              caption:
                'Choose the smallest integer range that safely covers your maximum expected value—especially on multi-million-row tables!',
            },
            callout: {
              type: 'anatomy',
              title: 'MySQL Date Formatting Codes',
              text: '`SELECT DATE_FORMAT(a_date, \'%M %Y\') FROM some_dates;` — `%M` prints the full month name (`August`), `%Y` prints the 4-digit year (`2007`). Format strings must always be single-quoted.',
            },
          },
          {
            heading: '#5 Temporary Tables (`CREATE TEMPORARY TABLE`)',
            body: [
              'Normal tables persist on disk forever until you `DROP` them. A **temporary table** lives *only* until you explicitly `DROP` it or **your user session ends** (when you close your terminal/GUI or disconnect your script).',
              'They’re awesome for staging intermediate math results, capturing a point-in-time snapshot, or reorganizing denormalized tables during cleanup without leaving clutter behind!',
            ],
            codeBlocks: [
              {
                title: 'Creating a temporary table manually and from a SELECT shortcut (p. 534)',
                language: 'sql',
                code: `-- Explicit column definition:
CREATE TEMPORARY TABLE my_temp_table (
  some_id INT,
  some_data VARCHAR(50)
);

-- Shortcut: Create a session-only table straight from any SELECT query!
CREATE TEMPORARY TABLE ca_contacts_temp AS
SELECT contact_id, first_name, last_name, location
FROM my_contacts
WHERE location LIKE '%CA';

SELECT * FROM ca_contacts_temp;`,
                explanation:
                  'Try the `ca_contacts_temp` shortcut in Live SQL Lab! Both MySQL and SQLite support `CREATE TEMPORARY TABLE ... AS SELECT ...`.',
                runnable: true,
                expectedOutput:
                  'Creates session-scoped ca_contacts_temp containing all California contacts.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch It! Temporary Table Syntax Varies Across RDBMSs',
              text: 'MySQL, PostgreSQL, and SQLite use `CREATE TEMPORARY TABLE ...`, whereas SQL Server uses `#temp_table` naming conventions. Check your RDBMS manual before porting temp-table scripts across engines.',
            },
          },
          {
            heading: '#6 Converting Types on the Fly With `CAST()`',
            body: [
              'Sometimes a column holds text like `\'2005-01-01\'` when you need a `DATE`, or an integer `2` when you need a `DECIMAL`. SQL’s **`CAST(expression AS TYPE)`** function converts values into `CHAR()`, `DATE`, `DATETIME`, `DECIMAL`, `SIGNED [INTEGER]`, `TIME`, or `UNSIGNED [INTEGER]` inside `SELECT` lists or `INSERT` values.',
            ],
            codeBlocks: [
              {
                title: 'Type conversion with CAST() (p. 535 + SQLite Live Lab demo)',
                language: 'sql',
                code: `-- MySQL / Standard SQL CAST examples (p. 535):
-- SELECT CAST('2005-01-01' AS DATE);
-- SELECT CAST(2 AS DECIMAL);

-- Runnable in Live SQL Lab (SQLite supports CAST to INTEGER, REAL, TEXT):
SELECT CAST('42' AS INTEGER) + 8 AS converted_int,
       CAST(2 AS REAL) / 5 AS converted_real,
       CAST(105000 AS TEXT) AS salary_str;`,
                explanation:
                  'Note from p. 535: in MySQL 5.x, `CAST()` wouldn’t let you cast `DECIMAL` directly to `INTEGER`, or `CHAR`/`DATE` directly to `DECIMAL`/`INTEGER`—use `SIGNED`/`UNSIGNED` for integer targets in MySQL.',
                runnable: true,
                expectedOutput:
                  'converted_int: 50 | converted_real: 0.4 | salary_str: "105000".',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Cleaning Messy Raw Ingestion With `CAST` / `SAFE_CAST`',
              text: 'In ELT pipelines, raw JSON/CSV staging tables arrive as `TEXT`/`STRING` columns. SQL transformation layers rely heavily on `CAST(price AS DECIMAL(10,2))`—or BigQuery’s `SAFE_CAST()` / Snowflake’s `TRY_CAST()` so one bad row returns `NULL` instead of crashing the whole nightly batch!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Wait—when does a `TEMPORARY TABLE` actually disappear?',
            a: 'The instant you run `DROP TEMPORARY TABLE` (or `DROP TABLE`) OR the moment your client database connection/session ends.',
          },
          {
            q: 'Can I use `CAST()` inside an `INSERT` statement, not just `SELECT`?',
            a: 'Yes! You can call `CAST(...)` inside `INSERT INTO ... VALUES (...)` as well as inside `SELECT` column lists and `WHERE` comparisons.',
          },
        ],
        exercise: {
          prompt:
            'When you run `CREATE TEMPORARY TABLE temp_high_salaries AS SELECT title, salary FROM job_listings WHERE salary > 100000;`, what happens after you close your database terminal session and log back in?',
          options: [
            'temp_high_salaries automatically disappears when the session ends; job_listings stays intact',
            'Both temp_high_salaries and job_listings are deleted',
            'temp_high_salaries stays permanently on disk until dropped',
            'Only the rows inside temp_high_salaries are emptied, leaving an empty table',
          ],
          answer: 'temp_high_salaries automatically disappears when the session ends; job_listings stays intact',
          explanation:
            'Temporary tables are strictly bound to the current connection/session and vanish automatically on disconnect, without touching `job_listings`.',
        },
        toolbox: [
          'Fine-tuned types: `BOOLEAN` (1/0), `TINYINT`/`SMALLINT`/`MEDIUMINT`/`INT`/`BIGINT` (signed & unsigned), `DATE`/`DATETIME`/`TIMESTAMP`/`TIME`.',
          '`DATE_FORMAT(col, \'%M %Y\')`: Formats MySQL dates into readable strings.',
          '`CREATE TEMPORARY TABLE`: Session-scoped scratch tables that auto-drop on disconnect.',
          '`CAST(expr AS TYPE)`: Converts data types cleanly inside `SELECT` and `INSERT`.',
        ],
      },
      {
        id: 'sql-app-current-math-index-php',
        title: '#7–#10 Leftovers: Current Info, Numeric Functions, Indexing & PHP/MySQL',
        subtitle: 'Session diagnostics, SQL math functions, B-tree indexes, and connecting SQL to web code',
        readTimeMinutes: 8,
        pdfPages: '536–542 (PDF pp. 567–573)',
        storyHook:
          'Time for the final four leftovers! Find out *who* you’re logged in as and *what time* your server thinks it is, grab a Swiss Army knife of numeric math functions, speed up 4-million-row queries with **indexes**, and peek at how a web language like PHP (or Python!) talks to MySQL from 10,000 feet.',
        sections: [
          {
            heading: '#7 Who Are You? What Time Is It? (`CURRENT_USER`, `CURRENT_DATE`, `CURRENT_TIME`, `NOW`)',
            body: [
              'Juggling multiple database accounts with different privileges? Run **`SELECT CURRENT_USER;`** in MySQL and it responds with your exact account and host (like `root@localhost`).',
              'Need the server’s clock right inside a query or `INSERT` timestamp? Use **`SELECT CURRENT_DATE;`** (`2007-07-26`), **`SELECT CURRENT_TIME;`** (`11:26:48`), or **`SELECT NOW();`** (returns both combined date and time!).',
            ],
            codeBlocks: [
              {
                title: 'Session & clock functions (p. 536 + SQLite runnable check)',
                language: 'sql',
                code: `-- MySQL current account & timestamp commands:
-- SELECT CURRENT_USER;
-- SELECT NOW();

-- Standard SQL / Live SQL Lab (SQLite) date & time commands:
SELECT CURRENT_DATE AS today,
       CURRENT_TIME AS utc_time,
       CURRENT_TIMESTAMP AS full_timestamp;`,
                explanation:
                  'Run this in Live SQL Lab! `CURRENT_DATE`, `CURRENT_TIME`, and `CURRENT_TIMESTAMP` are ANSI SQL standard functions supported across MySQL, PostgreSQL, and SQLite (`CURRENT_USER` and `NOW()` are MySQL/Postgres conveniences).',
                runnable: true,
                expectedOutput:
                  'Returns today’s date, current UTC time, and combined timestamp.',
              },
            ],
          },
          {
            heading: '#8 Useful Numeric Functions (`ABS`, `ROUND`, `CEIL`, `FLOOR`, `MOD`, `SQRT` & More)',
            body: [
              'Why pull thousands of numbers into application code just to round prices or compute remainders? SQL ships with rich built-in numeric functions right inside `SELECT`!',
            ],
            tablePreview: {
              title: 'Head First SQL Numeric Functions Reference (pp. 537–538)',
              columns: ['Function & Example', 'Output', 'What It Does'],
              rows: [
                ['ABS(-23)', 23, 'Absolute value'],
                ['CEIL(1.32) / FLOOR(1.32)', '2 / 1', 'Smallest int >= x / Largest int <= x'],
                ['FORMAT(3452100.50, 2)', '3,452,100.50', 'Formats number with commas & decimal places'],
                ['MOD(249, 10)', 9, 'Remainder of x divided by y'],
                ['POW(3, 2) / SQRT(100)', '9 / 10', 'Power (3²) and square root'],
                ['ROUND(1.465, 1) / ROUND(28.367, -1)', '1.5 / 30', 'Rounds to y decimal places (negative rounds left of decimal!)'],
                ['SIGN(-23)', -1, 'Returns 1 (positive), 0, or -1 (negative)'],
                ['TRUNCATE(8.923, 1)', 8.9, 'Chops off decimals without rounding'],
                ['PI() / RAND() / LN(2) / LOG(2, 65536)', '3.141593 / random / 0.693 / 16', 'Constants, random floats [0,1), and logarithms'],
              ],
              caption:
                'Trigonometry functions ACOS, ASIN, ATAN, COS, COT, EXP, RADIANS, SIN, and TAN are also available.',
            },
            codeBlocks: [
              {
                title: 'Testing numeric functions in Live SQL Lab',
                language: 'sql',
                code: `SELECT ABS(-23) AS abs_val,
       ROUND(1.465, 1) AS rounded_1,
       ROUND(28.367, 0) AS rounded_int,
       249 % 10 AS mod_remainder,
       ROUND(AVG(sales), 2) AS avg_cookie_sale
FROM cookie_sales;`,
                explanation:
                  'Runs directly in Live SQL Lab! (Note: MySQL’s `ROUND(28.367, -1)` rounds left of the decimal to `30`, whereas SQLite clamps negative decimals to `0`—and `AVG(sales)` across all 12 cookie rows rounds cleanly to `17.59`.)',
                runnable: true,
                expectedOutput:
                  'abs_val: 23 | rounded_1: 1.5 | rounded_int: 28 | mod_remainder: 9 | avg_cookie_sale: 17.59.',
              },
            ],
          },
          {
            heading: '#9 Indexing to Speed Things Up (`ADD INDEX`)',
            body: [
              'When you run `WHERE last_name = \'Anderson\'` on an **unindexed** column, the RDBMS starts at row 1 and checks **every single row one by one** (a full table scan). On 10 rows, that’s instant. On **4 million rows**, your users stare at a spinning wheel!',
              'Adding an **index** (`ALTER TABLE my_contacts ADD INDEX (last_name);`) builds a sorted behind-the-scenes lookup structure (typically a B-tree) so the engine jumps straight to `\'Anderson\'` in milliseconds. **The trade-off**: indexes consume extra disk space and slow down `INSERT`/`UPDATE`/`DELETE` slightly—so index columns you search or join on frequently, NOT every column!',
            ],
            codeBlocks: [
              {
                title: 'Adding an index to speed up WHERE lookups (p. 539)',
                language: 'sql',
                code: `-- MySQL syntax (p. 539):
-- ALTER TABLE my_contacts ADD INDEX (last_name);

-- Cross-RDBMS standard SQL syntax (works in SQLite, Postgres, & MySQL!):
CREATE INDEX idx_contacts_lastname ON my_contacts (last_name);`,
                explanation:
                  'Primary keys and unique keys get indexes automatically; adding an index on frequently filtered or foreign-key columns turns slow full-table scans into blazing-fast index lookups.',
                runnable: true,
                expectedOutput:
                  'Creates index idx_contacts_lastname on my_contacts(last_name).',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think of an Index Like a Book’s Back-Page Index',
              text: 'If you want every page mentioning "Subqueries" in a 560-page textbook, would you read page 1 through 560—or flip straight to "S" in the alphabetical index at the back? That’s literally what a database index does!',
            },
          },
          {
            heading: '#10 2-Minute PHP / MySQL Integration (`gregsnames.php`)',
            body: [
              'SQL doesn’t live in a vacuum—web apps written in PHP, Python, or Node connect to your RDBMS, run a query, loop over the returned rows, and close the connection. Look at the book’s 2-minute PHP script (`gregsnames.php`) on page 540–541:',
            ],
            codeBlocks: [
              {
                title: 'gregsnames.php from Head First SQL (pp. 540–541)',
                language: 'text',
                code: `<?php
$conn = mysql_connect("localhost", "greg", "gr3gzpAs");
if (!$conn) {
    die('Did not connect: ' . mysql_error());
}

mysql_select_db("my_db", $conn);

$result = mysql_query("SELECT first_name, last_name FROM my_contacts");

while ($row = mysql_fetch_array($result)) {
    echo $row['first_name'] . " " . $row['last_name'];
    echo "<br />";
}

mysql_close($conn);
?>`,
                explanation:
                  'Five classic steps shared across EVERY language (PHP, Python DB-API, JDBC): (1) Connect with host/user/password, (2) Check connection error, (3) Select database, (4) Execute SQL query & loop rows, (5) Close connection!',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Modern Parameterized Queries (No Old `mysql_*`!)',
              text: 'While `gregsnames.php` cleanly illustrates the 5-step DB lifecycle, PHP removed the legacy `mysql_*` functions in PHP 7! In modern PHP (**PDO** / **mysqli**) and Python (**`mysql-connector-python`** / **`psycopg`**—covered in *Head First Python* Ch. 7!), always use **prepared statements / parameterized queries** (`WHERE email = %s` or `?`) to stop **SQL Injection** attacks cold.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'If indexes make `SELECT` queries so much faster, why not index every single column in every table?',
            a: 'Two reasons: every index takes up extra storage/RAM, and every time you `INSERT`, `UPDATE`, or `DELETE` a row, the RDBMS must update *every* index on that table too! Index high-read `WHERE`, `JOIN`, and `ORDER BY` columns selectively.',
          },
          {
            q: 'What does `ROUND(28.367, -1)` do with a negative second argument?',
            a: 'Negative precision rounds to the *left* of the decimal point! `-1` rounds to the nearest `10`, turning `28.367` into `30`.',
          },
        ],
        exercise: {
          prompt:
            'You have a 4-million-row `my_contacts` table where users constantly search `WHERE last_name = ...`, and rarely search by `birthday`. What is the smartest indexing choice?',
          options: [
            'Add an index on last_name only (skip birthday unless queries filter on it frequently)',
            'Add separate indexes on every single column in my_contacts',
            'Never use indexes because primary keys cover everything',
            'Use TRUNCATE instead of an index',
          ],
          answer: 'Add an index on last_name only (skip birthday unless queries filter on it frequently)',
          explanation:
            'Indexing `last_name` turns 4-million-row linear scans into instant lookups while avoiding unnecessary storage and write overhead on unused columns.',
        },
        toolbox: [
          'Session info: `CURRENT_USER`, `CURRENT_DATE`, `CURRENT_TIME`, `NOW()` check active login and server timestamps.',
          'Numeric functions: `ABS`, `CEIL`, `FLOOR`, `ROUND`, `TRUNCATE`, `MOD`, `POW`, `SQRT`, `FORMAT`, `RAND`.',
          'Indexing: `CREATE INDEX` / `ADD INDEX (col)` speeds up `WHERE` and `JOIN` lookups at a small storage & write cost.',
          'App integration: Connect -> Select DB -> Query -> Iterate rows -> Close (always use parameterized queries in production!).',
        ],
      },
      {
        id: 'sql-app-install-tools-roundup',
        title: 'Appendix II & III: MySQL Setup & Complete SQL Tools Roundup',
        subtitle: 'Installing MySQL locally or in containers—and surveying every SQL tool from Chapters 1–12',
        readTimeMinutes: 6,
        pdfPages: '543–557 (PDF pp. 573–587)',
        storyHook:
          'You’ve journeyed from creating your very first table in Dataville all the way to transactions, views, self-joins, subqueries, and least-privilege security! Let’s wrap up with Appendix II’s MySQL installation guide (plus modern CloudOps equivalents) and Appendix III’s complete roundup of every single SQL weapon in your toolbox.',
        sections: [
          {
            heading: 'Appendix II: Installing MySQL Community Server (and Modern Dev Options)',
            body: [
              'In Appendix II, *Head First SQL* walks through installing **MySQL Community Server** from `dev.mysql.com/downloads/mysql/` on **Windows** (downloading the Windows installer wizard and installing to `C:\\Program Files\\MySQL\\MySQL Server 5.0` using Typical setup) and **Mac OS X** (checking `/Applications` or downloading the Mac `.pkg`, then starting the daemon via `sudo ./bin/mysqld_safe` in `/usr/local/mysql`).',
              'Today you have two even faster ways to practice alongside your local installer: spin up an ephemeral MySQL 8 container in 5 seconds with Docker (`docker run --name hf-sql -e MYSQL_ROOT_PASSWORD=secret -p 3306:3306 -d mysql:8`), OR practice instantly right here in CloudOpsSolution’s **Live SQL Lab** (pre-loaded with Greg’s List, `clown_info`, `cookie_sales`, `drink_info`, `piggy_bank`, and `job_listings`)!',
            ],
            codeBlocks: [
              {
                title: 'Classic Mac Terminal Startup (p. 549) vs. Modern Docker MySQL 8 Setup',
                language: 'bash',
                code: `# Classic Head First SQL Mac OS X Terminal startup (p. 549):
cd /usr/local/mysql
sudo ./bin/mysqld_safe

# Modern CloudOps 1-line MySQL 8 container for local practice:
docker run --name headfirst-mysql -e MYSQL_ROOT_PASSWORD=b4dc10wnZ -p 3306:3306 -d mysql:8
docker exec -it headfirst-mysql mysql -uroot -pb4dc10wnZ`,
                explanation:
                  'Using Docker avoids cluttering your laptop OS with background services and matches the exact Linux containers used in cloud CI/CD pipelines.',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: From Local MySQL to Managed Cloud DBs',
              text: 'Once you master SQL locally, deploying to **Amazon RDS for MySQL**, **Google Cloud SQL**, or **Azure Database for MySQL** uses the exact same SQL syntax, InnoDB transactions, indexes, views, and `GRANT`/`ROLE` security—while the cloud provider handles backups, replication, and OS patching!',
            },
          },
          {
            heading: 'Appendix III: Your Complete Head First SQL Tools Roundup',
            body: [
              'Take a second to appreciate how much ground you’ve covered across all 12 chapters! Every tool in Appendix III (pp. 551–557) maps cleanly to one of six core mastery pillars:',
            ],
            tablePreview: {
              title: 'Appendix III: Complete SQL Tools Roundup (Chapters 1–12)',
              columns: ['Pillar (Chapters)', 'Key Commands & Concepts Mastered'],
              rows: [
                ['Tables & Renovation (Ch. 1, 4, 5)', 'CREATE TABLE, DROP TABLE, NULL/NOT NULL, AUTO_INCREMENT, PRIMARY KEY, SHOW CREATE TABLE, ALTER TABLE (ADD/CHANGE/MODIFY/DROP/RENAME), String functions'],
                ['Querying & Math (Ch. 2, 3, 6)', 'SELECT *, WHERE, AND/OR, LIKE (% & _), BETWEEN, IN/NOT, IS NULL, Escape quotes, DELETE, UPDATE, GROUP BY, ORDER BY, LIMIT, DISTINCT, COUNT, SUM, AVG, MAX, MIN, CASE'],
                ['Normalization & Joins (Ch. 7, 8)', 'Atomic Data Rules 1 & 2, 1NF / 2NF / 3NF, Composite Keys, Foreign Keys, 1:1 / 1:M / M:M (junction tables), CROSS/Comma JOIN, INNER JOIN (Equijoin & Non-equijoin), NATURAL JOIN'],
                ['Subqueries, Outer/Self & Sets (Ch. 9, 10)', 'Outer vs. Inner queries, Noncorrelated (=, IN, NOT IN) vs. Correlated (EXISTS, NOT EXISTS), LEFT/RIGHT OUTER JOIN, Self-Referencing FK & Self-Join, UNION / UNION ALL, CREATE TABLE AS, INTERSECT, EXCEPT'],
                ['Defensive DBs Pt. 1 (Ch. 11)', 'CHECK constraints, CREATE VIEW, Updatable vs. Non-updatable views, WITH CHECK OPTION, DROP VIEW, ACID (Atomicity, Consistency, Isolation, Durability), START TRANSACTION, COMMIT, ROLLBACK, InnoDB'],
                ['Defensive DBs Pt. 2 (Ch. 12)', 'Root password protection, CREATE USER, GRANT (table, column, ALL, db.*, WITH GRANT OPTION), REVOKE (CASCADE & RESTRICT), CREATE ROLE / DROP ROLE / WITH ADMIN OPTION'],
              ],
              caption:
                'Full alphabetical glossary of all 60+ Head First SQL terms spans pages 552–557.',
            },
          },
          {
            heading: 'Final Victory Query: Putting Chapters 1–12 Together!',
            body: [
              'Run this celebratory query in the **Live SQL Lab**—it combines table aliases, `LEFT OUTER JOIN`, a scalar subquery (`AVG`), `ROUND()`, `CASE`, and `ORDER BY` across Greg’s recruiting database!',
            ],
            codeBlocks: [
              {
                title: 'Grand Finale Query in Live SQL Lab',
                language: 'sql',
                code: `SELECT mc.first_name || ' ' || mc.last_name AS contact,
       COALESCE(jc.title, 'Unplaced Prospect') AS current_role,
       jc.salary,
       jd.title AS target_role,
       ROUND(jd.salary_low - COALESCE(jc.salary, 0), 0) AS target_jump,
       CASE
         WHEN jc.salary IS NULL THEN 'Pitch Recruiting Service'
         WHEN jc.salary < (SELECT AVG(salary) FROM job_listings) THEN 'Under Market Avg'
         ELSE 'Competitive Pay'
       END AS recruiter_action
FROM my_contacts mc
LEFT OUTER JOIN job_current jc ON mc.contact_id = jc.contact_id
LEFT OUTER JOIN job_desired jd ON mc.contact_id = jd.contact_id
ORDER BY jc.salary DESC;`,
                explanation:
                  'Look at how effortlessly you can now combine outer joins, subqueries, aggregates, `CASE`, and aliases into one readable analytical query!',
                runnable: true,
                expectedOutput:
                  'Lists all 9 contacts in my_contacts with current/target roles, computed jump, and recruiter action.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'What Next? Pair Your SQL With Python & Cloud Engineering!',
              text: 'Now that you speak fluent SQL—from 3NF schemas and `OUTER JOIN`s to `ACID` transactions and `GRANT`/`ROLE` security—head over to the **Python Mastery** (*Head First Python*) and **Cloud & Data Engineering** tracks to connect your database skills to APIs, ETL pipelines, and cloud infrastructure!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Do I need to memorize every command in Appendix III by heart?',
            a: 'Nope! Understand **what each tool is for** and **when to reach for it**—like `LEFT OUTER JOIN` for missing matches, `EXISTS` for correlated checks, `ROLLBACK` for undo safety, and `GRANT` for least privilege. Exact dialect syntax is always one quick search away.',
          },
          {
            q: 'Why does the finale query use `||` for string concatenation instead of `CONCAT()`?',
            a: 'Good eye! Standard ANSI SQL, PostgreSQL, and SQLite (Live SQL Lab) concatenate strings with `||`, whereas MySQL uses `CONCAT(first_name, \' \', last_name)`. Being aware of tiny dialect differences makes you dangerous in *any* RDBMS!',
          },
        ],
        exercise: {
          prompt:
            'Appendix III Tools Matchup: Which tool belongs to **Chapter 10** and creates a brand-new persistent table directly from the output of a `SELECT` or `UNION` query?',
          options: [
            'CREATE TABLE ... AS',
            'CREATE VIEW ... WITH CHECK OPTION',
            'CREATE TEMPORARY TABLE',
            'GRANT ALL ON ...',
          ],
          answer: 'CREATE TABLE ... AS',
          explanation:
            'Chapter 10 introduced `CREATE TABLE my_union AS SELECT ... UNION ...;` to materialize query/union results into a real table whose column types you can inspect with `DESC`.',
        },
        toolbox: [
          'Local + Cloud Setup: Install MySQL Community Server or spin up a Docker `mysql:8` container—and practice anytime in Live SQL Lab.',
          'Six Pillars Complete: Table Design & `ALTER` -> `SELECT` & Aggregates -> Normalization & Joins -> Subqueries, Outer/Self Joins & `UNION` -> Constraints, Views & ACID -> Least-Privilege Security.',
          'Next stop: Combine SQL with Python DB-API and Cloud Data Engineering pipelines!',
        ],
      },
    ],
  },
];
