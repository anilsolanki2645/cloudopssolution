import type { Chapter } from '../../types/curriculum';

export const postgresPhase2Chapters: Chapter[] = [
  {
    id: 'pg-p2-ch6-datatypes',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 6',
    title: 'PostgreSQL Data Types Done Right',
    tagline: 'Choose exact types for money, timestamps, IDs, and text before your table hits millions of rows.',
    summary:
      'Learn why PostgreSQL engineers pick NUMERIC for money, TIMESTAMPTZ for dates, BIGINT IDENTITY for IDs, TEXT for strings, and UUID for public identifiers.',
    topics: [
      {
        id: 'pg-datatypes-guide',
        title: 'Numbers, Text, Dates, Booleans & UUIDs',
        subtitle: 'Avoiding silent rounding bugs and timezone nightmares on ByteBite',
        readTimeMinutes: 8,
        visualId: 'pg-datatypes',
        storyHook:
          'A junior developer stores ByteBite pizza prices in a `FLOAT` column. By month three, finance discovers `$0.01` rounding discrepancies across 40,000 invoices. Picking the right PostgreSQL type on day one prevents years of painful migrations.',
        sections: [
          {
            heading: 'Modern PostgreSQL Type Recommendations',
            body: [
              'Always store money in **`NUMERIC(10, 2)`** (or integer cents like `INTEGER price_cents`) — never `FLOAT` or `REAL`. Binary floating point cannot represent `0.10` or `0.20` exactly.',
              'Always store timestamps in **`TIMESTAMPTZ`** (`timestamp with time zone`). PostgreSQL converts it to UTC internally and displays it properly for users in Austin, London, or Mumbai.',
            ],
            codeBlocks: [
              {
                title: 'Clean ByteBite column types',
                language: 'sql',
                code: `CREATE TABLE menu_items (
    item_id        BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    public_id      UUID DEFAULT gen_random_uuid() UNIQUE,
    dish_name      TEXT NOT NULL,
    price_usd      NUMERIC(10, 2) NOT NULL,
    is_vegetarian  BOOLEAN NOT NULL DEFAULT FALSE,
    created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW()
);`,
                explanation:
                  '`GENERATED ALWAYS AS IDENTITY` is the modern SQL-standard replacement for legacy `SERIAL`.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'TEXT vs VARCHAR(255) in PostgreSQL',
              text: 'Unlike some databases, `TEXT` and `VARCHAR(n)` have **zero performance difference** in PostgreSQL. Use `TEXT` for flexibility — and add a `CHECK (length(dish_name) <= 120)` only when business logic requires a hard cap.',
            },
          },
        ],
        exercise: {
          prompt: 'Which data type should you choose for storing ByteBite order totals (money)?',
          options: ['REAL', 'DOUBLE PRECISION', 'NUMERIC(10, 2)', 'TEXT'],
          answer: 'NUMERIC(10, 2)',
          explanation: '`NUMERIC(10, 2)` performs exact base-10 arithmetic, preventing floating-point penny rounding errors.',
        },
        toolbox: ['NUMERIC', 'BIGINT IDENTITY', 'TEXT', 'TIMESTAMPTZ', 'UUID', 'BOOLEAN'],
      },
    ],
  },
  {
    id: 'pg-p2-ch7-constraints',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 7',
    title: 'DDL & Constraints: Protecting Data Integrity',
    tagline: 'Let PostgreSQL enforce the rules automatically — even when app code has a bug.',
    summary:
      'Use CREATE/ALTER/DROP TABLE with PRIMARY KEY, FOREIGN KEY, UNIQUE, NOT NULL, CHECK, and DEFAULT so bad data never enters ByteBite.',
    topics: [
      {
        id: 'pg-ddl-constraints',
        title: 'CREATE TABLE, ALTER TABLE & Integrity Constraints',
        subtitle: 'Building guardrails directly into the ByteBite schema',
        readTimeMinutes: 9,
        visualId: 'pg-constraints',
        storyHook:
          'A mobile app update accidentally submits an order for `-$15.00` attached to a non-existent `customer_id = 9999`. If your database only trusts frontend validation, corrupted rows slip straight in. Constraints turn PostgreSQL into an unbypassable bouncer.',
        sections: [
          {
            heading: 'The Six Essential Constraints',
            body: [
              'Combine `PRIMARY KEY` (unique + not null identifier), `FOREIGN KEY` (guarantees parent row exists), `UNIQUE` (no duplicate emails), `NOT NULL` (required field), `CHECK` (custom rule like `total_usd > 0`), and `DEFAULT` (fallback value).',
            ],
            codeBlocks: [
              {
                title: 'Full ByteBite orders table with guardrails',
                language: 'sql',
                code: `CREATE TABLE orders (
    order_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id  BIGINT NOT NULL REFERENCES customers(customer_id) ON DELETE RESTRICT,
    status       TEXT NOT NULL DEFAULT 'pending'
                 CHECK (status IN ('pending', 'paid', 'delivered', 'canceled')),
    total_usd    NUMERIC(10, 2) NOT NULL CHECK (total_usd > 0),
    created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Evolve the table later with ALTER TABLE
ALTER TABLE orders
ADD COLUMN delivery_note TEXT;`,
                explanation:
                  '`ON DELETE RESTRICT` prevents accidentally deleting a customer who still has historical orders!',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which constraint prevents a negative price from being inserted into menu_items?',
          options: ['UNIQUE', 'FOREIGN KEY', 'CHECK (price_usd > 0)', 'DEFAULT 0'],
          answer: 'CHECK (price_usd > 0)',
          explanation: '`CHECK` validates any custom boolean expression before allowing an INSERT or UPDATE.',
        },
        toolbox: ['CREATE TABLE', 'ALTER TABLE', 'PRIMARY KEY', 'FOREIGN KEY', 'CHECK', 'UNIQUE'],
      },
    ],
  },
  {
    id: 'pg-p2-ch8-groupby',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 8',
    title: 'Aggregation & Grouping: GROUP BY & HAVING',
    tagline: 'Turn thousands of individual receipts into clear city and restaurant KPIs.',
    summary:
      'Summarize ByteBite data with COUNT, SUM, AVG, MIN, MAX, GROUP BY, and HAVING — and learn the difference between WHERE and HAVING.',
    topics: [
      {
        id: 'pg-aggregates-having',
        title: 'Aggregates, GROUP BY, HAVING & FILTER',
        subtitle: 'Answering executive revenue questions in one clean query',
        readTimeMinutes: 9,
        visualId: 'pg-groupby',
        storyHook:
          'ByteBite’s CEO asks: “Show me every city with at least $50 in delivered sales, along with total orders and average ticket size.” You cannot answer that by eyeballing rows — you group them into city buckets.',
        sections: [
          {
            heading: 'WHERE vs. HAVING (The Classic Interview Question)',
            body: [
              '**`WHERE`** filters **individual rows before** grouping happens. **`HAVING`** filters the **grouped buckets after** `SUM()`, `COUNT()`, or `AVG()` has been calculated.',
              'PostgreSQL also gives you the super clean **`FILTER (WHERE ...)`** clause to compute conditional counts without messy `CASE WHEN` statements!',
            ],
            codeBlocks: [
              {
                title: 'City revenue report with HAVING + PostgreSQL FILTER',
                language: 'sql',
                runnable: true,
                code: `SELECT
    city,
    COUNT(*) AS total_orders,
    COUNT(*) FILTER (WHERE status = 'delivered') AS delivered_orders,
    SUM(total_usd) AS revenue,
    ROUND(AVG(total_usd), 2) AS avg_ticket
FROM orders
WHERE status <> 'canceled'
GROUP BY city
HAVING SUM(total_usd) >= 50
ORDER BY revenue DESC;`,
                explanation:
                  'Notice how every non-aggregated column in `SELECT` (`city`) appears in `GROUP BY`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which clause correctly filters out cities with fewer than 10 total orders?',
          options: [
            'WHERE COUNT(*) >= 10',
            'HAVING COUNT(*) >= 10',
            'GROUP BY COUNT(*) >= 10',
            'ORDER BY COUNT(*) >= 10',
          ],
          answer: 'HAVING COUNT(*) >= 10',
          explanation: 'Aggregate functions like `COUNT(*)` are evaluated during grouping, so you must filter them with `HAVING` — not `WHERE`.',
        },
        toolbox: ['COUNT / SUM / AVG', 'GROUP BY', 'HAVING', 'FILTER (WHERE ...)'],
      },
    ],
  },
  {
    id: 'pg-p2-ch9-joins',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 9',
    title: 'Combining Tables with SQL Joins',
    tagline: 'Reconnect ByteBite customers, orders, restaurants, and dishes effortlessly.',
    summary:
      'Master INNER, LEFT, RIGHT, FULL OUTER, CROSS, and Self-Joins with live Venn diagram intuition and real NULL-handling patterns.',
    topics: [
      {
        id: 'pg-joins-complete',
        title: 'INNER, LEFT, RIGHT, FULL OUTER & Self-Joins',
        subtitle: 'Choosing the exact join that matches your business question',
        readTimeMinutes: 10,
        visualId: 'pg-joins',
        storyHook:
          'Marketing wants a list of **all ByteBite customers who signed up but never placed an order** so they can send a `$10 off` coupon. An `INNER JOIN` completely hides those customers! That is why choosing the right join matters.',
        sections: [
          {
            heading: 'Matching Tables with ON + Anti-Join Pattern',
            body: [
              'Always qualify column names with short table aliases (`c.customer_id`, `o.order_id`) so your query stays readable and avoids ambiguous column errors.',
              'To find unmatched rows (like customers with zero orders), do a **`LEFT JOIN ... WHERE o.order_id IS NULL`** — known as an **anti-join**.',
            ],
            codeBlocks: [
              {
                title: 'Find customers who have never ordered (LEFT JOIN Anti-Join)',
                language: 'sql',
                runnable: true,
                code: `SELECT
    c.customer_id,
    c.full_name,
    c.email
FROM customers c
LEFT JOIN orders o
    ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL;`,
                explanation:
                  'Customers with zero matching orders get `NULL` for every `o.*` column, so `WHERE o.order_id IS NULL` isolates them cleanly.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Putting a Right-Table Filter in WHERE Breaks LEFT JOIN',
              text: 'If you write `LEFT JOIN orders o ON ... WHERE o.status = \'paid\'`, any customer with zero orders has `o.status = NULL` and gets dropped! Put right-table filters inside the **`ON`** clause when you want to keep unmatched left rows.',
            },
          },
        ],
        exercise: {
          prompt: 'Which join keeps ALL rows from customers even if they have zero matching rows in orders?',
          options: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'CROSS JOIN'],
          answer: 'LEFT JOIN',
          explanation: '`LEFT JOIN` preserves every row from the left table (`customers`) and fills unmatched right-side columns with `NULL`.',
        },
        toolbox: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL OUTER JOIN', 'Self-Join', 'Anti-Join'],
      },
    ],
  },
  {
    id: 'pg-p2-ch10-set-ops',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 10',
    title: 'Set Operations: UNION, INTERSECT & EXCEPT',
    tagline: 'Stack or compare two result sets vertically like Venn math.',
    summary:
      'Combine customer lists across iOS and Android with UNION/UNION ALL, find overlaps with INTERSECT, and spot differences with EXCEPT.',
    topics: [
      {
        id: 'pg-set-operations',
        title: 'UNION, UNION ALL, INTERSECT & EXCEPT',
        subtitle: 'Vertical row combinations vs. horizontal joins',
        readTimeMinutes: 7,
        visualId: 'pg-set-ops',
        storyHook:
          'While `JOIN` glues tables **side by side** (adding columns), **Set Operations** stack two queries **top to bottom** (adding/comparing rows). Great for comparing ByteBite’s iOS users against Android users.',
        sections: [
          {
            heading: 'UNION vs UNION ALL Performance Rule',
            body: [
              '`UNION` removes duplicate rows (which requires sorting/hashing behind the scenes). **`UNION ALL`** keeps every row and is noticeably faster — use `UNION ALL` whenever duplicates are fine or impossible.',
              'Both queries must return the **same number of columns** with compatible data types.',
            ],
            codeBlocks: [
              {
                title: 'Compare iOS and Android ByteBite customer lists',
                language: 'sql',
                code: `-- Users on BOTH platforms
SELECT email FROM ios_users
INTERSECT
SELECT email FROM android_users;

-- Users ONLY on iOS
SELECT email FROM ios_users
EXCEPT
SELECT email FROM android_users;`,
                explanation:
                  '`INTERSECT` finds shared rows; `EXCEPT` subtracts the second query from the first.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which set operator is fastest when combining two lists where you do NOT need duplicate removal?',
          options: ['UNION', 'UNION ALL', 'INTERSECT', 'EXCEPT'],
          answer: 'UNION ALL',
          explanation: '`UNION ALL` skips the expensive deduplication step and simply appends the rows.',
        },
        toolbox: ['UNION', 'UNION ALL', 'INTERSECT', 'EXCEPT'],
      },
    ],
  },
  {
    id: 'pg-p2-ch11-ctes',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 11',
    title: 'Subqueries & Common Table Expressions (CTEs)',
    tagline: 'Break terrifying 80-line queries into crystal-clear named building blocks.',
    summary:
      'Compare scalar subqueries and EXISTS against readable WITH CTE chains — plus an intro to recursive CTEs.',
    topics: [
      {
        id: 'pg-subqueries-ctes',
        title: 'Subqueries, EXISTS & WITH CTE Pipelines',
        subtitle: 'Writing SQL your teammates will actually enjoy reading',
        readTimeMinutes: 10,
        visualId: 'pg-cte',
        storyHook:
          'You need to find ByteBite cities whose total delivered revenue is above the average city revenue. Cramming three nested subqueries inside `FROM (SELECT ... FROM (SELECT ...))` makes code unreadable. A **`WITH` CTE** turns it into three clean steps.',
        sections: [
          {
            heading: 'Chaining Named Steps with WITH',
            body: [
              'A **CTE (Common Table Expression)** defines a temporary named result set right at the top of your query. You can chain multiple CTEs separated by commas, each referencing the previous one.',
              'In PostgreSQL 12+, the Query Planner can inline non-recursive CTEs automatically for full speed (or you can add `MATERIALIZED` if you want it computed once).',
            ],
            codeBlocks: [
              {
                title: 'Above-average ByteBite cities using chained CTEs',
                language: 'sql',
                runnable: true,
                code: `WITH paid_orders AS (
    SELECT city, total_usd
    FROM orders
    WHERE status = 'delivered'
),
city_totals AS (
    SELECT city, SUM(total_usd) AS revenue
    FROM paid_orders
    GROUP BY city
)
SELECT city, revenue
FROM city_totals
WHERE revenue > (SELECT AVG(revenue) FROM city_totals)
ORDER BY revenue DESC;`,
                explanation:
                  'Read it like a story: (1) filter paid orders, (2) sum by city, (3) keep cities beating the average.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which keyword starts a Common Table Expression (CTE) in PostgreSQL?',
          options: ['CTE', 'TEMP', 'WITH', 'DEFINE'],
          answer: 'WITH',
          explanation: 'Every CTE begins with `WITH cte_name AS (SELECT ...)`.',
        },
        toolbox: ['WITH (CTE)', 'Subqueries', 'EXISTS', 'MATERIALIZED', 'Recursive CTEs'],
      },
    ],
  },
];
