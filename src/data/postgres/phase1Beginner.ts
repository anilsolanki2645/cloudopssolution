import type { Chapter } from '../../types/curriculum';

export const postgresPhase1Chapters: Chapter[] = [
  {
    id: 'pg-p1-ch1-intro',
    track: 'sql',
    numberLabel: 'Phase 1 · Lesson 1',
    title: 'Intro to RDBMS & PostgreSQL Architecture',
    tagline: 'Meet ByteBite, relational tables, psql, and how PostgreSQL runs every query.',
    summary:
      'Start from zero: learn why apps use relational databases instead of spreadsheets, explore the ByteBite food-delivery schema, connect with psql, and understand PostgreSQL internals.',
    topics: [
      {
        id: 'pg-what-is-postgres',
        title: 'Why PostgreSQL? Tables, Rows & the ByteBite Schema',
        subtitle: 'From messy spreadsheets to a rock-solid relational database',
        readTimeMinutes: 8,
        visualId: 'pg-architecture',
        storyHook:
          'Imagine launching **ByteBite**, a food-delivery app. On day one you keep orders in a spreadsheet. By week two, three restaurants update the same order at once, someone accidentally deletes a customer phone number, and Excel crashes at 50,000 rows. That is the exact problem PostgreSQL solves.',
        sections: [
          {
            heading: 'What is a Relational Database (RDBMS)?',
            body: [
              'A **relational database** stores data in structured **tables** (rows and columns) linked by unique IDs. Instead of repeating a customer’s name, email, and city on every single order, you store them once in `customers` and reference `customer_id` in `orders`.',
              'If a customer changes their phone number, you update **1 row** in `customers` instead of hunting down 400 old order rows. This avoids contradictions (called *update anomalies*) and keeps storage lean.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Think of a restaurant kitchen: `customers` is the loyalty card box, `menu_items` is the printed menu, and `orders` is the ticket rail. Every ticket only writes the customer ID and dish ID — not the customer’s entire home address every time.',
            },
            tablePreview: {
              title: 'ByteBite Core Tables (Our Running Database)',
              columns: ['Table', 'What It Stores', 'Primary Key'],
              rows: [
                ['customers', 'Registered users, emails & loyalty points', 'customer_id'],
                ['restaurants', 'Partner kitchens, city & cuisine type', 'restaurant_id'],
                ['menu_items', 'Dishes, prices & dietary metadata', 'item_id'],
                ['orders', 'Order status, total amount & timestamps', 'order_id'],
                ['order_items', 'Exact dishes & quantities inside each order', 'order_item_id'],
              ],
              caption: 'We reuse these exact ByteBite tables from Phase 1 all the way through replication and tuning.',
            },
          },
          {
            heading: 'SQL vs. PostgreSQL',
            body: [
              '**SQL (Structured Query Language)** is the language you write (`SELECT`, `INSERT`, `UPDATE`, `DELETE`). **PostgreSQL** is the database engine that parses your SQL, stores bytes safely on disk, protects concurrent users, and returns results fast.',
              'Other engines like MySQL, SQL Server, Oracle, and SQLite also speak SQL, while PostgreSQL adds industry-leading standards compliance, `JSONB`, full-text search, rich indexing, and rock-solid reliability.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Is SQL the same thing as PostgreSQL?',
            a: 'No! SQL is the language (like English). PostgreSQL is the software engine that understands SQL and manages your data safely on disk.',
          },
          {
            q: 'Why do engineers call it "Postgres"?',
            a: 'Just shorter to say and type — Postgres and PostgreSQL are the exact same database.',
          },
        ],
        exercise: {
          prompt: 'Which PostgreSQL internal component decides whether to use a fast index or scan the whole table?',
          options: ['Parser', 'Query Planner', 'psql Client', 'WAL File'],
          answer: 'Query Planner',
          explanation:
            'The Parser checks syntax first. Then the **Query Planner** estimates the cheapest execution path (index scan vs. sequential scan) before handing the plan to the Executor.',
        },
        toolbox: ['RDBMS', 'PostgreSQL', 'Tables / Rows / Columns', 'Primary Key'],
      },
      {
        id: 'pg-psql-and-clients',
        title: 'Connecting with psql, pgAdmin & Essential Meta-Commands',
        subtitle: 'Navigating databases, schemas, and tables like a pro',
        readTimeMinutes: 7,
        storyHook:
          'You just installed PostgreSQL and stare at a blank prompt: `bytebite=#`. Knowing five short `psql` backslash commands saves you hours of clicking around GUIs when debugging a live production server over SSH.',
        sections: [
          {
            heading: 'Databases, Schemas & Port 5432',
            body: [
              'A single PostgreSQL server (cluster) listens on TCP port **`5432`** by default and can host multiple **databases** (e.g., `bytebite_dev`, `bytebite_prod`). Inside each database, tables live inside **schemas** — `public` is the default schema.',
              'Think of it like folders: `server -> database -> schema -> table`.',
            ],
            codeBlocks: [
              {
                title: 'Connect via psql and inspect your database',
                language: 'bash',
                code: `# Connect to the bytebite database as user postgres
psql -h localhost -p 5432 -U postgres -d bytebite

# Inside psql:
\\l          -- List all databases
\\dt         -- List all tables in current schema
\\d orders   -- Describe columns, types, indexes & constraints on orders
\\du         -- List all roles / users
\\timing on  -- Show exact query execution time in milliseconds
\\q          -- Quit psql`,
                explanation:
                  'SQL statements end with a semicolon (`;`). `psql` meta-commands start with a backslash (`\\`) and do NOT need a semicolon.',
                expectedOutput: `                List of relations
 Schema |    Name     | Type  |  Owner
--------+-------------+-------+----------
 public | customers   | table | postgres
 public | menu_items  | table | postgres
 public | orders      | table | postgres`,
              },
            ],
          },
          {
            heading: 'Checking Your Session Identity',
            body: [
              'Before running any write command in a shared environment, always verify **which database and user** you are connected as so you never accidentally touch production data.',
            ],
            codeBlocks: [
              {
                title: 'Verify server version, database & user',
                language: 'sql',
                code: `SELECT
    version(),
    current_database() AS db,
    current_user AS logged_in_as,
    NOW() AS server_time;`,
                explanation: 'A fast 1-line sanity check before running migrations or bulk updates.',
                expectedOutput: `db       | logged_in_as | server_time
---------+--------------+----------------------------
bytebite | postgres     | 2026-12-12 16:20:11+00`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which psql meta-command shows every column, data type, index, and constraint of the orders table?',
          options: ['\\l orders', '\\d orders', '\\q orders', '\\t orders'],
          answer: '\\d orders',
          explanation: '`\\d table_name` describes the table structure, including column types, defaults, indexes, and foreign keys.',
        },
        toolbox: ['psql', 'Port 5432', '\\dt', '\\d', '\\timing on', 'Schemas'],
      },
      {
        id: 'pg-query-lifecycle',
        title: 'How a Query Travels: Shared Buffers, WAL & Disk',
        subtitle: 'Why reads can be instant and crashes do not lose committed orders',
        readTimeMinutes: 7,
        storyHook:
          'A customer taps “Place Order” on ByteBite — and 100 milliseconds later the server loses power! How does PostgreSQL guarantee that paid order is **never lost** while still serving 10,000 reads per second?',
        sections: [
          {
            heading: 'Shared Buffers (RAM) vs. Disk Pages',
            body: [
              'PostgreSQL stores table data on disk in **8 KB pages**. Reading from RAM is vastly faster than reading from SSD/disk, so PostgreSQL caches frequently used pages inside **Shared Buffers** (RAM).',
              'When your query asks for row #101, the Executor checks Shared Buffers first. If it is already there (*cache hit*), it returns immediately; otherwise it reads the 8 KB page from disk into RAM.',
            ],
          },
          {
            heading: 'Write-Ahead Logging (WAL) — Crash Safety',
            body: [
              'Before modifying the actual table files on disk, PostgreSQL appends a compact sequential record of the change to the **Write-Ahead Log (WAL)** and flushes it to durable storage.',
              'If the server crashes before the data pages reach disk, PostgreSQL simply **replays the WAL** on restart and recovers every committed order with zero data loss.',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Why WAL Matters in Production',
              text: 'The exact same WAL stream powers **Point-in-Time Recovery (PITR)** and **Streaming Replication** to read replicas — we will dive deep into both in Phase 4.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Does PostgreSQL write directly to table files on every COMMIT?',
            a: 'No! Updating random 8 KB table pages on every commit would be slow. Writing sequentially to the **WAL** is much faster and guarantees durability; a background worker (*Checkpointer*) flushes dirty RAM pages to table files in batches.',
          },
        ],
        exercise: {
          prompt: 'Which component guarantees that a COMMITted ByteBite order survives a sudden power outage?',
          options: ['psql history', 'Write-Ahead Log (WAL)', 'Shared Buffers alone', 'Column Aliases'],
          answer: 'Write-Ahead Log (WAL)',
          explanation: 'Changes are sequentially written and flushed to WAL before COMMIT succeeds, allowing full crash recovery on restart.',
        },
        toolbox: ['8 KB Pages', 'Shared Buffers', 'Cache Hit', 'WAL', 'Checkpointer'],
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
      'Build rock-solid SELECT queries: column lists, expressions, aliases, execution order, DISTINCT / DISTINCT ON, ORDER BY, and NULLS LAST.',
    topics: [
      {
        id: 'pg-select-aliases-expressions',
        title: 'SELECT Columns, Expressions & Aliases',
        subtitle: 'Skipping SELECT * and formatting clean query output',
        readTimeMinutes: 7,
        visualId: 'pg-select-pipeline',
        storyHook:
          'ByteBite’s checkout page needs each dish name, its base price, and its price with **8% sales tax**. You do not need to write a Python loop for that — PostgreSQL computes it directly inside `SELECT`.',
        sections: [
          {
            heading: 'Why Engineers Avoid SELECT * in Application Code',
            body: [
              '`SELECT *` is handy when peeking at a tiny table in `psql`, but in production apps it fetches unused columns (like huge `TEXT` descriptions or `JSONB` blobs), wastes network bandwidth, and can break code expecting fixed column positions.',
              'Naming explicit columns makes queries **self-documenting, faster, and eligible for Index-Only Scans** later.',
            ],
            codeBlocks: [
              {
                title: 'Explicit columns, math expressions & aliases',
                language: 'sql',
                runnable: true,
                code: `SELECT
    dish_name AS item,
    price_usd AS base_price,
    ROUND(price_usd * 1.08, 2) AS price_with_tax
FROM menu_items;`,
                explanation:
                  '`AS` creates a temporary display name (*alias*) in the result only — it never renames the column inside the table.',
                expectedOutput: `item              | base_price | price_with_tax
------------------+------------+---------------
Margherita Pizza  |      14.00 |          15.12
Spicy Ramen       |      16.00 |          17.28
Paneer Tikka Bowl |      15.00 |          16.20`,
              },
            ],
          },
          {
            heading: 'Written Order vs. Actual Run Order',
            body: [
              'We **write** `SELECT` first, but PostgreSQL **executes** `FROM` first, then `WHERE`, then `SELECT`, then `ORDER BY`, then `LIMIT`.',
              'That explains a classic error: you **cannot** use an alias created in `SELECT` inside `WHERE` (it does not exist yet!), but you **can** use it inside `ORDER BY` (which runs after `SELECT`).',
            ],
          },
        ],
        exercise: {
          prompt: 'Why does `SELECT price_usd * 1.08 AS taxed FROM menu_items WHERE taxed > 15;` fail in PostgreSQL?',
          options: [
            'AS cannot be used with multiplication',
            'WHERE runs before SELECT, so the alias taxed does not exist yet',
            'PostgreSQL does not support decimal math',
            'Aliases only work with text columns',
          ],
          answer: 'WHERE runs before SELECT, so the alias taxed does not exist yet',
          explanation: 'Repeat the expression in `WHERE` (`price_usd * 1.08 > 15`) or wrap it inside a CTE/subquery.',
        },
        toolbox: ['SELECT', 'AS (Alias)', 'ROUND()', 'Run Order vs Written Order'],
      },
      {
        id: 'pg-distinct-and-distinct-on',
        title: 'Removing Duplicates: DISTINCT & DISTINCT ON',
        subtitle: 'Unique lists and PostgreSQL’s killer "latest row per group" shortcut',
        readTimeMinutes: 7,
        storyHook:
          'Ops asks two questions: (1) “Which unique cities have ByteBite restaurants?” and (2) “Show me the **single most recent order** for each customer.” Regular `DISTINCT` solves #1 — and PostgreSQL’s exclusive **`DISTINCT ON`** solves #2 in 4 lines!',
        sections: [
          {
            heading: 'Standard DISTINCT Across One or Multiple Columns',
            body: [
              '`DISTINCT` removes duplicate rows based on **all** columns listed after it. Writing `SELECT DISTINCT city, cuisine FROM restaurants` returns unique `(city, cuisine)` pairs.',
            ],
            codeBlocks: [
              {
                title: 'Unique cities and city-cuisine combinations',
                language: 'sql',
                runnable: true,
                code: `SELECT DISTINCT city
FROM restaurants
ORDER BY city ASC;

SELECT DISTINCT city, cuisine
FROM restaurants
ORDER BY city, cuisine;`,
                explanation:
                  'Notice how `DISTINCT` considers `NULL` equal to `NULL` — multiple NULL cities collapse into a single NULL row.',
              },
            ],
          },
          {
            heading: 'PostgreSQL Superpower: DISTINCT ON',
            body: [
              '`DISTINCT ON (customer_id)` keeps **only the first row** for each `customer_id` based on your `ORDER BY`. Combined with `created_at DESC`, it fetches every customer’s latest order with zero window functions or subqueries!',
            ],
            codeBlocks: [
              {
                title: 'Fetch each customer’s latest ByteBite order',
                language: 'sql',
                code: `SELECT DISTINCT ON (customer_id)
    customer_id,
    order_id,
    status,
    total_usd,
    created_at
FROM orders
ORDER BY customer_id, created_at DESC;`,
                explanation:
                  'Rule: the leftmost column(s) in `ORDER BY` **must match** the column(s) inside `DISTINCT ON (...)`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'When using `SELECT DISTINCT ON (customer_id)`, what must appear first in ORDER BY?',
          options: ['created_at DESC', 'customer_id', 'total_usd DESC', 'LIMIT 1'],
          answer: 'customer_id',
          explanation: 'PostgreSQL requires `DISTINCT ON` expressions to match the leftmost `ORDER BY` expressions.',
        },
        toolbox: ['DISTINCT', 'DISTINCT ON', 'Latest row per group'],
      },
      {
        id: 'pg-order-by-nulls',
        title: 'Sorting with ORDER BY, Tie-Breakers & NULLS LAST',
        subtitle: 'Controlling sort direction, multi-column ties, and missing values',
        readTimeMinutes: 6,
        storyHook:
          'You sort ByteBite menu items by `rating DESC` to show the best dishes first — and suddenly three brand-new unrated dishes (`rating = NULL`) sit at the very top of your app! That is PostgreSQL’s default NULL sorting behavior.',
        sections: [
          {
            heading: 'Multi-Column Sorting & Tie-Breakers',
            body: [
              'Always pass a unique column (like `item_id ASC`) as the last tie-breaker when sorting for paginated UIs so tied rows never jump between pages.',
            ],
            codeBlocks: [
              {
                title: 'Sort highest-rated dishes first, pushing unrated to the bottom',
                language: 'sql',
                runnable: true,
                code: `SELECT dish_name, rating, price_usd
FROM menu_items
ORDER BY
    rating DESC NULLS LAST,
    price_usd ASC,
    item_id ASC;`,
                explanation:
                  'In PostgreSQL, `DESC` puts `NULL`s **FIRST** by default, and `ASC` puts `NULL`s **LAST** by default. Explicit `NULLS LAST` makes intent unmistakable.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Interview Gotcha: ASC vs DESC with NULLs',
              text: 'PostgreSQL treats `NULL` as **larger than any non-null value** when sorting. That is why `ORDER BY col DESC` places `NULL` at the top unless you add `NULLS LAST`.',
            },
          },
        ],
        exercise: {
          prompt: 'Which ORDER BY puts highest ratings on top and NULL ratings at the very bottom in PostgreSQL?',
          options: [
            'ORDER BY rating DESC',
            'ORDER BY rating DESC NULLS LAST',
            'ORDER BY rating ASC NULLS FIRST',
            'ORDER BY rating NULLS FIRST',
          ],
          answer: 'ORDER BY rating DESC NULLS LAST',
          explanation: 'Adding `NULLS LAST` overrides PostgreSQL’s default of placing NULLs first on descending sorts.',
        },
        toolbox: ['ORDER BY', 'ASC / DESC', 'NULLS FIRST', 'NULLS LAST', 'Tie-breakers'],
      },
    ],
  },
  {
    id: 'pg-p1-ch3-where',
    track: 'sql',
    numberLabel: 'Phase 1 · Lesson 3',
    title: 'Filtering Rows with WHERE',
    tagline: 'Slice millions of rows accurately using comparisons, logic, patterns, and NULL safety.',
    summary:
      'Master WHERE conditions: comparison operators, AND/OR precedence, IN, BETWEEN, LIKE/ILIKE, regex basics, and three-valued NULL logic.',
    topics: [
      {
        id: 'pg-where-comparisons',
        title: 'Comparisons, AND / OR / NOT & Parentheses',
        subtitle: 'Filtering ByteBite orders without operator-precedence bugs',
        readTimeMinutes: 7,
        visualId: 'pg-where-filter',
        storyHook:
          'A developer writes: `WHERE city = \'Austin\' OR city = \'Seattle\' AND status = \'delivered\'` expecting delivered orders from both cities. Instead, **every canceled Austin order** leaks into the finance report!',
        sections: [
          {
            heading: 'Why AND Runs Before OR',
            body: [
              'Just like multiplication runs before addition in math, **`AND` binds tighter than `OR`**. Always wrap `OR` branches in **parentheses** so PostgreSQL evaluates exactly what you mean.',
              'Toggle the checkboxes in the interactive filter above to watch `WHERE` keep or drop ByteBite orders live.',
            ],
            codeBlocks: [
              {
                title: 'Safe parentheses vs. buggy precedence',
                language: 'sql',
                runnable: true,
                code: `-- CORRECT: delivered orders in either Austin or Seattle
SELECT order_id, city, status, total_usd
FROM orders
WHERE (city = 'Austin' OR city = 'Seattle')
  AND status = 'delivered';

-- Cleaner alternative using IN:
SELECT order_id, city, status, total_usd
FROM orders
WHERE city IN ('Austin', 'Seattle')
  AND status = 'delivered';`,
                explanation:
                  'Using `IN (...)` replaces noisy `OR` chains and removes precedence bugs entirely.',
              },
            ],
          },
          {
            heading: 'Inclusive Ranges with BETWEEN',
            body: [
              '`BETWEEN 20 AND 60` includes **both** `20` and `60`. For timestamps, avoid `BETWEEN \'2026-12-01\' AND \'2026-12-31\'` because it cuts off everything after midnight on Dec 31 — prefer half-open ranges: `>= \'2026-12-01\' AND < \'2027-01-01\'`.',
            ],
          },
        ],
        exercise: {
          prompt: 'Which date filter safely captures every timestamp during December 2026 without missing Dec 31 afternoon?',
          options: [
            "created_at BETWEEN '2026-12-01' AND '2026-12-31'",
            "created_at >= '2026-12-01' AND created_at < '2027-01-01'",
            "created_at = '2026-12'",
            "created_at > '2026-12-01' AND created_at < '2026-12-31'",
          ],
          answer: "created_at >= '2026-12-01' AND created_at < '2027-01-01'",
          explanation: 'A half-open range (`>= start AND < next_month`) includes every microsecond up to `23:59:59.999999` on Dec 31.',
        },
        toolbox: ['WHERE', 'AND / OR / NOT', 'Parentheses', 'IN', 'BETWEEN', 'Half-open date ranges'],
      },
      {
        id: 'pg-where-like-ilike',
        title: 'Pattern Matching: LIKE, ILIKE & Wildcards',
        subtitle: 'Searching dish names and emails with %, _, and case insensitivity',
        readTimeMinutes: 6,
        storyHook:
          'Users type “spicy”, “SPICY”, or “Spicy” into the ByteBite search bar. Standard `LIKE` misses two of the three — PostgreSQL’s **`ILIKE`** catches them all cleanly.',
        sections: [
          {
            heading: 'Wildcard Characters: % and _',
            body: [
              '`%` matches **zero or more** characters of any kind. `_` matches **exactly one** character. Use `ILIKE` for case-insensitive matching in PostgreSQL.',
            ],
            codeBlocks: [
              {
                title: 'Practical LIKE and ILIKE examples',
                language: 'sql',
                runnable: true,
                code: `-- Any dish containing "spicy" (case-insensitive)
SELECT dish_name
FROM menu_items
WHERE dish_name ILIKE '%spicy%';

-- Order codes starting with "BB-" followed by exactly 4 characters
SELECT order_code
FROM orders
WHERE order_code LIKE 'BB-____';`,
                explanation:
                  'Leading wildcards (`%spicy%`) cannot use a normal B-Tree index — for big tables use a trigram GIN index (`pg_trgm`) or Full-Text Search (Phase 3).',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Single Quotes vs. Double Quotes',
              text: 'In PostgreSQL, **single quotes** (`\'Austin\'`) are for text values. **Double quotes** (`"UserEmail"`) are strictly for column/table names. Mixing them up causes errors.',
            },
          },
        ],
        exercise: {
          prompt: 'In `WHERE dish_name LIKE \'_a%\'`, which dish matches?',
          options: ['Apple Pie', 'Tacos', 'Avocado Toast', 'Burger'],
          answer: 'Tacos',
          explanation: '`_` requires exactly one character before `a`, followed by anything (`T` + `a` + `cos`).',
        },
        toolbox: ['LIKE', 'ILIKE', '% wildcard', '_ wildcard', 'Single vs double quotes'],
      },
      {
        id: 'pg-three-valued-null',
        title: 'Understanding NULL & Three-Valued Logic',
        subtitle: 'Why = NULL returns nothing and NOT IN can silently break queries',
        readTimeMinutes: 7,
        storyHook:
          'You want to find ByteBite orders with no promo code applied, so you write `WHERE promo_code = NULL`. Zero rows come back — even though half the table is clearly empty! Welcome to SQL’s **three-valued logic** (`TRUE`, `FALSE`, `UNKNOWN`).',
        sections: [
          {
            heading: 'NULL Means "Unknown", Not Zero or Empty String',
            body: [
              'If Maya’s promo code is unknown (`NULL`) and Liam’s promo code is unknown (`NULL`), are they equal? SQL refuses to guess and returns **`UNKNOWN`**, which `WHERE` treats like `FALSE`.',
              'Always use **`IS NULL`**, **`IS NOT NULL`**, or **`IS DISTINCT FROM`** to compare against NULL safely.',
            ],
            codeBlocks: [
              {
                title: 'Safe NULL checks and COALESCE fallback',
                language: 'sql',
                runnable: true,
                code: `-- Find orders with no promo code
SELECT order_id, COALESCE(promo_code, 'NONE') AS promo_label
FROM orders
WHERE promo_code IS NULL;

-- Safe inequality that includes NULL rows too
SELECT order_id, promo_code
FROM orders
WHERE promo_code IS DISTINCT FROM 'WELCOME10';`,
                explanation:
                  '`COALESCE(promo_code, \'NONE\')` swaps NULL for a clean default string in the query output.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'The Silent NOT IN (NULL) Trap',
              text: '`WHERE id NOT IN (1, 2, NULL)` returns **ZERO rows** because `id <> NULL` is `UNKNOWN`! Always prefer **`NOT EXISTS`** or filter out NULLs inside subqueries.',
            },
          },
        ],
        exercise: {
          prompt: 'What does `COALESCE(NULL, \'NONE\', \'OTHER\')` return in PostgreSQL?',
          options: ['NULL', 'NONE', 'OTHER', 'Error'],
          answer: 'NONE',
          explanation: '`COALESCE` returns the very first non-NULL argument from left to right.',
        },
        toolbox: ['IS NULL', 'IS NOT NULL', 'IS DISTINCT FROM', 'COALESCE()', '3-Valued Logic'],
      },
    ],
  },
  {
    id: 'pg-p1-ch4-pagination',
    track: 'sql',
    numberLabel: 'Phase 1 · Lesson 4',
    title: 'Pagination with LIMIT & OFFSET',
    tagline: 'Serve fast, deterministic app pages instead of dumping 100,000 rows over the network.',
    summary:
      'Master LIMIT, OFFSET, tie-breaker sorting, FETCH FIRST SQL-standard syntax, and keyset (cursor) pagination for large feeds.',
    topics: [
      {
        id: 'pg-limit-offset',
        title: 'LIMIT, OFFSET & Page Math',
        subtitle: 'Building Page 1, Page 2, Page 3 of the ByteBite menu',
        readTimeMinutes: 6,
        visualId: 'pg-pagination',
        storyHook:
          'When a hungry customer opens ByteBite, the mobile app loads **3 dishes per page**, not all 10,000 items. As they scroll, the app asks PostgreSQL for Page 2, then Page 3.',
        sections: [
          {
            heading: 'The Pagination Formula',
            body: [
              '`LIMIT n` sets the maximum rows returned. `OFFSET k` skips the first `k` rows after sorting. For 1-based page numbers: **`OFFSET = (page_number - 1) * page_size`**.',
            ],
            codeBlocks: [
              {
                title: 'Fetch Page 2 (3 dishes per page)',
                language: 'sql',
                runnable: true,
                code: `SELECT item_id, dish_name, price_usd
FROM menu_items
ORDER BY price_usd ASC, item_id ASC
LIMIT 3 OFFSET 3;`,
                explanation:
                  'Page 1 uses `OFFSET 0`, Page 2 uses `OFFSET 3`, Page 3 uses `OFFSET 6`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'With 20 items per page, which clause fetches Page 5?',
          options: ['LIMIT 20 OFFSET 100', 'LIMIT 20 OFFSET 80', 'LIMIT 5 OFFSET 20', 'LIMIT 20 OFFSET 40'],
          answer: 'LIMIT 20 OFFSET 80',
          explanation: '`(5 - 1) * 20 = 80`. Pages 1–4 cover rows 1–80; Page 5 starts at row 81.',
        },
        toolbox: ['LIMIT', 'OFFSET', 'Page Math'],
      },
      {
        id: 'pg-deterministic-tiebreakers',
        title: 'Deterministic Sorting & Missing/Duplicate Rows Bug',
        subtitle: 'Why pagination breaks without a unique tie-breaker column',
        readTimeMinutes: 5,
        storyHook:
          'A QA tester complains: “Truffle Pizza showed up on **both Page 1 and Page 2**, and Caesar Salad completely vanished!” The culprit: sorting only by `price_usd` when five dishes share the same `$14.00` price.',
        sections: [
          {
            heading: 'Always End ORDER BY with a Unique Column',
            body: [
              'Without a unique tie-breaker (like `item_id`), PostgreSQL is free to return tied rows in any order between Page 1 and Page 2.',
              'Appending `, item_id ASC` guarantees a **100% deterministic** order across requests.',
            ],
            codeBlocks: [
              {
                title: 'Stable tie-breaker ordering',
                language: 'sql',
                code: `-- UNSTABLE: tied prices can duplicate or disappear across pages
SELECT item_id, dish_name, price_usd
FROM menu_items
ORDER BY price_usd ASC
LIMIT 10 OFFSET 10;

-- STABLE: unique item_id breaks every tie consistently
SELECT item_id, dish_name, price_usd
FROM menu_items
ORDER BY price_usd ASC, item_id ASC
LIMIT 10 OFFSET 10;`,
                explanation: 'Primary keys like `item_id` are guaranteed unique and indexed.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why should paginated queries include a unique column (like item_id) at the end of ORDER BY?',
          options: [
            'To make rows print in uppercase',
            'To prevent tied rows from repeating or vanishing across pages',
            'Because LIMIT requires two columns',
            'To disable NULL sorting',
          ],
          answer: 'To prevent tied rows from repeating or vanishing across pages',
          explanation: 'A unique tie-breaker enforces a strict total order across separate page requests.',
        },
        toolbox: ['Deterministic ORDER BY', 'Unique tie-breaker'],
      },
      {
        id: 'pg-keyset-pagination',
        title: 'Deep Pagination: Why Keyset (Cursor) Beats OFFSET',
        subtitle: 'Keeping Page 500 just as fast as Page 1',
        readTimeMinutes: 6,
        storyHook:
          'Page 1 of ByteBite’s order history loads in `2 ms`. Page 10,000 (`OFFSET 200000`) takes `1.8 seconds`! Why? Because PostgreSQL still reads and throws away 200,000 rows before giving you 20.',
        sections: [
          {
            heading: 'Cursor / Keyset Pagination Pattern',
            body: [
              'Instead of counting rows to skip with `OFFSET`, remember the last `order_id` the user saw and ask for rows **`WHERE order_id < last_seen_id`**.',
              'With an index on `order_id`, PostgreSQL jumps straight to the next 20 rows in **constant O(log N) time**, whether you are on Page 1 or Page 50,000!',
            ],
            codeBlocks: [
              {
                title: 'Fast keyset pagination on order_id',
                language: 'sql',
                code: `-- Page 1
SELECT order_id, total_usd, created_at
FROM orders
ORDER BY order_id DESC
LIMIT 20;

-- Next page (suppose last row from Page 1 had order_id = 98412)
SELECT order_id, total_usd, created_at
FROM orders
WHERE order_id < 98412
ORDER BY order_id DESC
LIMIT 20;`,
                explanation: 'Used by infinite-scroll feeds at Instagram, Stripe, GitHub, and ByteBite.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why is keyset pagination faster than OFFSET 200000 on a large table?',
          options: [
            'It skips reading discarded rows by jumping via an index',
            'It compresses the result to zip format',
            'It ignores ORDER BY',
            'It turns off WAL logging',
          ],
          answer: 'It skips reading discarded rows by jumping via an index',
          explanation: 'OFFSET still scans and discards skipped rows; keyset jumps directly to the boundary ID using an index.',
        },
        toolbox: ['Keyset / Cursor Pagination', 'Deep OFFSET cost', 'Infinite scroll'],
      },
    ],
  },
  {
    id: 'pg-p1-ch5-dml',
    track: 'sql',
    numberLabel: 'Phase 1 · Lesson 5',
    title: 'Modifying Data: INSERT, UPDATE, DELETE & Upserts',
    tagline: 'Safely create, update, remove, and upsert ByteBite records with RETURNING.',
    summary:
      'Learn single & multi-row INSERT, safe UPDATE/DELETE guardrails, PostgreSQL’s RETURNING clause, and atomic ON CONFLICT upserts.',
    topics: [
      {
        id: 'pg-insert-returning',
        title: 'Single & Multi-Row INSERT with RETURNING',
        subtitle: 'Bulk loading rows fast and getting generated IDs in one round-trip',
        readTimeMinutes: 6,
        storyHook:
          'When a new restaurant joins ByteBite with 25 dishes, sending 25 separate `INSERT` queries wastes 25 network round-trips. A single multi-row `INSERT ... VALUES (...), (...), (...) RETURNING *` finishes in one shot.',
        sections: [
          {
            heading: 'Batch Inserts + RETURNING',
            body: [
              'PostgreSQL lets you attach **`RETURNING`** to any `INSERT`, `UPDATE`, or `DELETE` to immediately get back auto-generated IDs, defaults, and timestamps — no follow-up `SELECT` needed.',
            ],
            codeBlocks: [
              {
                title: 'Multi-row INSERT returning new IDs',
                language: 'sql',
                code: `INSERT INTO menu_items (restaurant_id, dish_name, price_usd)
VALUES
    (1, 'Margherita Pizza', 14.00),
    (1, 'Garlic Breadsticks', 7.50),
    (1, 'Tiramisu Cup', 8.00)
RETURNING item_id, dish_name, price_usd;`,
                explanation: 'All three rows are inserted atomically: either all 3 succeed, or none do.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What does adding `RETURNING item_id` to an INSERT statement do?',
          options: [
            'Deletes the old row',
            'Immediately returns the generated item_id without needing a second SELECT',
            'Rolls back the insert',
            'Creates an index on item_id',
          ],
          answer: 'Immediately returns the generated item_id without needing a second SELECT',
          explanation: '`RETURNING` saves an extra database round-trip and eliminates race conditions.',
        },
        toolbox: ['INSERT', 'Multi-row VALUES', 'RETURNING'],
      },
      {
        id: 'pg-update-delete-safe',
        title: 'Safe UPDATE & DELETE Patterns (Never Wipe a Table)',
        subtitle: 'Dry-run checks, RETURNING, and TRUNCATE vs DELETE',
        readTimeMinutes: 7,
        storyHook:
          'Every senior engineer has a horror story about someone running `DELETE FROM orders;` and forgetting the `WHERE` clause. Build the muscle memory to **always** verify with `SELECT` and wrap risky changes in a transaction.',
        sections: [
          {
            heading: 'The 3-Step Safety Habit',
            body: [
              '1. Run `SELECT * FROM orders WHERE ...` first to verify exact row count. 2. Wrap your `UPDATE`/`DELETE` in `BEGIN; ... RETURNING ...;` so you can inspect the changed rows and **`ROLLBACK`** if anything looks wrong. 3. Only then run `COMMIT;`.',
            ],
            codeBlocks: [
              {
                title: 'Transaction-wrapped safe update',
                language: 'sql',
                code: `BEGIN;

UPDATE menu_items
SET price_usd = ROUND(price_usd * 1.10, 2)
WHERE restaurant_id = 1
RETURNING item_id, dish_name, price_usd;

-- Check the output! Then either:
COMMIT;
-- or ROLLBACK;`,
                explanation: 'PostgreSQL supports transactional DDL and DML — mistakes inside `BEGIN ... ROLLBACK` leave zero trace.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'DELETE vs. TRUNCATE',
              text: '`DELETE` removes rows one by one (respects `WHERE` and fires row triggers). `TRUNCATE TABLE logs;` wipes the **entire table** instantaneously and resets space — use only when you truly want an empty table.',
            },
          },
        ],
        exercise: {
          prompt: 'Which command safely lets you preview changed rows and undo an UPDATE if the row count looks wrong?',
          options: ['TRUNCATE', 'BEGIN ... ROLLBACK', 'DROP TABLE', 'DISTINCT'],
          answer: 'BEGIN ... ROLLBACK',
          explanation: 'Inside a transaction block, you can inspect the `RETURNING` output and undo everything cleanly with `ROLLBACK`.',
        },
        toolbox: ['UPDATE', 'DELETE', 'TRUNCATE', 'BEGIN / COMMIT / ROLLBACK'],
      },
      {
        id: 'pg-dml-upsert',
        title: 'Atomic Upserts: INSERT ... ON CONFLICT',
        subtitle: 'Duplicate-proof signups and loyalty point updates',
        readTimeMinutes: 8,
        visualId: 'pg-upsert',
        storyHook:
          'A customer taps “Sign Up” twice on flaky train Wi-Fi. With a naive `INSERT`, the second request crashes with `duplicate key value violates unique constraint`. PostgreSQL’s **`ON CONFLICT`** handles it gracefully in one atomic step.',
        sections: [
          {
            heading: 'DO NOTHING vs. DO UPDATE',
            body: [
              'Use **`ON CONFLICT (email) DO NOTHING`** to silently skip duplicates (great for idempotent ETL loads). Use **`ON CONFLICT (email) DO UPDATE`** to merge new values into the existing row — referencing the incoming row via **`EXCLUDED`**.',
            ],
            codeBlocks: [
              {
                title: 'Idempotent insert + loyalty point merge',
                language: 'sql',
                code: `-- Skip duplicate silently
INSERT INTO customers (email, full_name)
VALUES ('sam@bytebite.app', 'Sam Lee')
ON CONFLICT (email) DO NOTHING;

-- Or merge points into existing row
INSERT INTO customers (email, full_name, loyalty_points)
VALUES ('maya@bytebite.app', 'Maya Patel', 150)
ON CONFLICT (email)
DO UPDATE SET
    full_name = EXCLUDED.full_name,
    loyalty_points = customers.loyalty_points + EXCLUDED.loyalty_points
RETURNING customer_id, email, loyalty_points;`,
                explanation: '`ON CONFLICT` requires a `UNIQUE` constraint or `PRIMARY KEY` index on `(email)`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'In `ON CONFLICT (email) DO UPDATE`, what does `EXCLUDED.loyalty_points` represent?',
          options: [
            'The old value already stored in the table',
            'The new incoming value you attempted to insert',
            'Zero',
            'Deleted points from prior rows',
          ],
          answer: 'The new incoming value you attempted to insert',
          explanation: '`EXCLUDED` holds the proposed row values from your `VALUES (...)` clause.',
        },
        toolbox: ['ON CONFLICT', 'DO NOTHING', 'DO UPDATE', 'EXCLUDED', 'Idempotency'],
      },
    ],
  },
];
