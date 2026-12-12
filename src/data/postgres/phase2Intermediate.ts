import type { Chapter } from '../../types/curriculum';

export const postgresPhase2Chapters: Chapter[] = [
  {
    id: 'pg-p2-ch6-datatypes',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 6',
    title: 'PostgreSQL Data Types Done Right',
    tagline: 'Pick exact types for money, timestamps, IDs, and text before tables hit millions of rows.',
    summary:
      'Compare numeric types (INTEGER, BIGINT, NUMERIC vs FLOAT), text & dates (TEXT, VARCHAR, TIMESTAMPTZ, INTERVAL), and modern PostgreSQL identifiers (IDENTITY vs SERIAL, UUID).',
    topics: [
      {
        id: 'pg-datatypes-numeric-money',
        title: 'Numbers & Money: INTEGER, BIGINT, NUMERIC vs. FLOAT',
        subtitle: 'Avoiding silent penny rounding errors on ByteBite invoices',
        readTimeMinutes: 7,
        visualId: 'pg-datatypes',
        storyHook:
          'A junior engineer stores ByteBite pizza prices in a `REAL`/`FLOAT` column. Three months later finance reports `$0.01` rounding drift across 40,000 invoices. Binary floating-point math (`0.1 + 0.2 = 0.30000000000000004`) should never touch money.',
        sections: [
          {
            heading: 'Exact vs. Approximate Numbers',
            body: [
              'Use **`NUMERIC(10, 2)`** (or integer cents like `INTEGER price_cents`) for prices, taxes, refunds, and ledger balances. It performs exact base-10 arithmetic.',
              'Use **`INTEGER`** for small counts (quantities) and **`BIGINT`** for table IDs — `INTEGER` maxes out at 2.1 billion, which fast-growing order tables can actually hit!',
            ],
            codeBlocks: [
              {
                title: 'Float bug vs. exact NUMERIC in PostgreSQL',
                language: 'sql',
                code: `SELECT
    (0.1::FLOAT + 0.2::FLOAT) AS float_result,
    (0.1::NUMERIC + 0.2::NUMERIC) AS numeric_result;`,
                expectedOutput: `float_result       | numeric_result
-------------------+---------------
0.30000000000000004| 0.3`,
                explanation: 'Only `NUMERIC` gives exact decimal math for financial reporting.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which type guarantees zero binary rounding errors for ByteBite order totals?',
          options: ['REAL', 'DOUBLE PRECISION', 'NUMERIC(10, 2)', 'FLOAT'],
          answer: 'NUMERIC(10, 2)',
          explanation: '`NUMERIC` stores exact base-10 digits.',
        },
        toolbox: ['NUMERIC(p, s)', 'INTEGER', 'BIGINT', 'Avoid FLOAT for money'],
      },
      {
        id: 'pg-datatypes-text-dates',
        title: 'TEXT, VARCHAR, TIMESTAMPTZ & INTERVAL',
        subtitle: 'Time-zone-safe timestamps and clean delivery-ETA math',
        readTimeMinutes: 7,
        storyHook:
          'A customer in Austin orders at 7:00 PM CST, a driver in Denver checks the app, and an analyst in London runs a daily report. Storing plain `TIMESTAMP` (without time zone) turns every report into a guessing game.',
        sections: [
          {
            heading: 'Why TEXT & TIMESTAMPTZ Are PostgreSQL Defaults',
            body: [
              'In PostgreSQL, `TEXT` and `VARCHAR(n)` share identical storage and speed. Use **`TEXT`** unless business rules require a hard length limit (and add `CHECK (length(col) <= 120)`).',
              'Always store moments in time as **`TIMESTAMPTZ`**. PostgreSQL saves UTC under the hood and converts automatically to the viewer’s time zone. Use **`INTERVAL`** to compute delivery durations like `delivered_at - ordered_at`.',
            ],
            codeBlocks: [
              {
                title: 'Compute average ByteBite delivery time with INTERVAL',
                language: 'sql',
                code: `SELECT
    order_id,
    created_at,
    delivered_at,
    delivered_at - created_at AS delivery_duration
FROM orders
WHERE delivered_at IS NOT NULL
  AND created_at >= NOW() - INTERVAL '7 days';`,
                explanation: '`NOW() - INTERVAL \'7 days\'` is readable, index-friendly, and time-zone safe.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which timestamp type should you use for order created_at columns in global apps?',
          options: ['TIMESTAMP', 'TIMESTAMPTZ', 'DATE', 'TEXT'],
          answer: 'TIMESTAMPTZ',
          explanation: '`TIMESTAMPTZ` normalizes timestamps to UTC internally and handles daylight saving cleanly.',
        },
        toolbox: ['TEXT', 'VARCHAR', 'TIMESTAMPTZ', 'INTERVAL', 'NOW()'],
      },
      {
        id: 'pg-datatypes-ids-booleans',
        title: 'Primary Identifiers: IDENTITY vs. SERIAL vs. UUID',
        subtitle: 'Picking the right key strategy for single DBs and microservices',
        readTimeMinutes: 6,
        storyHook:
          'When you put `order_id=101` in a public URL (`/orders/101`), competitors can guess how many orders ByteBite processes every day just by checking `/orders/102`, `/orders/103`! Engineers solve this with **`BIGINT IDENTITY`** internally and **`UUID`** publicly.',
        sections: [
          {
            heading: 'Modern IDENTITY Over Legacy SERIAL',
            body: [
              '`SERIAL` is PostgreSQL legacy syntax with quirky permission behavior. Prefer SQL-standard **`BIGINT GENERATED ALWAYS AS IDENTITY`** for internal primary keys.',
              'Add a **`UUID DEFAULT gen_random_uuid()`** column for public API IDs or distributed systems where multiple servers generate IDs without coordinating.',
            ],
            codeBlocks: [
              {
                title: 'Best-practice hybrid ID pattern',
                language: 'sql',
                code: `CREATE TABLE orders (
    order_id       BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    public_id      UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
    is_contactless BOOLEAN NOT NULL DEFAULT FALSE
);`,
                explanation: 'Internal joins stay tiny and fast (8-byte BIGINT), while external URLs stay unguessable (UUID).',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which syntax is the modern SQL-standard replacement for SERIAL in PostgreSQL?',
          options: [
            'AUTO_INCREMENT',
            'BIGINT GENERATED ALWAYS AS IDENTITY',
            'NEXT_INT',
            'UNIQUE INT',
          ],
          answer: 'BIGINT GENERATED ALWAYS AS IDENTITY',
          explanation: 'Identity columns follow the SQL standard and prevent accidental manual ID overwrites.',
        },
        toolbox: ['GENERATED ALWAYS AS IDENTITY', 'UUID', 'gen_random_uuid()', 'BOOLEAN'],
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
      'Build airtight schemas with CREATE/ALTER/DROP TABLE, PRIMARY KEY, FOREIGN KEY (and ON DELETE behavior), NOT NULL, UNIQUE, CHECK, and DEFAULT.',
    topics: [
      {
        id: 'pg-ddl-create-alter',
        title: 'CREATE TABLE, ALTER TABLE & Safe Migrations',
        subtitle: 'Building and evolving the ByteBite schema without downtime',
        readTimeMinutes: 7,
        visualId: 'pg-constraints',
        storyHook:
          'ByteBite launches a new feature: “leave at front door” delivery notes. You need to add a column to a live 5-million-row `orders` table **without locking out hungry customers**.',
        sections: [
          {
            heading: 'Zero-Downtime Column Additions in Postgres 11+',
            body: [
              'Adding a nullable column (`ADD COLUMN delivery_note TEXT`) or a column with a **constant `DEFAULT`** (`DEFAULT \'none\'`) is **instantaneous metadata-only** in modern PostgreSQL — it does not rewrite existing rows!',
            ],
            codeBlocks: [
              {
                title: 'Create and safely evolve ByteBite orders',
                language: 'sql',
                code: `CREATE TABLE orders (
    order_id    BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    status      TEXT NOT NULL DEFAULT 'pending',
    total_usd   NUMERIC(10, 2) NOT NULL,
    created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Instant metadata-only change in PostgreSQL 11+
ALTER TABLE orders
ADD COLUMN tip_usd NUMERIC(10, 2) NOT NULL DEFAULT 0.00;`,
                explanation: 'Always avoid `DROP TABLE` in production without backups; prefer `ALTER TABLE` migrations.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Adding a new column with a constant DEFAULT in PostgreSQL 11+ is fast because:',
          options: [
            'It deletes old rows first',
            'It updates metadata without rewriting every existing row',
            'It ignores existing rows',
            'It skips WAL logging',
          ],
          answer: 'It updates metadata without rewriting every existing row',
          explanation: 'PostgreSQL records the default value in the catalog and returns it seamlessly for older rows.',
        },
        toolbox: ['CREATE TABLE', 'ALTER TABLE', 'DEFAULT', 'Zero-downtime DDL'],
      },
      {
        id: 'pg-pk-fk-cascade',
        title: 'PRIMARY KEY, FOREIGN KEY & ON DELETE Rules',
        subtitle: 'Preventing orphan orders and accidental mass deletions',
        readTimeMinutes: 8,
        storyHook:
          'A customer deletes their ByteBite account. What happens to their 50 historical orders? If you pick `ON DELETE CASCADE`, you accidentally wipe out **accounting and tax records**! Choose your `ON DELETE` strategy deliberately.',
        sections: [
          {
            heading: 'Comparing ON DELETE Actions',
            body: [
              '**`RESTRICT` / `NO ACTION`** (safe default): blocks deleting a parent row while child rows still exist.',
              '**`CASCADE`**: deletes child rows automatically (great for `order_items` when a draft `order` is deleted, dangerous for financial records!).',
              '**`SET NULL`**: keeps the order row for revenue history, but clears `customer_id` to `NULL`.',
            ],
            codeBlocks: [
              {
                title: 'Foreign keys matching business rules',
                language: 'sql',
                code: `-- Keep orders for accounting; block deleting customers with orders
ALTER TABLE orders
ADD CONSTRAINT fk_orders_customer
FOREIGN KEY (customer_id) REFERENCES customers(customer_id)
ON DELETE RESTRICT;

-- Delete draft line items automatically if parent order is removed
ALTER TABLE order_items
ADD CONSTRAINT fk_items_order
FOREIGN KEY (order_id) REFERENCES orders(order_id)
ON DELETE CASCADE;`,
                explanation: 'Naming constraints explicitly (`fk_orders_customer`) makes error logs immediately clear.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which ON DELETE rule keeps historical orders safe when someone tries to delete a customer?',
          options: ['ON DELETE CASCADE', 'ON DELETE RESTRICT', 'ON DELETE ALL', 'DROP FOREIGN KEY'],
          answer: 'ON DELETE RESTRICT',
          explanation: '`ON DELETE RESTRICT` refuses to delete the customer row as long as orders still reference it.',
        },
        toolbox: ['PRIMARY KEY', 'FOREIGN KEY', 'ON DELETE RESTRICT', 'ON DELETE CASCADE', 'SET NULL'],
      },
      {
        id: 'pg-check-unique-notnull',
        title: 'CHECK, UNIQUE & Composite Constraints',
        subtitle: 'Stopping negative prices, invalid statuses, and duplicate cart rows',
        readTimeMinutes: 6,
        storyHook:
          'Without a `UNIQUE` constraint on `(order_id, item_id)`, a double-tapped “Add to Cart” creates two separate rows for the same Margherita Pizza inside the same order.',
        sections: [
          {
            heading: 'Multi-Column UNIQUE & CHECK Expressions',
            body: [
              '`UNIQUE (order_id, item_id)` guarantees each dish appears once per order (just increase `quantity`). `CHECK` validates business invariants on every write.',
            ],
            codeBlocks: [
              {
                title: 'CHECK and composite UNIQUE constraints',
                language: 'sql',
                code: `CREATE TABLE order_items (
    order_id   BIGINT NOT NULL REFERENCES orders(order_id),
    item_id    BIGINT NOT NULL REFERENCES menu_items(item_id),
    quantity   INTEGER NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL CHECK (unit_price >= 0),
    PRIMARY KEY (order_id, item_id)
);`,
                explanation: 'A composite `PRIMARY KEY (order_id, item_id)` enforces uniqueness and builds a fast B-Tree index automatically.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which constraint enforces that quantity inside order_items is always at least 1?',
          options: ['NOT NULL', 'UNIQUE', 'CHECK (quantity > 0)', 'DEFAULT 1'],
          answer: 'CHECK (quantity > 0)',
          explanation: '`CHECK` rejects any INSERT or UPDATE where `quantity <= 0`.',
        },
        toolbox: ['CHECK', 'UNIQUE', 'NOT NULL', 'Composite Primary Key'],
      },
    ],
  },
  {
    id: 'pg-p2-ch8-groupby',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 8',
    title: 'Aggregation & Grouping: GROUP BY & HAVING',
    tagline: 'Turn thousands of individual receipts into clear city, restaurant, and daily KPIs.',
    summary:
      'Master COUNT/SUM/AVG/MIN/MAX (and how they treat NULL), GROUP BY rules, WHERE vs HAVING, and PostgreSQL’s FILTER (WHERE ...) clause.',
    topics: [
      {
        id: 'pg-aggregates-null-rules',
        title: 'Aggregate Functions & How They Handle NULL',
        subtitle: 'Why COUNT(*) and COUNT(col) return different answers',
        readTimeMinutes: 6,
        storyHook:
          'You ask PostgreSQL how many ByteBite orders used a promo code. `COUNT(*)` says **500**, while `COUNT(promo_code)` says **142**. Neither is wrong — understanding how aggregates treat `NULL` prevents silent dashboard bugs.',
        sections: [
          {
            heading: 'COUNT(*) vs. COUNT(column) vs. COUNT(DISTINCT)',
            body: [
              '**`COUNT(*)`** counts **every row**, including rows with `NULL`s. **`COUNT(promo_code)`** counts only rows where `promo_code` is **NOT NULL**. **`SUM`, `AVG`, `MIN`, `MAX`** all ignore `NULL` values automatically.',
            ],
            codeBlocks: [
              {
                title: 'Safe summary stats on ByteBite orders',
                language: 'sql',
                runnable: true,
                code: `SELECT
    COUNT(*) AS total_orders,
    COUNT(promo_code) AS orders_with_promo,
    COUNT(DISTINCT customer_id) AS unique_buyers,
    SUM(total_usd) AS gross_revenue,
    ROUND(AVG(total_usd), 2) AS avg_order_value
FROM orders;`,
                explanation: 'Notice `AVG(tip_usd)` ignores NULL tips — use `AVG(COALESCE(tip_usd, 0))` if missing tips mean `$0`!',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which expression counts how many distinct customers placed an order?',
          options: ['COUNT(customer_id)', 'COUNT(*)', 'COUNT(DISTINCT customer_id)', 'SUM(customer_id)'],
          answer: 'COUNT(DISTINCT customer_id)',
          explanation: '`COUNT(DISTINCT ...)` deduplicates customer IDs before counting.',
        },
        toolbox: ['COUNT(*)', 'COUNT(col)', 'COUNT(DISTINCT)', 'SUM / AVG / MIN / MAX'],
      },
      {
        id: 'pg-aggregates-having',
        title: 'GROUP BY & WHERE vs. HAVING',
        subtitle: 'Filtering rows before grouping vs. filtering buckets after grouping',
        readTimeMinutes: 8,
        visualId: 'pg-groupby',
        storyHook:
          'ByteBite’s CEO asks: “Exclude canceled orders, group the rest by city, and show only cities that earned at least **$50**.” That single sentence uses `WHERE`, `GROUP BY`, and `HAVING` together.',
        sections: [
          {
            heading: 'The Golden Rule of GROUP BY',
            body: [
              'Every column in `SELECT` must either be **listed in `GROUP BY`** or wrapped in an **aggregate function** (`SUM`, `COUNT`, `AVG`, etc.).',
              '**`WHERE`** filters individual rows **before** grouping. **`HAVING`** filters entire buckets **after** grouping.',
            ],
            codeBlocks: [
              {
                title: 'City KPI report combining WHERE, GROUP BY & HAVING',
                language: 'sql',
                runnable: true,
                code: `SELECT
    city,
    COUNT(*) AS valid_orders,
    SUM(total_usd) AS revenue
FROM orders
WHERE status <> 'canceled'
GROUP BY city
HAVING SUM(total_usd) >= 50
ORDER BY revenue DESC;`,
                explanation: 'Filtering `canceled` rows early in `WHERE` shrinks the data before grouping even begins.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which clause filters out cities with fewer than 10 total orders?',
          options: [
            'WHERE COUNT(*) >= 10',
            'HAVING COUNT(*) >= 10',
            'GROUP BY COUNT(*) >= 10',
            'ORDER BY COUNT(*) >= 10',
          ],
          answer: 'HAVING COUNT(*) >= 10',
          explanation: 'Aggregates like `COUNT(*)` are computed during grouping, so they must be filtered in `HAVING`.',
        },
        toolbox: ['GROUP BY', 'HAVING', 'WHERE vs HAVING'],
      },
      {
        id: 'pg-filter-clause-pivots',
        title: 'Conditional Aggregates with FILTER (WHERE ...)',
        subtitle: 'PostgreSQL’s cleaner alternative to CASE WHEN inside COUNT/SUM',
        readTimeMinutes: 6,
        storyHook:
          'Ops wants one table showing each city’s total orders, delivered orders, and canceled orders **side by side** — without running three separate queries.',
        sections: [
          {
            heading: 'Pivoting Status Counts Cleanly',
            body: [
              'Instead of verbose `SUM(CASE WHEN status = \'delivered\' THEN 1 ELSE 0 END)`, PostgreSQL supports SQL-standard **`COUNT(*) FILTER (WHERE ...)`**, which reads like plain English.',
            ],
            codeBlocks: [
              {
                title: 'Side-by-side status breakdown per city',
                language: 'sql',
                runnable: true,
                code: `SELECT
    city,
    COUNT(*) AS total_orders,
    COUNT(*) FILTER (WHERE status = 'delivered') AS delivered,
    COUNT(*) FILTER (WHERE status = 'canceled') AS canceled,
    SUM(total_usd) FILTER (WHERE status = 'delivered') AS delivered_revenue
FROM orders
GROUP BY city
ORDER BY total_orders DESC;`,
                explanation: 'You can attach `FILTER (WHERE ...)` to any aggregate function (`COUNT`, `SUM`, `AVG`, `ARRAY_AGG`).',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which PostgreSQL syntax cleanly computes conditional aggregates in one line?',
          options: [
            'COUNT(*) IF status = \'delivered\'',
            'COUNT(*) FILTER (WHERE status = \'delivered\')',
            'COUNT(*) HAVING status = \'delivered\'',
            'COUNT(*) GROUP BY status',
          ],
          answer: 'COUNT(*) FILTER (WHERE status = \'delivered\')',
          explanation: '`FILTER (WHERE ...)` is concise, readable, and avoids repetitive `CASE WHEN` boilerplate.',
        },
        toolbox: ['FILTER (WHERE ...)', 'Conditional counts', 'SQL pivoting'],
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
      'Master INNER, LEFT, RIGHT, FULL OUTER, Anti-Joins, multi-table joins, CROSS JOIN, and Self-Joins without duplicating rows accidentally.',
    topics: [
      {
        id: 'pg-joins-complete',
        title: 'INNER, LEFT, RIGHT & FULL OUTER Joins',
        subtitle: 'Visual Venn intuition for every core join type',
        readTimeMinutes: 9,
        visualId: 'pg-joins',
        storyHook:
          'A **normalized** database splits data cleanly across tables. Joins are the glue that stitches `customers`, `orders`, and `menu_items` back together when you ask real business questions.',
        sections: [
          {
            heading: 'Choosing the Right Join Type',
            body: [
              'Use **`INNER JOIN`** when you want **only matching rows** from both tables. Use **`LEFT JOIN`** when you want **every row from the left table** even if no match exists on the right (missing values appear as `NULL`).',
              '`FULL OUTER JOIN` keeps everything from both sides — handy for reconciling payment processor exports against ByteBite orders.',
            ],
            codeBlocks: [
              {
                title: 'Join customers, orders, and restaurants',
                language: 'sql',
                runnable: true,
                code: `SELECT
    c.full_name,
    o.order_id,
    o.status,
    o.total_usd
FROM customers c
LEFT JOIN orders o
    ON c.customer_id = o.customer_id
ORDER BY c.full_name;`,
                explanation: 'Short aliases (`c`, `o`) prevent ambiguous column errors and keep multi-table queries clean.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which join preserves ALL customers even if they have never placed an order?',
          options: ['INNER JOIN', 'LEFT JOIN', 'CROSS JOIN', 'NATURAL JOIN'],
          answer: 'LEFT JOIN',
          explanation: '`LEFT JOIN` keeps every left-table row and fills unmatched right columns with `NULL`.',
        },
        toolbox: ['INNER JOIN', 'LEFT JOIN', 'RIGHT JOIN', 'FULL OUTER JOIN'],
      },
      {
        id: 'pg-joins-antijoin-traps',
        title: 'Anti-Joins & The ON vs. WHERE Trap',
        subtitle: 'Finding customers with zero orders without breaking LEFT JOIN',
        readTimeMinutes: 7,
        storyHook:
          'You write a `LEFT JOIN` to show every customer and their paid orders from today — add `WHERE o.status = \'paid\'` — and suddenly all non-ordering customers vanish! Putting the filter in `ON` vs. `WHERE` completely changes the meaning.',
        sections: [
          {
            heading: 'LEFT JOIN Anti-Join Pattern',
            body: [
              'To find rows in `customers` with **zero matches** in `orders`, combine `LEFT JOIN` with `WHERE o.order_id IS NULL`.',
              'If instead you want all customers *and* only their *paid* orders, put `AND o.status = \'paid\'` inside the **`ON`** clause — not `WHERE`!',
            ],
            codeBlocks: [
              {
                title: 'Anti-join vs. filtered LEFT JOIN',
                language: 'sql',
                runnable: true,
                code: `-- Customers who have NEVER placed an order
SELECT c.customer_id, c.full_name, c.email
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL;

-- ALL customers + only their paid orders (if any)
SELECT c.full_name, o.order_id, o.total_usd
FROM customers c
LEFT JOIN orders o
    ON c.customer_id = o.customer_id
   AND o.status = 'paid';`,
                explanation: 'Filters in `ON` run *during* matching; filters in `WHERE` run *after* unmatched NULL rows were created.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Where should `o.status = \'paid\'` go if you still want to keep customers with zero orders?',
          options: ['Inside the ON clause', 'Inside the WHERE clause', 'Inside ORDER BY', 'Inside GROUP BY'],
          answer: 'Inside the ON clause',
          explanation: 'Putting the filter in `ON` preserves unmatched left rows with NULL order columns.',
        },
        toolbox: ['Anti-Join', 'ON vs WHERE trap', 'IS NULL'],
      },
      {
        id: 'pg-self-cross-joins',
        title: 'Self-Joins & CROSS JOIN Use Cases',
        subtitle: 'Joining a table to itself and generating date/city grids',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite has a referral program: `customers.referred_by` points to another row inside the **same `customers` table**! A **Self-Join** lets you print every customer alongside the name of the friend who invited them.',
        sections: [
          {
            heading: 'Aliasing the Same Table Twice',
            body: [
              'A Self-Join simply joins `customers c` to `customers r` (referrer). A **`CROSS JOIN`** creates every combination (Cartesian product) — perfect for building a complete `(city × day)` grid before left-joining sales so quiet days show `$0` instead of disappearing.',
            ],
            codeBlocks: [
              {
                title: 'Customer referral Self-Join',
                language: 'sql',
                code: `SELECT
    c.full_name AS customer,
    r.full_name AS referred_by
FROM customers c
LEFT JOIN customers r
    ON c.referred_by = r.customer_id;`,
                explanation: 'Without two distinct aliases (`c` and `r`), PostgreSQL would not know which copy of `customers` you mean.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'When joining a table to itself (Self-Join), what is mandatory?',
          options: ['Two different table aliases', 'A FULL OUTER JOIN', 'A GIN index', 'UNION ALL'],
          answer: 'Two different table aliases',
          explanation: 'Distinct aliases distinguish the two roles of the same table in the query.',
        },
        toolbox: ['Self-Join', 'CROSS JOIN', 'Table aliasing'],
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
      'Compare vertical Set Operations against horizontal Joins, optimize UNION vs UNION ALL, and find overlaps/differences with INTERSECT and EXCEPT.',
    topics: [
      {
        id: 'pg-set-operations',
        title: 'UNION vs. UNION ALL (Speed & Deduplication)',
        subtitle: 'Stacking iOS and Android ByteBite lists safely',
        readTimeMinutes: 6,
        visualId: 'pg-set-ops',
        storyHook:
          'Joins glue tables **side by side** (adding columns). Set operations stack queries **top to bottom** (combining rows). When merging two big event logs, picking `UNION` instead of `UNION ALL` can make a query **5× slower**.',
        sections: [
          {
            heading: 'Column Rules & When to Use UNION ALL',
            body: [
              'Both queries must return the **same number of columns** with compatible types. Output column names always come from the **first** query.',
              '`UNION` deduplicates rows (extra sort/hash cost). **`UNION ALL`** skips deduplication and keeps every row — always default to `UNION ALL` unless you explicitly need duplicates removed.',
            ],
            codeBlocks: [
              {
                title: 'Combine two ByteBite user sources',
                language: 'sql',
                code: `-- Unique email list across iOS & Android
SELECT email FROM ios_users
UNION
SELECT email FROM android_users;

-- Faster when duplicates are acceptable or impossible
SELECT order_id, created_at FROM orders_2025
UNION ALL
SELECT order_id, created_at FROM orders_2026;`,
                explanation: 'Historical partitions like 2025 and 2026 cannot overlap — `UNION ALL` avoids wasted deduplication work.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which operator is faster when combining two non-overlapping order archive tables?',
          options: ['UNION', 'UNION ALL', 'INTERSECT', 'EXCEPT'],
          answer: 'UNION ALL',
          explanation: '`UNION ALL` streams rows directly without spending memory/CPU removing duplicates.',
        },
        toolbox: ['UNION', 'UNION ALL', 'Column compatibility'],
      },
      {
        id: 'pg-intersect-except',
        title: 'INTERSECT & EXCEPT for Data Reconciliation',
        subtitle: 'Spotting overlaps and missing records between two datasets',
        readTimeMinutes: 6,
        storyHook:
          'After migrating ByteBite orders to a new billing service, finance asks: “Which orders exist in our database **but are missing** from Stripe?” **`EXCEPT`** answers that in 3 lines.',
        sections: [
          {
            heading: 'Set Overlap & Difference',
            body: [
              '**`INTERSECT`** returns rows appearing in **both** queries. **`EXCEPT`** returns rows in the **first** query that do **not** appear in the second.',
            ],
            codeBlocks: [
              {
                title: 'Reconcile ByteBite orders vs. payment records',
                language: 'sql',
                code: `-- Orders marked paid in ByteBite but missing in payments table
SELECT order_id FROM orders WHERE status = 'paid'
EXCEPT
SELECT order_id FROM payments;

-- Customers active on BOTH iOS and Android
SELECT customer_id FROM ios_users
INTERSECT
SELECT customer_id FROM android_users;`,
                explanation: 'Remember: order matters in `EXCEPT` (`A EXCEPT B` is not the same as `B EXCEPT A`).',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which query finds customers who use iOS but have NEVER used Android?',
          options: [
            'ios UNION android',
            'ios INTERSECT android',
            'ios EXCEPT android',
            'android EXCEPT ios',
          ],
          answer: 'ios EXCEPT android',
          explanation: '`A EXCEPT B` keeps rows in `A` that do not appear in `B`.',
        },
        toolbox: ['INTERSECT', 'EXCEPT', 'Data reconciliation'],
      },
      {
        id: 'pg-set-ops-sorting',
        title: 'ORDER BY & LIMIT with Set Operations',
        subtitle: 'Sorting the combined result rather than just the first branch',
        readTimeMinutes: 5,
        storyHook:
          'You add `ORDER BY email` to the first query above `UNION` and PostgreSQL throws a syntax error! Learn where `ORDER BY` and parentheses belong.',
        sections: [
          {
            heading: 'Final Sort vs. Per-Branch Limit',
            body: [
              'A bare `ORDER BY` at the very end sorts the **combined result**. To sort/limit each branch *individually* before combining, wrap each branch in **parentheses**.',
            ],
            codeBlocks: [
              {
                title: 'Top 3 newest orders + top 3 largest orders',
                language: 'sql',
                code: `(SELECT order_id, total_usd, 'newest' AS tag FROM orders ORDER BY created_at DESC LIMIT 3)
UNION ALL
(SELECT order_id, total_usd, 'largest' AS tag FROM orders ORDER BY total_usd DESC LIMIT 3)
ORDER BY total_usd DESC;`,
                explanation: 'Parentheses isolate each branch’s `ORDER BY` / `LIMIT`; the outer `ORDER BY` sorts the final 6 rows.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Where do column names come from in the result of a UNION query?',
          options: ['The first SELECT', 'The last SELECT', 'Alphabetical order', 'PostgreSQL randomizes them'],
          answer: 'The first SELECT',
          explanation: 'Always put your desired column aliases in the top `SELECT` branch.',
        },
        toolbox: ['Parenthesized branches', 'Final ORDER BY', 'Top-N UNION'],
      },
    ],
  },
  {
    id: 'pg-p2-ch11-ctes',
    track: 'sql',
    numberLabel: 'Phase 2 · Lesson 11',
    title: 'Subqueries & Common Table Expressions (CTEs)',
    tagline: 'Break complex queries into readable, reusable building blocks.',
    summary:
      'Compare scalar subqueries and EXISTS/NOT EXISTS against WITH CTE chains and recursive CTEs for hierarchical data.',
    topics: [
      {
        id: 'pg-subqueries-exists',
        title: 'Scalar Subqueries & EXISTS vs. IN',
        subtitle: 'Avoiding slow or NULL-broken subqueries',
        readTimeMinutes: 7,
        storyHook:
          'You want every ByteBite customer who has placed at least one order over `$100`. Comparing `EXISTS` vs. `IN` reveals why senior engineers reach for `EXISTS` (and `NOT EXISTS`) first.',
        sections: [
          {
            heading: 'Why EXISTS Short-Circuits Fast',
            body: [
              '`EXISTS (SELECT 1 FROM orders ...)` stops scanning as soon as it finds **a single matching row** for that customer. And unlike `NOT IN`, **`NOT EXISTS`** is 100% immune to the `NULL` trap!',
            ],
            codeBlocks: [
              {
                title: 'High-value customers using EXISTS',
                language: 'sql',
                code: `SELECT c.customer_id, c.full_name
FROM customers c
WHERE EXISTS (
    SELECT 1
    FROM orders o
    WHERE o.customer_id = c.customer_id
      AND o.total_usd > 100
);`,
                explanation: 'Using `SELECT 1` signals to readers that we only care whether a matching row exists.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why is NOT EXISTS safer than NOT IN when filtering against a subquery?',
          options: [
            'NOT IN fails silently if the subquery returns even one NULL',
            'NOT EXISTS skips WHERE clauses',
            'NOT IN only works on integers',
            'NOT EXISTS disables sorting',
          ],
          answer: 'NOT IN fails silently if the subquery returns even one NULL',
          explanation: '`x NOT IN (1, NULL)` evaluates to `UNKNOWN` for every row, returning zero results.',
        },
        toolbox: ['Scalar subquery', 'EXISTS', 'NOT EXISTS', 'Short-circuit evaluation'],
      },
      {
        id: 'pg-subqueries-ctes',
        title: 'Chaining Named Steps with WITH CTEs',
        subtitle: 'Writing SQL your teammates will actually enjoy reading',
        readTimeMinutes: 8,
        visualId: 'pg-cte',
        storyHook:
          'Cramming three nested subqueries inside `FROM (SELECT ... FROM (SELECT ...))` makes code unreadable. A **`WITH` CTE** turns it into three clean steps that read top-to-bottom like English.',
        sections: [
          {
            heading: 'CTE Chaining & Postgres 12+ Inlining',
            body: [
              'Separate multiple CTEs with commas after a single `WITH` keyword. Since PostgreSQL 12, non-recursive CTEs are automatically inlined by the planner unless you explicitly specify `AS MATERIALIZED (...)`.',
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
                explanation: 'Step 1 filters, Step 2 aggregates, Step 3 compares against the average.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Can a second CTE in the same WITH block reference the first CTE?',
          options: ['Yes, directly by name', 'No, never', 'Only with a trigger', 'Only on Tuesday'],
          answer: 'Yes, directly by name',
          explanation: 'Each CTE can query any earlier CTE defined in the same `WITH` list.',
        },
        toolbox: ['WITH (CTE)', 'Chained CTEs', 'MATERIALIZED / NOT MATERIALIZED'],
      },
      {
        id: 'pg-recursive-ctes',
        title: 'Recursive CTEs for Hierarchies & Trees',
        subtitle: 'Walking category trees and generating date series',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite menus have nested categories: `Food -> Asian -> Noodles -> Ramen`. A **`WITH RECURSIVE`** CTE walks arbitrary depth levels in one query — no matter how deep the tree goes!',
        sections: [
          {
            heading: 'Anchor Member + Recursive Member',
            body: [
              'Every recursive CTE has two halves glued by `UNION ALL`: (1) the **anchor query** (starting root rows) and (2) the **recursive query** (joining the next child level until no rows remain).',
            ],
            codeBlocks: [
              {
                title: 'Walk ByteBite category hierarchy',
                language: 'sql',
                code: `WITH RECURSIVE category_tree AS (
    -- Anchor: top-level categories
    SELECT category_id, name, parent_id, 1 AS depth
    FROM categories
    WHERE parent_id IS NULL

    UNION ALL

    -- Recursive step: find children
    SELECT c.category_id, c.name, c.parent_id, ct.depth + 1
    FROM categories c
    JOIN category_tree ct ON c.parent_id = ct.category_id
)
SELECT * FROM category_tree
ORDER BY depth, name;`,
                explanation: 'Always track `depth` (and guard against cycles in dirty data) so recursion terminates cleanly.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which set operator connects the anchor and recursive parts of a WITH RECURSIVE CTE?',
          options: ['INTERSECT', 'EXCEPT', 'UNION ALL (or UNION)', 'CROSS JOIN'],
          answer: 'UNION ALL (or UNION)',
          explanation: 'The recursive term appends newly discovered rows to the working set using `UNION ALL` (or `UNION` to drop duplicates).',
        },
        toolbox: ['WITH RECURSIVE', 'Anchor query', 'Tree traversal'],
      },
    ],
  },
];
