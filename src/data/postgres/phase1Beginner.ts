import type { Chapter } from '../../types/curriculum';

export const postgresPhase1Chapters: Chapter[] = [
  {
    id: 'pg-p1-ch1-intro',
    track: 'sql',
    numberLabel: 'Phase 1 · Lesson 1',
    title: 'Intro to RDBMS & PostgreSQL Architecture',
    tagline: 'Meet ByteBite, relational tables, psql, and how PostgreSQL runs every query.',
    summary:
      'Start from zero with clear definitions, real problems, everyday analogies, and hands-on examples covering relational databases, psql, and PostgreSQL internals.',
    topics: [
      {
        id: 'pg-what-is-postgres',
        title: 'Why PostgreSQL? Tables, Rows & the ByteBite Schema',
        subtitle: 'From messy spreadsheets to a rock-solid relational database',
        readTimeMinutes: 10,
        visualId: 'pg-architecture',
        storyHook:
          'Imagine launching **ByteBite**, a food-delivery app. On day one you keep orders in Excel. By week two, three restaurants edit the same order at once, someone accidentally deletes a customer phone number, and Excel crashes at 50,000 rows.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **Relational Database (RDBMS)** is software that stores data inside structured **tables** (made of rows and columns) and connects those tables using unique IDs.',
              '**PostgreSQL** (often called *Postgres*) is a free, open-source RDBMS used by companies worldwide to store and query data safely at any scale — from a small side project to billions of rows.',
              '**SQL (Structured Query Language)** is the language you write to talk to PostgreSQL (`SELECT`, `INSERT`, `UPDATE`, `DELETE`). Think of SQL as the language and PostgreSQL as the engine.',
            ],
          },
          {
            heading: '2. The Problem Without a Database',
            body: [
              'If you store every order in one flat spreadsheet row (`order_id, customer_name, phone, address, dish, price`), **three painful problems** happen fast:',
              '• **Duplicate data:** A customer who orders 200 times has their name, phone, and address copied 200 times.',
              '• **Update mistakes:** When that customer changes their phone number, updating 199 rows and missing 1 leaves contradictory data.',
              '• **No safety for many users:** Two employees editing the same file overwrite each other’s work, and anyone can accidentally type `"abc"` inside a price column.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Think of a busy restaurant kitchen. You do NOT rewrite a regular customer’s full home address on every paper order ticket. You keep **one loyalty card** in a box (`customers`), **one printed menu** (`menu_items`), and write only the short ID numbers on each **order ticket** (`orders`).',
            },
          },
          {
            heading: '3. Real-World Use Cases',
            body: [
              '• **Food delivery & e-commerce (ByteBite):** Tracking customers, menus, carts, payments, and deliveries accurately.',
              '• **Banking & fintech:** Guaranteeing money transfers never vanish halfway through.',
              '• **SaaS web apps:** Storing user accounts, subscriptions, teams, and audit logs.',
              '• **Data engineering & analytics:** Serving as a clean source of truth for dashboards and reports.',
            ],
            tablePreview: {
              title: 'ByteBite Core Tables (Our Running Database)',
              columns: ['Table', 'What Each Row Represents', 'Unique ID (Primary Key)'],
              rows: [
                ['customers', 'One registered user & their loyalty points', 'customer_id'],
                ['restaurants', 'One partner kitchen, city & cuisine', 'restaurant_id'],
                ['menu_items', 'One dish, price & dietary info', 'item_id'],
                ['orders', 'One placed order, status & total', 'order_id'],
                ['order_items', 'One dish + quantity inside an order', 'order_item_id'],
              ],
              caption: 'Every lesson from Phase 1 to Phase 4 uses these exact ByteBite tables.',
            },
          },
          {
            heading: '4. Step-by-Step First Query',
            body: [
              'Here is how you ask PostgreSQL to confirm its name, database, and current time:',
            ],
            codeBlocks: [
              {
                title: 'Check which database you are connected to',
                language: 'sql',
                code: `-- Double dashes start a comment (ignored by PostgreSQL)
SELECT
    current_database() AS active_db,
    current_user       AS logged_in_as,
    NOW()              AS server_time;`,
                explanation:
                  'Every SQL statement ends with a semicolon (`;`). `SELECT` tells PostgreSQL to display values.',
                expectedOutput: `active_db | logged_in_as | server_time
----------+--------------+----------------------------
bytebite  | postgres     | 2026-12-12 16:20:11+00`,
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Common Beginner Mistake',
              text: 'Beginners often confuse **SQL** with **PostgreSQL**. SQL is the standard query language used by many databases (PostgreSQL, MySQL, SQL Server, SQLite). PostgreSQL is the specific database program you install and run.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Do I need to install anything to practice the queries here?',
            a: 'No — you can run sample queries in our built-in SQL lab, or install PostgreSQL + pgAdmin/DBeaver locally whenever you want hands-on practice.',
          },
          {
            q: 'Is PostgreSQL only for small apps?',
            a: 'No! PostgreSQL powers massive production workloads at Instagram, Discord, Spotify, GitLab, and thousands of enterprise companies.',
          },
        ],
        exercise: {
          prompt: 'Which problem does splitting data into separate tables (customers, orders, menu_items) directly solve?',
          options: [
            'Duplicate data and inconsistent updates',
            'Making internet Wi-Fi faster',
            'Replacing the need for passwords',
            'Drawing charts automatically',
          ],
          answer: 'Duplicate data and inconsistent updates',
          explanation: 'Storing each customer once in `customers` means updating their phone number updates it everywhere instantly.',
        },
        toolbox: ['RDBMS', 'PostgreSQL', 'SQL vs Postgres', 'Tables / Rows / Columns'],
      },
      {
        id: 'pg-psql-and-clients',
        title: 'Connecting with psql, pgAdmin & Essential Meta-Commands',
        subtitle: 'How developers actually open a database and inspect tables',
        readTimeMinutes: 8,
        storyHook:
          'You just installed PostgreSQL and open a black terminal window showing `bytebite=#`. Without knowing a few simple commands, you cannot even see what tables exist!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`psql`** is the official command-line (terminal) program used to connect to PostgreSQL, run SQL queries, and inspect databases. GUI tools like **pgAdmin** and **DBeaver** do the exact same job with clickable buttons instead of typed commands.',
              'Inside a PostgreSQL server, data is organized like folders: **`Server (port 5432) → Database → Schema (default: public) → Table`**.',
            ],
          },
          {
            heading: '2. The Problem It Solves',
            body: [
              'Production database servers rarely have a graphical desktop installed. When an outage hits at 2 AM, engineers SSH into a Linux server and use **`psql`** to inspect table columns, check active queries, and time slow SQL in seconds.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Think of `pgAdmin` as driving a car with a touchscreen dashboard, and `psql` as a pilot’s quick checklist switches — faster, lighter, and works everywhere.',
            },
          },
          {
            heading: '3. Real-World Use Cases',
            body: [
              '• Quickly checking a table’s columns, types, and indexes (`\\d orders`).',
              '• Measuring exact query speed in milliseconds (`\\timing on`).',
              '• Running automated deployment scripts or SQL migrations inside CI/CD pipelines.',
            ],
          },
          {
            heading: '4. Step-by-Step Essential psql Commands',
            body: [
              'SQL commands end with `;`. `psql` shortcut commands (*meta-commands*) start with a **backslash `\\`** and do **not** need a semicolon.',
            ],
            codeBlocks: [
              {
                title: 'Connect and explore the ByteBite database',
                language: 'bash',
                code: `# 1. Connect from your terminal
psql -h localhost -p 5432 -U postgres -d bytebite

# 2. Explore inside psql
\\l          -- List all databases on this server
\\dt         -- List all tables in the current schema
\\d orders   -- Show columns, types, constraints & indexes of orders
\\du         -- List database users (roles)
\\timing on  -- Print execution time after every query
\\q          -- Quit psql`,
                expectedOutput: `                List of relations
 Schema |    Name     | Type  |  Owner
--------+-------------+-------+----------
 public | customers   | table | postgres
 public | menu_items  | table | postgres
 public | orders      | table | postgres`,
                explanation:
                  'Flag meaning: `-h` host, `-p` port (default 5432), `-U` username, `-d` database name.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Common Beginner Mistake',
              text: 'Typing `\\dt;` with a semicolon works sometimes, but putting SQL keywords after `\\` or forgetting `-d bytebite` (connecting to the wrong empty `postgres` database) is the #1 reason beginners think their tables disappeared!',
            },
          },
        ],
        exercise: {
          prompt: 'Which psql command displays every column, data type, constraint, and index on the `orders` table?',
          options: ['\\l orders', '\\d orders', '\\q orders', '\\t orders'],
          answer: '\\d orders',
          explanation: '`\\d table_name` describes the full structure of a table.',
        },
        toolbox: ['psql', 'pgAdmin', 'DBeaver', 'Port 5432', '\\dt', '\\d', '\\timing on'],
      },
      {
        id: 'pg-query-lifecycle',
        title: 'How a Query Travels: Parser, Planner, Shared Buffers & WAL',
        subtitle: 'What happens behind the scenes in the 2 milliseconds after you press Enter',
        readTimeMinutes: 9,
        storyHook:
          'A customer taps “Place Order” on ByteBite — and 100 ms later the server loses power! How does PostgreSQL stay blazingly fast during normal traffic **and** never lose a paid order during a crash?',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'Every SQL query passes through **four internal stages** before returning an answer:',
              '1. **Parser:** Checks spelling, syntax, and whether the table/columns exist.',
              '2. **Query Planner:** Calculates the fastest way to fetch the data (e.g., use an index vs. read the whole table).',
              '3. **Executor:** Runs the plan, checking **Shared Buffers (RAM cache)** first before reading **8 KB pages** from disk.',
              '4. **WAL (Write-Ahead Log):** Records every change sequentially on disk *before* telling your app “COMMIT succeeded.”',
            ],
          },
          {
            heading: '2. The Problem It Solves',
            body: [
              '• **Speed problem:** Reading a hard drive for every query is slow. Caching hot data inside **Shared Buffers (RAM)** serves repeated reads in microseconds.',
              '• **Crash problem:** Writing random updates directly to table files takes time. If power cuts out halfway, files get corrupted. Appending sequentially to the **WAL** first guarantees zero lost committed orders.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Imagine a bank teller writing every deposit into a **sequential receipt book (WAL)** immediately before handing you a stamped slip — then filing the individual account folders inside the cabinet later during quiet hours.',
            },
          },
          {
            heading: '3. Real-World Use Cases',
            body: [
              '• **Performance tuning:** Understanding the Planner explains why adding an index speeds up a query 100×.',
              '• **Disaster recovery:** Replaying WAL files restores a crashed database to the exact second before failure (*Point-in-Time Recovery*).',
              '• **High availability:** Streaming WAL to replica servers keeps standby copies in sync.',
            ],
          },
        ],
        exercise: {
          prompt: 'Which PostgreSQL component ensures a COMMITted order is NOT lost if power fails 10 milliseconds later?',
          options: ['Parser', 'Query Planner', 'Write-Ahead Log (WAL)', 'psql client'],
          answer: 'Write-Ahead Log (WAL)',
          explanation: 'Changes are flushed sequentially to WAL before COMMIT returns success, enabling complete crash recovery.',
        },
        toolbox: ['Parser', 'Query Planner', 'Executor', 'Shared Buffers', '8 KB Pages', 'WAL'],
      },
    ],
  },
  {
    id: 'pg-p1-ch2-select',
    track: 'sql',
    numberLabel: 'Phase 1 · Lesson 2',
    title: 'Querying Data: SELECT, DISTINCT & ORDER BY',
    tagline: 'Read only the columns you need, compute expressions, deduplicate, and sort cleanly.',
    summary:
      'Clear definitions, problems, analogies, and real ByteBite SQL examples for SELECT, aliases, execution order, DISTINCT / DISTINCT ON, and ORDER BY.',
    topics: [
      {
        id: 'pg-select-aliases-expressions',
        title: 'SELECT Columns, Expressions & Aliases',
        subtitle: 'Reading data cleanly without dumping the entire table',
        readTimeMinutes: 8,
        visualId: 'pg-select-pipeline',
        storyHook:
          'ByteBite’s checkout page needs each dish name, its base price, and its price with **8% sales tax**. You do not need extra app code — `SELECT` computes and labels it right inside PostgreSQL.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`SELECT`** tells PostgreSQL *which columns or calculated values* to show in the result.',
              '**`FROM`** tells PostgreSQL *which table* holds those rows.',
              'An **Alias (`AS`)** gives a column a friendlier temporary name in the output (it never renames the real table column).',
            ],
          },
          {
            heading: '2. The Problem It Solves (Why Skip SELECT *)',
            body: [
              'Using `SELECT *` dumps **every** column — even giant descriptions or private fields you do not need. That wastes network speed, fills up RAM, and can break app code if someone later adds or reorders a column.',
              'Picking explicit columns makes queries faster, clearer, and safer.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: '`SELECT *` is asking a waiter to carry out the **entire kitchen** when you only asked for the menu price of pizza.',
            },
          },
          {
            heading: '3. Step-by-Step Example & Run Order',
            body: [
              'We write `SELECT` first, **but PostgreSQL runs `FROM` first**, then `WHERE`, then `SELECT`, then `ORDER BY`, then `LIMIT`.',
            ],
            codeBlocks: [
              {
                title: 'Select explicit columns, calculate tax & rename output',
                language: 'sql',
                runnable: true,
                code: `SELECT
    dish_name AS item,
    price_usd AS base_price,
    ROUND(price_usd * 1.08, 2) AS price_with_tax
FROM menu_items;`,
                expectedOutput: `item              | base_price | price_with_tax
------------------+------------+---------------
Margherita Pizza  |      14.00 |          15.12
Spicy Ramen       |      16.00 |          17.28
Paneer Tikka Bowl |      15.00 |          16.20`,
                explanation: '`ROUND(value, 2)` rounds the decimal to 2 places for clean currency display.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Common Beginner Mistake',
              text: 'Writing `WHERE price_with_tax > 15` fails! Because `WHERE` runs **before** `SELECT`, the alias `price_with_tax` does not exist yet. Repeat `WHERE price_usd * 1.08 > 15` instead.',
            },
          },
        ],
        exercise: {
          prompt: 'Which clause does PostgreSQL actually execute FIRST when running a basic query?',
          options: ['SELECT', 'FROM', 'ORDER BY', 'LIMIT'],
          answer: 'FROM',
          explanation: 'PostgreSQL opens the table (`FROM`) first so it knows which columns exist.',
        },
        toolbox: ['SELECT', 'FROM', 'AS (Alias)', 'ROUND()', 'Run order'],
      },
      {
        id: 'pg-distinct-and-distinct-on',
        title: 'Removing Duplicates: DISTINCT & DISTINCT ON',
        subtitle: 'Getting unique lists and the latest record per group',
        readTimeMinutes: 8,
        storyHook:
          'Ops asks: “Which cities does ByteBite deliver to?” Running `SELECT city FROM restaurants` prints “Austin” 400 times in a row! `DISTINCT` collapses those duplicates immediately.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`DISTINCT`** removes duplicate rows from your query output so each unique value (or unique combination of columns) appears **only once**.',
              '**`DISTINCT ON (col)`** (a PostgreSQL-exclusive feature) keeps only the **first row per group** based on your `ORDER BY` — perfect for fetching “each customer’s latest order.”',
            ],
          },
          {
            heading: '2. Real-World Use Cases',
            body: [
              '• Building dropdown filter lists (unique cities, unique cuisines).',
              '• Checking what distinct order statuses exist in messy imported data.',
              '• Showing each customer’s most recent order (`DISTINCT ON (customer_id)`).',
            ],
          },
          {
            heading: '3. Step-by-Step Examples',
            body: ['Compare regular `DISTINCT` against PostgreSQL’s `DISTINCT ON`:'],
            codeBlocks: [
              {
                title: 'Unique cities and latest order per customer',
                language: 'sql',
                runnable: true,
                code: `-- 1. Unique list of cities
SELECT DISTINCT city
FROM restaurants
ORDER BY city ASC;

-- 2. Latest order for each customer (Postgres superpower!)
SELECT DISTINCT ON (customer_id)
    customer_id,
    order_id,
    status,
    created_at
FROM orders
ORDER BY customer_id, created_at DESC;`,
                explanation:
                  'For `DISTINCT ON (customer_id)`, `customer_id` **must** be the very first column in `ORDER BY`.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Common Mistake',
              text: '`DISTINCT` applies to **all columns together**, not just the first column. `SELECT DISTINCT city, dish_name` returns every unique `(city, dish_name)` pair.',
            },
          },
        ],
        exercise: {
          prompt: 'Which PostgreSQL feature fetches the single latest order for each customer in 4 lines?',
          options: ['DISTINCT ON (customer_id)', 'LIMIT 1', 'ORDER BY ONLY', 'SELECT UNIQUE'],
          answer: 'DISTINCT ON (customer_id)',
          explanation: '`DISTINCT ON (customer_id)` combined with `ORDER BY customer_id, created_at DESC` keeps the newest row per customer.',
        },
        toolbox: ['DISTINCT', 'DISTINCT ON', 'Deduplication'],
      },
      {
        id: 'pg-order-by-nulls',
        title: 'Sorting with ORDER BY, Tie-Breakers & NULLS LAST',
        subtitle: 'Controlling sort order and avoiding missing values floating to the top',
        readTimeMinutes: 7,
        storyHook:
          'You sort dishes by `rating DESC` to showcase ByteBite’s best meals — and three brand-new unrated dishes (`NULL`) appear right at the top! Understanding PostgreSQL’s sort rules fixes this in two words.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`ORDER BY`** sorts your query result rows from lowest to highest (**`ASC`**, the default) or highest to lowest (**`DESC`**).',
              'You can sort by multiple columns: the second column only breaks **ties** in the first column.',
            ],
          },
          {
            heading: '2. The Problem It Solves',
            body: [
              'Without `ORDER BY`, databases return rows in **no guaranteed order** — rows can shuffle around after any update or restart. And in PostgreSQL, `NULL` is treated as *larger* than normal values, so `DESC` puts `NULL`s **first** unless you add **`NULLS LAST`**.',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Sort best dishes first, push unrated (`NULL`) dishes to the bottom, and break price ties predictably:'],
            codeBlocks: [
              {
                title: 'Clean multi-column sort with NULLS LAST',
                language: 'sql',
                runnable: true,
                code: `SELECT dish_name, rating, price_usd
FROM menu_items
ORDER BY
    rating DESC NULLS LAST,
    price_usd ASC,
    item_id ASC;`,
                explanation: 'Adding `item_id ASC` guarantees a stable order when two dishes share the same rating and price.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'In PostgreSQL, where do NULL values appear by default when you run `ORDER BY rating DESC`?',
          options: ['At the top (first)', 'At the bottom (last)', 'Hidden automatically', 'Randomly in the middle'],
          answer: 'At the top (first)',
          explanation: 'PostgreSQL sorts NULLs first on `DESC`. Always append `NULLS LAST` to move them to the bottom.',
        },
        toolbox: ['ORDER BY', 'ASC / DESC', 'NULLS FIRST', 'NULLS LAST'],
      },
    ],
  },
  {
    id: 'pg-p1-ch3-where',
    track: 'sql',
    numberLabel: 'Phase 1 · Lesson 3',
    title: 'Filtering Rows with WHERE',
    tagline: 'Keep only the exact rows you care about using conditions, patterns, and NULL checks.',
    summary:
      'Clear definitions, problems, analogies, and ByteBite SQL examples for WHERE comparisons, AND/OR precedence, LIKE/ILIKE, and three-valued NULL logic.',
    topics: [
      {
        id: 'pg-where-comparisons',
        title: 'WHERE, Comparisons, AND / OR / NOT & Parentheses',
        subtitle: 'Filtering ByteBite orders accurately with zero logic bugs',
        readTimeMinutes: 8,
        visualId: 'pg-where-filter',
        storyHook:
          'You write `WHERE city = \'Austin\' OR city = \'Seattle\' AND status = \'delivered\'` — and accidentally include **canceled Austin orders** in the revenue report!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`WHERE`** is a filter gate that checks each row one by one against a condition. Only rows where the condition evaluates to **`TRUE`** pass through to the result.',
              'You can combine multiple conditions using **`AND`** (both must be true), **`OR`** (at least one must be true), and **`NOT`** (flip true/false).',
            ],
          },
          {
            heading: '2. The Problem It Solves (Operator Precedence)',
            body: [
              'Without parentheses, **`AND` always runs before `OR`** — just like multiplication runs before addition (`2 + 3 * 4 = 14`, not `20`).',
              'Use **parentheses `( ... )`** around `OR` conditions — or even cleaner, replace repeated `OR` checks with **`IN (\'Austin\', \'Seattle\')`**.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Think of `WHERE` as a coffee filter: only grounds matching your rules (e.g., `status = \'delivered\'` AND `total >= 25`) stay in the result.',
            },
          },
          {
            heading: '3. Step-by-Step Example & Use Cases',
            body: ['Find delivered ByteBite orders in Austin or Seattle between $20 and $60:'],
            codeBlocks: [
              {
                title: 'Clean, bug-free WHERE filter',
                language: 'sql',
                runnable: true,
                code: `SELECT order_id, city, status, total_usd
FROM orders
WHERE city IN ('Austin', 'Seattle')
  AND status = 'delivered'
  AND total_usd BETWEEN 20 AND 60;`,
                explanation: '`BETWEEN 20 AND 60` is **inclusive** — both `$20.00` and `$60.00` match.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Date Range Trap',
              text: 'Avoid `BETWEEN \'2026-12-01\' AND \'2026-12-31\'` for timestamps — it stops at `00:00:00` on Dec 31 and misses the whole day! Always use `>= \'2026-12-01\' AND < \'2027-01-01\'`.',
            },
          },
        ],
        exercise: {
          prompt: 'Which timestamp range safely includes ALL orders placed during December 2026?',
          options: [
            "created_at >= '2026-12-01' AND created_at < '2027-01-01'",
            "created_at BETWEEN '2026-12-01' AND '2026-12-31'",
            "created_at > '2026-12-01' AND created_at < '2026-12-31'",
            "created_at = '2026-12'",
          ],
          answer: "created_at >= '2026-12-01' AND created_at < '2027-01-01'",
          explanation: 'A half-open range (`>= start AND < next_month`) captures every microsecond on Dec 31.',
        },
        toolbox: ['WHERE', 'AND / OR / NOT', 'IN', 'BETWEEN', 'Parentheses'],
      },
      {
        id: 'pg-where-like-ilike',
        title: 'Text Pattern Matching: LIKE & ILIKE',
        subtitle: 'Searching partial text cleanly with % and _ wildcards',
        readTimeMinutes: 7,
        storyHook:
          'Users search ByteBite for “spicy”, “SPICY”, or “Spicy.” Standard `=` fails because the full dish name is “Extra Spicy Ramen.”',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`LIKE`** matches text using wildcards: **`%`** means “zero or more of any character,” and **`_`** means “exactly one character.”',
              '**`ILIKE`** (PostgreSQL-specific) works the exact same way but **ignores uppercase vs. lowercase**.',
            ],
          },
          {
            heading: '2. Real-World Use Cases',
            body: [
              '• Finding dishes containing a keyword (`ILIKE \'%spicy%\'`).',
              '• Finding all users with a company domain (`email LIKE \'%@bytebite.app\'`).',
              '• Checking fixed-length promo/order codes (`LIKE \'BB-____\'`).',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Search case-insensitively with `ILIKE`:'],
            codeBlocks: [
              {
                title: 'Search menu items and order codes',
                language: 'sql',
                runnable: true,
                code: `-- Case-insensitive substring match
SELECT dish_name, price_usd
FROM menu_items
WHERE dish_name ILIKE '%spicy%';

-- Starts with "BB-" followed by exactly 4 characters
SELECT order_code
FROM orders
WHERE order_code LIKE 'BB-____';`,
                explanation: 'Use **single quotes** `\'...\'` for text values. Double quotes `"..."` are only for table/column names.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Performance Note',
              text: 'A leading `%` (`ILIKE \'%spicy%\'`) cannot use a normal B-Tree index. On large tables, switch to **Full-Text Search** (Phase 3) or a trigram index.',
            },
          },
        ],
        exercise: {
          prompt: 'Which dish matches `WHERE dish_name LIKE \'_a%\'`?',
          options: ['Apple Pie', 'Tacos', 'Avocado Toast', 'Burger'],
          answer: 'Tacos',
          explanation: '`_` requires exactly one character before `a` (`T` + `a` + `cos`).',
        },
        toolbox: ['LIKE', 'ILIKE', '% wildcard', '_ wildcard'],
      },
      {
        id: 'pg-three-valued-null',
        title: 'Understanding NULL & Three-Valued Logic',
        subtitle: 'Why = NULL returns zero rows and how COALESCE saves reports',
        readTimeMinutes: 8,
        storyHook:
          'You want orders with no promo code, so you run `WHERE promo_code = NULL`. Zero rows return — even though half the table clearly has empty promo codes!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`NULL`** means **“missing or unknown value”** — it is NOT zero (`0`) and NOT an empty string (`\'\'`).',
              'Because NULL means *unknown*, SQL uses **three-valued logic**: **`TRUE`**, **`FALSE`**, and **`UNKNOWN`**. Asking `NULL = NULL` gives `UNKNOWN` (not `TRUE`!).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'If I hide Maya’s age in a sealed envelope (`NULL`) and hide Liam’s age in another sealed envelope (`NULL`), are they the same age? You cannot say “yes” — the answer is **UNKNOWN**.',
            },
          },
          {
            heading: '2. Real-World Use Cases',
            body: [
              '• Finding customers who have not provided a phone number (`WHERE phone IS NULL`).',
              '• Displaying a clean fallback label on dashboards (`COALESCE(promo_code, \'NONE\')`).',
              '• Comparing nullable columns safely (`IS DISTINCT FROM`).',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Always check NULLs with `IS NULL` / `IS NOT NULL` and replace display blanks with `COALESCE`:'],
            codeBlocks: [
              {
                title: 'Safe NULL filtering and fallback labels',
                language: 'sql',
                runnable: true,
                code: `-- Find orders with no promo code
SELECT
    order_id,
    COALESCE(promo_code, 'NONE') AS promo_label
FROM orders
WHERE promo_code IS NULL;

-- Safe "not equal" that still keeps NULL rows
SELECT order_id, promo_code
FROM orders
WHERE promo_code IS DISTINCT FROM 'WELCOME10';`,
                explanation: '`COALESCE(a, b, c)` returns the very first non-NULL value from left to right.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Silent Bug: NOT IN with NULL',
              text: '`WHERE id NOT IN (1, 2, NULL)` returns **ZERO rows**! Always use `NOT EXISTS` when excluding values from a subquery.',
            },
          },
        ],
        exercise: {
          prompt: 'Which WHERE condition correctly finds ByteBite orders with NO promo code?',
          options: ['WHERE promo_code = NULL', 'WHERE promo_code == NULL', 'WHERE promo_code IS NULL', "WHERE promo_code = 'NULL'"],
          answer: 'WHERE promo_code IS NULL',
          explanation: 'Only `IS NULL` / `IS NOT NULL` tests for missing values properly.',
        },
        toolbox: ['NULL', 'IS NULL', 'COALESCE()', 'IS DISTINCT FROM'],
      },
    ],
  },
  {
    id: 'pg-p1-ch4-pagination',
    track: 'sql',
    numberLabel: 'Phase 1 · Lesson 4',
    title: 'Pagination with LIMIT & OFFSET',
    tagline: 'Serve fast, clean pages of results instead of dumping 100,000 rows at once.',
    summary:
      'Clear definitions, problems, analogies, and ByteBite SQL examples for LIMIT/OFFSET page math, deterministic tie-breakers, and keyset pagination.',
    topics: [
      {
        id: 'pg-limit-offset',
        title: 'LIMIT, OFFSET & Page Math',
        subtitle: 'Building Page 1, Page 2, Page 3 of the ByteBite app',
        readTimeMinutes: 6,
        visualId: 'pg-pagination',
        storyHook:
          'When a user opens ByteBite, the app shows **3 dishes at a time** — not all 10,000 menu items at once (which would freeze their phone!).',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`LIMIT n`** caps the maximum number of rows returned. **`OFFSET k`** skips the first `k` sorted rows before counting.',
              'For 1-based page numbers, always use: **`OFFSET = (page_number - 1) * page_size`**.',
            ],
          },
          {
            heading: '2. Real-World Use Cases',
            body: [
              '• “Top 5 most expensive dishes” (`ORDER BY price_usd DESC LIMIT 5`).',
              '• Numbered website pages (Page 1, Page 2, Page 3).',
              '• Quick sanity check on a giant table (`SELECT * FROM orders LIMIT 10;`).',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Fetch Page 2 when displaying 3 dishes per page:'],
            codeBlocks: [
              {
                title: 'Fetch Page 2 (skip first 3, return next 3)',
                language: 'sql',
                runnable: true,
                code: `SELECT item_id, dish_name, price_usd
FROM menu_items
ORDER BY price_usd ASC, item_id ASC
LIMIT 3 OFFSET 3;`,
                explanation: 'Page 1 = `OFFSET 0`, Page 2 = `OFFSET 3`, Page 3 = `OFFSET 6`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'If a page shows 10 orders, what OFFSET fetches Page 4?',
          options: ['OFFSET 40', 'OFFSET 30', 'OFFSET 20', 'OFFSET 4'],
          answer: 'OFFSET 30',
          explanation: '`(4 - 1) * 10 = 30`.',
        },
        toolbox: ['LIMIT', 'OFFSET', 'Page Math'],
      },
      {
        id: 'pg-deterministic-tiebreakers',
        title: 'Deterministic Sorting & Duplicate/Missing Rows Bug',
        subtitle: 'Why pagination breaks when two rows share the same price',
        readTimeMinutes: 6,
        storyHook:
          'A user flips from Page 1 to Page 2 and sees **Truffle Pizza twice** while **Caesar Salad vanished**! Why? Because five dishes tied at `$14.00`.',
        sections: [
          {
            heading: '1. Simple Definition & Problem',
            body: [
              'A sort is **deterministic** when every row has one guaranteed position. If you sort only by a non-unique column (like `price_usd`), PostgreSQL may return tied rows in a different order on the next page request.',
            ],
          },
          {
            heading: '2. The Fix: Append a Unique Tie-Breaker',
            body: ['Always add the primary key (`item_id ASC`) at the end of `ORDER BY` on paginated queries.'],
            codeBlocks: [
              {
                title: 'Stable pagination with unique tie-breaker',
                language: 'sql',
                code: `SELECT item_id, dish_name, price_usd
FROM menu_items
ORDER BY price_usd ASC, item_id ASC
LIMIT 10 OFFSET 10;`,
                explanation: 'Because `item_id` is unique, rows never swap places between requests.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why add `item_id ASC` at the end of a paginated `ORDER BY price_usd`?',
          options: [
            'To stop tied rows from duplicating or disappearing across pages',
            'To speed up string sorting',
            'Because LIMIT requires 2 columns',
            'To hide NULLs',
          ],
          answer: 'To stop tied rows from duplicating or disappearing across pages',
          explanation: 'A unique tie-breaker guarantees a strict, repeatable order.',
        },
        toolbox: ['Deterministic ORDER BY', 'Unique tie-breaker'],
      },
      {
        id: 'pg-keyset-pagination',
        title: 'Keyset (Cursor) Pagination for Large Feeds',
        subtitle: 'Keeping Page 10,000 just as fast as Page 1',
        readTimeMinutes: 7,
        storyHook:
          'Page 1 of ByteBite orders loads in `2 ms`, but Page 10,000 (`OFFSET 200000`) takes `1.8 seconds`. Every scroll gets slower and slower!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**Keyset (cursor) pagination** replaces `OFFSET` with a `WHERE` filter remembering the **last ID** the user already saw (e.g., `WHERE order_id < 98412`).',
            ],
          },
          {
            heading: '2. Real-Life Analogy',
            body: [
              '`OFFSET 200000` is flipping through **200,000 book pages** one by one every time you pick up a book. Keyset pagination is using a **bookmark** to open straight to the exact next page.',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Indexed O(log N) lookup regardless of how deep the user scrolls:'],
            codeBlocks: [
              {
                title: 'Fast cursor-based next page',
                language: 'sql',
                code: `-- Page 1
SELECT order_id, total_usd FROM orders ORDER BY order_id DESC LIMIT 20;

-- Page 2 (last seen order_id was 98412)
SELECT order_id, total_usd
FROM orders
WHERE order_id < 98412
ORDER BY order_id DESC
LIMIT 20;`,
                explanation: 'Used for infinite-scroll feeds across Stripe, GitHub, Instagram, and ByteBite.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why is keyset pagination dramatically faster than large OFFSET values?',
          options: [
            'It jumps straight to the last seen ID using an index instead of scanning & discarding skipped rows',
            'It skips ORDER BY completely',
            'It deletes previous pages',
            'It uses CSV files',
          ],
          answer: 'It jumps straight to the last seen ID using an index instead of scanning & discarding skipped rows',
          explanation: 'PostgreSQL still reads and throws away all skipped `OFFSET` rows internally.',
        },
        toolbox: ['Keyset / Cursor Pagination', 'Deep OFFSET cost'],
      },
    ],
  },
  {
    id: 'pg-p1-ch5-dml',
    track: 'sql',
    numberLabel: 'Phase 1 · Lesson 5',
    title: 'Modifying Data: INSERT, UPDATE, DELETE & Upserts',
    tagline: 'Safely add, edit, delete, and upsert ByteBite data without duplicates or accidents.',
    summary:
      'Clear definitions, problems, analogies, and ByteBite SQL examples for INSERT, UPDATE, DELETE, RETURNING, transactions, and ON CONFLICT upserts.',
    topics: [
      {
        id: 'pg-insert-returning',
        title: 'INSERT & RETURNING (Adding New Rows)',
        subtitle: 'Bulk loading rows and getting generated IDs immediately',
        readTimeMinutes: 7,
        storyHook:
          'When a restaurant adds 25 dishes on ByteBite, sending 25 separate `INSERT` commands wastes 25 network trips. Multi-row `INSERT ... RETURNING` does it in **one atomic shot**.',
        sections: [
          {
            heading: '1. Simple Definition & The Problem It Solves',
            body: [
              '**`INSERT INTO`** adds one or more new rows to a table. Without batching, adding 25 ByteBite menu dishes means sending 25 separate network round-trips — slow, chatty, and risky if dish #14 fails halfway through.',
              '**`RETURNING`** (one of PostgreSQL’s best quality-of-life features) immediately sends back the columns of every newly inserted row — including database-generated values like `item_id` or `created_at` — so your app never needs a second follow-up `SELECT` query.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Multi-row `INSERT ... RETURNING` is like handing a restaurant clerk a **single printed order sheet** with three dishes instead of walking up to the counter three separate times — and immediately getting back one stamped receipt containing every order number.',
            },
          },
          {
            heading: '2. Step-by-Step Example: Bulk Insert with RETURNING',
            body: [
              'Insert 3 ByteBite dishes in one atomic batch and capture their auto-generated primary keys in the exact same round-trip:',
            ],
            codeBlocks: [
              {
                title: 'Multi-row INSERT with RETURNING',
                language: 'sql',
                code: `INSERT INTO menu_items (restaurant_id, dish_name, price_usd)
VALUES
    (1, 'Margherita Pizza', 14.00),
    (1, 'Garlic Breadsticks', 7.50),
    (1, 'Tiramisu Cup', 8.00)
RETURNING item_id, dish_name, price_usd;`,
                explanation:
                  'All 3 rows succeed together or roll back together as one atomic statement. If any single row violates a constraint, none of the 3 are saved.',
              },
            ],
            tablePreview: {
              title: 'Result Returned Immediately by PostgreSQL',
              columns: ['item_id', 'dish_name', 'price_usd'],
              rows: [
                ['101', 'Margherita Pizza', '14.00'],
                ['102', 'Garlic Breadsticks', '7.50'],
                ['103', 'Tiramisu Cup', '8.00'],
              ],
              caption: 'Your API can send these generated IDs straight back to the restaurant dashboard with zero extra queries.',
            },
          },
          {
            heading: '3. Common Mistake & Best Practice',
            body: [
              'Always list column names explicitly in `INSERT INTO table_name (col1, col2)` rather than relying on table column order. If someone later adds a new column like `is_vegan`, positional inserts break immediately.',
              'You can also copy rows directly from another query using **`INSERT INTO ... SELECT ...`** — ideal for archiving old ByteBite orders or seeding staging data without writing a loop in application code.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Skip Explicit Column Names',
              text: '`INSERT INTO menu_items VALUES (1, ...)` breaks whenever a migration adds or reorders a column. Always name your target columns explicitly — and use `RETURNING` on `UPDATE` and `DELETE` too!',
            },
          },
        ],
        exercise: {
          prompt: 'What does `RETURNING item_id` do on an INSERT statement?',
          options: [
            'Immediately returns the newly generated item_id',
            'Deletes the previous row',
            'Cancels the INSERT',
            'Creates a backup',
          ],
          answer: 'Immediately returns the newly generated item_id',
          explanation: '`RETURNING` eliminates an extra `SELECT` round-trip.',
        },
        toolbox: ['INSERT INTO', 'Multi-row VALUES', 'RETURNING'],
      },
      {
        id: 'pg-update-delete-safe',
        title: 'UPDATE, DELETE & Safe Production Guardrails',
        subtitle: 'How to edit or remove rows without wiping an entire table',
        readTimeMinutes: 7,
        storyHook:
          'Forgetting the `WHERE` clause on `DELETE FROM orders;` wipes out **every single order in the company**. A 3-step safety habit guarantees that never happens to you.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '**`UPDATE`** modifies values in existing rows matching `WHERE`. **`DELETE`** removes rows matching `WHERE`. **`TRUNCATE`** empties the **entire table** instantly (no `WHERE` allowed!).',
            ],
          },
          {
            heading: '2. Real-World Safety Habit (Always Do This)',
            body: [
              '1. Preview affected rows with `SELECT * FROM ... WHERE ...` first.',
              '2. Run `BEGIN; UPDATE ... RETURNING ...;` so you can inspect the exact changed rows.',
              '3. Run `COMMIT;` only when the count looks right — otherwise `ROLLBACK;` undoes everything cleanly.',
            ],
            codeBlocks: [
              {
                title: 'Transaction-wrapped safe price update',
                language: 'sql',
                code: `BEGIN;

UPDATE menu_items
SET price_usd = ROUND(price_usd * 1.10, 2)
WHERE restaurant_id = 1
RETURNING item_id, dish_name, price_usd;

-- Looks good? Save permanently:
COMMIT;
-- Wrong rows? Undo instantly: ROLLBACK;`,
                explanation: 'In PostgreSQL, almost everything inside `BEGIN ... ROLLBACK` is safely reversible.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which command lets you preview UPDATE changes and undo them completely if the row count looks wrong?',
          options: ['BEGIN ... ROLLBACK', 'TRUNCATE', 'DROP TABLE', 'DISTINCT'],
          answer: 'BEGIN ... ROLLBACK',
          explanation: 'Transactions keep changes invisible and reversible until you run `COMMIT`.',
        },
        toolbox: ['UPDATE', 'DELETE', 'TRUNCATE', 'BEGIN / COMMIT / ROLLBACK'],
      },
      {
        id: 'pg-dml-upsert',
        title: 'Atomic Upserts: INSERT ... ON CONFLICT',
        subtitle: 'Insert if new, update if it already exists — in one query',
        readTimeMinutes: 8,
        visualId: 'pg-upsert',
        storyHook:
          'A customer taps “Sign Up” twice on flaky Wi-Fi. A normal `INSERT` crashes on the second tap with a duplicate-email error. **`ON CONFLICT`** turns that crash into a clean update.',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'An **Upsert** (“Update or Insert”) tries to `INSERT` a row. If a `UNIQUE` or `PRIMARY KEY` conflict happens, PostgreSQL either **skips it (`DO NOTHING`)** or **updates the existing row (`DO UPDATE`)**.',
            ],
          },
          {
            heading: '2. Real-World Use Cases',
            body: [
              '• **Idempotent signups & webhooks:** Retries never create duplicate accounts or double-charge orders.',
              '• **Daily ETL data pipelines:** Re-running yesterday’s job safely updates totals instead of crashing.',
              '• **Counters & loyalty points:** Atomically adding points to existing customers.',
            ],
          },
          {
            heading: '3. Step-by-Step Example',
            body: ['Inside `DO UPDATE`, **`EXCLUDED`** refers to the new incoming row values you tried to insert:'],
            codeBlocks: [
              {
                title: 'Upsert customer loyalty points atomically',
                language: 'sql',
                code: `INSERT INTO customers (email, full_name, loyalty_points)
VALUES ('maya@bytebite.app', 'Maya Patel', 150)
ON CONFLICT (email)
DO UPDATE SET
    full_name      = EXCLUDED.full_name,
    loyalty_points = customers.loyalty_points + EXCLUDED.loyalty_points
RETURNING customer_id, email, loyalty_points;`,
                explanation: 'Requires a `UNIQUE` constraint or `PRIMARY KEY` index on `email`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'In `ON CONFLICT (email) DO UPDATE`, what does `EXCLUDED.loyalty_points` refer to?',
          options: [
            'The new incoming value from your VALUES (...) clause',
            'The old value already saved in the table',
            'Zero',
            'A deleted row',
          ],
          answer: 'The new incoming value from your VALUES (...) clause',
          explanation: '`EXCLUDED` holds the proposed row that hit the unique conflict.',
        },
        toolbox: ['ON CONFLICT', 'DO NOTHING', 'DO UPDATE', 'EXCLUDED', 'Upsert'],
      },
    ],
  },
];
