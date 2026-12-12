import type { Chapter } from '../../types/curriculum';

export const postgresPhase1Chapters: Chapter[] = [
  {
    id: 'pg-p1-ch1-intro',
    track: 'sql',
    numberLabel: 'Phase 1 · Lesson 1',
    title: 'Intro to RDBMS & PostgreSQL Architecture',
    tagline: 'Meet ByteBite, relational tables, psql, and how PostgreSQL runs every query.',
    summary:
      'Start from zero: learn why apps use relational databases instead of spreadsheets, explore the ByteBite food-delivery schema, and watch a query travel through PostgreSQL.',
    topics: [
      {
        id: 'pg-what-is-postgres',
        title: 'Why PostgreSQL? Tables, Rows & the ByteBite Scenario',
        subtitle: 'From messy spreadsheets to a rock-solid relational database',
        readTimeMinutes: 7,
        visualId: 'pg-architecture',
        storyHook:
          'Imagine launching **ByteBite**, a food-delivery app. On day one you keep orders in a spreadsheet. By week two, three restaurants update the same order at once, someone accidentally deletes a customer phone number, and Excel crashes at 50,000 rows. That is the exact problem PostgreSQL solves.',
        sections: [
          {
            heading: 'What is a Relational Database (RDBMS)?',
            body: [
              'A **relational database** stores data in structured **tables** (like clean, separate spreadsheet tabs) that link together using unique IDs. Instead of repeating a customer’s name, email, and city on every single order, you store them once in `customers` and reference `customer_id` in `orders`.',
              '**PostgreSQL** is the world’s most respected open-source relational database. It supports strict data integrity, complex analytics, JSON documents, full-text search, and massive production scale — all for free.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy',
              text: 'Think of a restaurant kitchen: `customers` is the loyalty card box, `menu_items` is the printed menu, and `orders` is the ticket rail. Every ticket only writes the customer ID and dish ID — not the customer’s entire home address every time.',
            },
            tablePreview: {
              title: 'ByteBite Core Tables (Our Running Database)',
              columns: ['Table', 'What It Stores', 'Key Column'],
              rows: [
                ['customers', 'Registered hungry users & loyalty points', 'customer_id'],
                ['restaurants', 'Partner kitchens, city & cuisine', 'restaurant_id'],
                ['menu_items', 'Dishes, prices & dietary tags (JSONB later)', 'item_id'],
                ['orders', 'Order status, total amount & timestamps', 'order_id'],
                ['order_items', 'Exact dishes & quantities inside each order', 'order_item_id'],
              ],
              caption: 'We will reuse these exact ByteBite tables from Lesson 1 all the way to Replication & Tuning.',
            },
          },
          {
            heading: 'Your First Connection with psql',
            body: [
              'Developers talk to PostgreSQL through a **client tool**: `psql` (the official fast terminal client), **pgAdmin** (web GUI), or **DBeaver** (desktop GUI). All of them simply send SQL text to PostgreSQL over port `5432`.',
            ],
            codeBlocks: [
              {
                title: 'Connect & check PostgreSQL version',
                language: 'sql',
                code: `-- Inside terminal:
-- psql -U postgres -d bytebite

SELECT version();
SELECT current_database(), current_user;`,
                explanation:
                  'Notice how SQL statements end with a semicolon (`;`). Double dashes (`--`) start a single-line comment.',
                expectedOutput: `current_database | current_user
-----------------+--------------
 bytebite        | postgres`,
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Is SQL the same thing as PostgreSQL?',
            a: 'No! SQL is the **language** you write (like English). PostgreSQL is the **database engine** that reads your SQL, stores your bytes safely on disk, and returns answers fast. MySQL, SQL Server, and SQLite are other engines that also speak SQL.',
          },
          {
            q: 'Why do people say "Postgres" instead of "PostgreSQL"?',
            a: 'Just for speed! They mean the exact same database.',
          },
        ],
        exercise: {
          prompt: 'Which PostgreSQL internal component decides whether to use a fast index or scan the whole table?',
          options: ['Parser', 'Query Planner', 'psql Client', 'WAL File'],
          answer: 'Query Planner',
          explanation:
            'The Parser checks syntax first. Then the **Query Planner** estimates the cheapest way to fetch your rows (e.g., B-Tree index scan vs. sequential scan) before handing the plan to the Executor.',
        },
        toolbox: ['RDBMS', 'PostgreSQL', 'psql', 'Port 5432', 'Parser → Planner → Executor'],
      },
    ],
  },
  {
    id: 'pg-p1-ch2-select',
    track: 'sql',
    numberLabel: 'Phase 1 · Lesson 2',
    title: 'Querying Data: SELECT, DISTINCT & ORDER BY',
    tagline: 'Read only the columns you need, remove duplicates, and sort results cleanly.',
    summary:
      'Master the building blocks of every SQL query: selecting columns, renaming outputs with aliases, deduplicating with DISTINCT, and sorting with ORDER BY.',
    topics: [
      {
        id: 'pg-select-distinct-order',
        title: 'SELECT, Aliases, DISTINCT & ORDER BY',
        subtitle: 'Asking ByteBite clean questions — and learning why run order differs from written order',
        readTimeMinutes: 8,
        visualId: 'pg-select-pipeline',
        storyHook:
          'ByteBite’s ops manager walks up and asks: “Which cities do we deliver to, and what are our most expensive dishes?” You do not need to dump every column of every table — you just need `SELECT`, `DISTINCT`, and `ORDER BY`.',
        sections: [
          {
            heading: 'Pick Specific Columns (Skip SELECT * in Production)',
            body: [
              '`SELECT *` is fine while peeking at a tiny table, but in real apps it wastes network bandwidth and breaks code if a new column is added. Always name the columns you want.',
              'Use `AS` to give a column a cleaner label in the output — this is called an **alias**.',
            ],
            codeBlocks: [
              {
                title: 'Select specific columns with readable aliases',
                language: 'sql',
                runnable: true,
                code: `SELECT
    dish_name AS item,
    price_usd AS price
FROM menu_items;`,
                explanation:
                  'Aliases rename columns only in the query result — the underlying table column names stay untouched.',
                expectedOutput: `item               | price
-------------------+-------
 Margherita Pizza  | 14.00
 Spicy Ramen       | 16.00
 Paneer Tikka Bowl | 15.00`,
              },
            ],
          },
          {
            heading: 'Remove Duplicates with DISTINCT & Sort with ORDER BY',
            body: [
              'If 400 restaurants are in Austin, `SELECT city FROM restaurants` prints “Austin” 400 times. Adding `DISTINCT` collapses duplicates into one row per unique value.',
              '`ORDER BY` sorts ascending (`ASC`, the default) or descending (`DESC`). You can also sort by multiple columns — for example, city alphabetically, then highest price first.',
            ],
            codeBlocks: [
              {
                title: 'Unique cities and most expensive dishes first',
                language: 'sql',
                runnable: true,
                code: `SELECT DISTINCT city
FROM restaurants
ORDER BY city ASC;

SELECT dish_name, price_usd
FROM menu_items
ORDER BY price_usd DESC, dish_name ASC;`,
                explanation:
                  'PostgreSQL sorts by `price_usd DESC` first. Whenever two dishes tie on price, it breaks the tie with `dish_name ASC`.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'PostgreSQL Treats NULLs Specially When Sorting',
              text: 'In PostgreSQL, `ORDER BY price_usd DESC` puts `NULL` values **first** by default! Use `NULLS LAST` whenever you want missing values pushed to the bottom.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Can I use a column alias inside ORDER BY?',
            a: 'Yes! Because PostgreSQL runs `SELECT` **before** `ORDER BY`, the alias already exists by the time sorting happens.',
          },
          {
            q: 'Does SQL care about uppercase vs lowercase keywords?',
            a: 'Keywords like `SELECT` and `from` are case-insensitive. Developers uppercase SQL keywords purely so queries are easy to scan.',
          },
        ],
        exercise: {
          prompt: 'Which query correctly puts the highest-priced dishes at the top and any NULL prices at the very bottom?',
          options: [
            'ORDER BY price_usd DESC',
            'ORDER BY price_usd DESC NULLS LAST',
            'ORDER BY price_usd ASC NULLS FIRST',
            'DISTINCT price_usd DESC',
          ],
          answer: 'ORDER BY price_usd DESC NULLS LAST',
          explanation:
            'PostgreSQL sorts NULLs first on DESC sorts unless you explicitly add `NULLS LAST`.',
        },
        toolbox: ['SELECT', 'AS (alias)', 'DISTINCT', 'ORDER BY', 'ASC / DESC', 'NULLS LAST'],
      },
    ],
  },
  {
    id: 'pg-p1-ch3-where',
    track: 'sql',
    numberLabel: 'Phase 1 · Lesson 3',
    title: 'Filtering Rows with WHERE',
    tagline: 'Slice millions of rows down to the exact orders you care about.',
    summary:
      'Use comparison operators, AND/OR/NOT, IN, BETWEEN, LIKE/ILIKE, and IS NULL safely without falling into common NULL traps.',
    topics: [
      {
        id: 'pg-where-operators-null',
        title: 'WHERE, Logical Ops, LIKE/ILIKE & The NULL Trap',
        subtitle: 'Precision filtering on ByteBite orders and menus',
        readTimeMinutes: 9,
        visualId: 'pg-where-filter',
        storyHook:
          'Support gets a Slack alert: “Find every delivered ByteBite order over $25 where no promo code was used, plus any dish whose name contains ‘spicy’ (capital or lowercase).” This is daily bread-and-butter SQL.',
        sections: [
          {
            heading: 'Comparisons, AND / OR / NOT, IN & BETWEEN',
            body: [
              'Toggle the checkboxes in the interactive filter above to watch `WHERE` keep or drop ByteBite orders live. When combining `AND` and `OR`, **always use parentheses** — because `AND` runs before `OR`.',
              'Use `IN (...)` instead of chaining five `OR` checks, and `BETWEEN low AND high` for inclusive ranges (both endpoints are included!).',
            ],
            codeBlocks: [
              {
                title: 'Real-world ByteBite filtering patterns',
                language: 'sql',
                runnable: true,
                code: `SELECT order_id, customer_id, city, total_usd
FROM orders
WHERE status = 'delivered'
  AND city IN ('Austin', 'Seattle')
  AND total_usd BETWEEN 20 AND 60
  AND promo_code IS NULL;`,
                explanation:
                  'PostgreSQL evaluates each row independently. Only rows satisfying ALL four conditions survive.',
              },
            ],
          },
          {
            heading: 'Pattern Matching: LIKE vs PostgreSQL’s ILIKE',
            body: [
              'Use `%` to match zero or more characters and `_` to match exactly one character. `LIKE` is case-sensitive (`\'Spicy%\'` will not match `\'spicy\'`). PostgreSQL gives you **`ILIKE`** for effortless case-insensitive search.',
            ],
            codeBlocks: [
              {
                title: 'Case-insensitive dish search with ILIKE',
                language: 'sql',
                runnable: true,
                code: `SELECT dish_name, price_usd
FROM menu_items
WHERE dish_name ILIKE '%spicy%';`,
                explanation:
                  'Matches "Spicy Ramen", "Extra spicy wings", and "SPICY TOFU" without wrapping the column in `LOWER()`.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'The #1 Beginner Bug: `= NULL` Returns Nothing!',
              text: '`NULL` means “unknown,” not zero or empty string. Asking `promo_code = NULL` evaluates to UNKNOWN, so zero rows match. Always write **`IS NULL`** or **`IS NOT NULL`**.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Is BETWEEN 20 AND 60 inclusive of 20 and 60?',
            a: 'Yes! It behaves exactly like `total_usd >= 20 AND total_usd <= 60`.',
          },
          {
            q: 'What is the difference between single quotes and double quotes in PostgreSQL?',
            a: 'Single quotes (`\'Austin\'`) are for **text values**. Double quotes (`"OrderID"`) are for **column or table names** (identifiers). Never wrap string values in double quotes!',
          },
        ],
        exercise: {
          prompt: 'Which WHERE clause finds orders with NO promo code applied?',
          options: [
            'WHERE promo_code = NULL',
            'WHERE promo_code == NULL',
            'WHERE promo_code IS NULL',
            "WHERE promo_code = 'NULL'",
          ],
          answer: 'WHERE promo_code IS NULL',
          explanation:
            'NULL represents an unknown/missing value. Only `IS NULL` (or `IS NOT NULL`) tests for it correctly.',
        },
        toolbox: ['WHERE', 'AND / OR / NOT', 'IN', 'BETWEEN', 'LIKE / ILIKE', 'IS NULL'],
      },
    ],
  },
  {
    id: 'pg-p1-ch4-pagination',
    track: 'sql',
    numberLabel: 'Phase 1 · Lesson 4',
    title: 'Pagination with LIMIT & OFFSET',
    tagline: 'Send clean pages of results instead of crashing your app with 100,000 rows.',
    summary:
      'Learn how to slice sorted results into app pages with LIMIT and OFFSET, plus why deterministic ORDER BY matters.',
    topics: [
      {
        id: 'pg-limit-offset',
        title: 'LIMIT, OFFSET & Deterministic Paging',
        subtitle: 'Building Page 1, Page 2, Page 3 of the ByteBite menu',
        readTimeMinutes: 6,
        visualId: 'pg-pagination',
        storyHook:
          'When a hungry user opens ByteBite, the mobile app shows **3 dishes per page**, not all 10,000 menu items at once. As they scroll, the app asks PostgreSQL for Page 2, then Page 3.',
        sections: [
          {
            heading: 'How LIMIT and OFFSET Work Together',
            body: [
              '`LIMIT n` caps how many rows PostgreSQL returns. `OFFSET k` skips the first `k` rows before counting.',
              'The formula for page numbers starting at 1 is: **`OFFSET = (page_number - 1) * page_size`**.',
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
                  'Notice the tie-breaker `item_id ASC`! Without a unique column in `ORDER BY`, rows with the same price can appear twice across pages or vanish completely.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Production Performance Note',
              text: '`OFFSET 50000` still forces PostgreSQL to read and throw away 50,000 rows. For very large feeds, senior engineers switch to **keyset pagination** (`WHERE item_id > last_seen_id ORDER BY item_id LIMIT 20`).',
            },
          },
        ],
        exercise: {
          prompt: 'You show 10 items per page. Which LIMIT/OFFSET fetches Page 4?',
          options: [
            'LIMIT 10 OFFSET 40',
            'LIMIT 10 OFFSET 30',
            'LIMIT 40 OFFSET 10',
            'LIMIT 10 OFFSET 4',
          ],
          answer: 'LIMIT 10 OFFSET 30',
          explanation: 'Using `(page - 1) * page_size`: `(4 - 1) * 10 = 30`. Pages 1–3 hold rows 1–30, so Page 4 skips 30 and returns rows 31–40.',
        },
        toolbox: ['LIMIT', 'OFFSET', 'Tie-breaker ORDER BY', 'Keyset pagination'],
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
      'Master DML statements, PostgreSQL’s handy RETURNING clause, and atomic upserts with INSERT ... ON CONFLICT DO UPDATE.',
    topics: [
      {
        id: 'pg-dml-upsert',
        title: 'INSERT, UPDATE, DELETE, RETURNING & ON CONFLICT',
        subtitle: 'Safe writes and duplicate-proof upserts in PostgreSQL',
        readTimeMinutes: 9,
        visualId: 'pg-upsert',
        storyHook:
          'A customer signs up on ByteBite — or retries the signup button twice on bad Wi-Fi. With a naive `INSERT`, the second request crashes with a duplicate-key error. PostgreSQL’s **`ON CONFLICT`** handles it cleanly in one atomic query.',
        sections: [
          {
            heading: 'INSERT, UPDATE & DELETE with Safe Guardrails',
            body: [
              'Always preview your `WHERE` clause with a `SELECT` before running `UPDATE` or `DELETE` in production! Forgetting `WHERE` updates or wipes **every row** in the table.',
              'PostgreSQL’s **`RETURNING`** clause hands back the newly inserted/updated rows immediately — saving you an extra round-trip `SELECT`.',
            ],
            codeBlocks: [
              {
                title: 'Insert, update, and delete with RETURNING',
                language: 'sql',
                code: `-- 1. Insert a new customer and get the auto-generated ID back
INSERT INTO customers (email, full_name, loyalty_points)
VALUES ('sam@bytebite.app', 'Sam Lee', 100)
RETURNING customer_id, email, loyalty_points;

-- 2. Update only Sam's row
UPDATE customers
SET loyalty_points = loyalty_points + 50
WHERE email = 'sam@bytebite.app'
RETURNING customer_id, loyalty_points;

-- 3. Delete safely with WHERE
DELETE FROM customers
WHERE email = 'test-bot@bytebite.app'
RETURNING email;`,
                explanation:
                  '`RETURNING` works on `INSERT`, `UPDATE`, and `DELETE` — a superpower PostgreSQL developers love.',
              },
            ],
          },
          {
            heading: 'Atomic Upserts: INSERT ... ON CONFLICT DO UPDATE',
            body: [
              '“Upsert” means: **insert if new, update if it already exists**. In PostgreSQL, `EXCLUDED` refers to the row you *tried* to insert.',
            ],
            codeBlocks: [
              {
                title: 'Upsert customer loyalty points without duplicates',
                language: 'sql',
                code: `INSERT INTO customers (email, full_name, loyalty_points)
VALUES ('maya@bytebite.app', 'Maya Patel', 150)
ON CONFLICT (email)
DO UPDATE SET
    full_name = EXCLUDED.full_name,
    loyalty_points = customers.loyalty_points + EXCLUDED.loyalty_points
RETURNING customer_id, email, loyalty_points;`,
                explanation:
                  'If `maya@bytebite.app` is new, she gets 150 points. If she already exists, PostgreSQL adds 150 to her existing balance — atomically, with zero race conditions.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Verify Your Unique Constraint Exists',
              text: '`ON CONFLICT (email)` requires a `UNIQUE` constraint or `PRIMARY KEY` index on `email`. Otherwise PostgreSQL will tell you there is no unique constraint matching the specification.',
            },
          },
        ],
        exercise: {
          prompt: 'In an INSERT ... ON CONFLICT DO UPDATE statement, what does the keyword EXCLUDED refer to?',
          options: [
            'Rows that were deleted earlier',
            'The incoming row values that conflicted with an existing row',
            'Columns blocked by permissions',
            'NULL columns skipped during insert',
          ],
          answer: 'The incoming row values that conflicted with an existing row',
          explanation:
            '`EXCLUDED.col` gives you the new value you tried to insert so you can either overwrite or add it to the existing `table.col`.',
        },
        toolbox: ['INSERT', 'UPDATE', 'DELETE', 'RETURNING', 'ON CONFLICT DO UPDATE', 'EXCLUDED'],
      },
    ],
  },
];
