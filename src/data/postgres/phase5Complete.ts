import type { Chapter } from '../../types/curriculum';

export const postgresPhase5Chapters: Chapter[] = [
  {
    id: 'pg-p5-ch23-functions',
    track: 'sql',
    numberLabel: 'Phase 5 · Lesson 23',
    title: 'Conditional Logic & Essential Built-in Functions',
    tagline: 'Daily SQL tools you will use in almost every real-world query.',
    summary:
      'Master CASE WHEN, NULLIF, GREATEST/LEAST, string formatting & STRING_AGG, and date/time tools including DATE_TRUNC, EXTRACT, AGE, and generate_series().',
    topics: [
      {
        id: 'pg-case-nullif-greatest',
        title: 'CASE WHEN, NULLIF, GREATEST & LEAST',
        subtitle: 'If/else branching and division-by-zero protection inside SQL',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite wants to tag every order as `Small` (< $20), `Medium` ($20–$50), or `Large` (> $50) — and safely compute conversion rates without crashing on `division by zero`!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              '• **`CASE WHEN ... THEN ... ELSE ... END`** is SQL’s `if / else if / else`.',
              '• **`NULLIF(a, b)`** returns `NULL` if `a = b` (classic trick: `total / NULLIF(count, 0)` avoids division-by-zero crashes!).',
              '• **`GREATEST(...)` / `LEAST(...)`** picks the highest or lowest value across multiple columns on the same row.',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Bucket orders by size and calculate safe averages:'],
            codeBlocks: [
              {
                title: 'CASE WHEN bucketing + safe NULLIF division',
                language: 'sql',
                runnable: true,
                code: `SELECT
    order_id,
    total_usd,
    CASE
        WHEN total_usd < 20  THEN 'Small'
        WHEN total_usd <= 50 THEN 'Medium'
        ELSE 'Large'
    END AS order_tier,
    GREATEST(total_usd - 5, 0) AS after_5_coupon,
    delivered_usd / NULLIF(total_orders, 0) AS safe_avg
FROM orders;`,
                explanation: 'SQL stops at the **first** matching `WHEN` branch, so order your conditions cleanly.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which expression prevents a division-by-zero error when `total_orders` is 0?',
          options: ['revenue / NULLIF(total_orders, 0)', 'revenue / COALESCE(total_orders, 0)', 'revenue / 0', 'CASE total_orders'],
          answer: 'revenue / NULLIF(total_orders, 0)',
          explanation: '`NULLIF(0, 0)` returns `NULL`, and dividing by `NULL` safely yields `NULL` instead of crashing.',
        },
        toolbox: ['CASE WHEN', 'NULLIF()', 'GREATEST()', 'LEAST()'],
      },
      {
        id: 'pg-string-functions',
        title: 'String Functions: TRIM, SPLIT_PART, REPLACE & STRING_AGG',
        subtitle: 'Cleaning messy user input and combining rows into comma-separated lists',
        readTimeMinutes: 7,
        storyHook:
          'Users sign up with `"  Maya@ByteBite.App  "` (extra spaces and mixed casing). Cleaning text inside SQL keeps dashboards and joins consistent.',
        sections: [
          {
            heading: '1. Essential String Tools',
            body: [
              '• **`TRIM()` / `LOWER()` / `UPPER()`:** Strip stray spaces and normalize casing.',
              '• **`SUBSTRING()` / `SPLIT_PART(str, delim, n)`:** Extract domain names or parts of delimited text.',
              '• **`REPLACE()` / `CONCAT_WS()`:** Swap characters or join columns skipping `NULL`s.',
              '• **`STRING_AGG(col, \', \' ORDER BY col)`:** Roll multiple rows into one readable list!',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Normalize emails and list every dish inside an order on one line:'],
            codeBlocks: [
              {
                title: 'Clean emails & aggregate dish names',
                language: 'sql',
                code: `SELECT
    LOWER(TRIM(email)) AS clean_email,
    SPLIT_PART(LOWER(TRIM(email)), '@', 2) AS email_domain
FROM customers;

SELECT
    order_id,
    STRING_AGG(dish_name, ', ' ORDER BY dish_name) AS items_list
FROM order_items oi
JOIN menu_items m ON oi.item_id = m.item_id
GROUP BY order_id;`,
                explanation: '`STRING_AGG` is PostgreSQL’s clean replacement for `GROUP_CONCAT`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which PostgreSQL aggregate joins multiple rows of dish names into a single comma-separated string?',
          options: ['STRING_AGG()', 'CONCAT()', 'SPLIT_PART()', 'TRIM()'],
          answer: 'STRING_AGG()',
          explanation: '`STRING_AGG(dish_name, \', \')` combines grouped text values into one delimited string.',
        },
        toolbox: ['TRIM / LOWER', 'SPLIT_PART', 'CONCAT_WS', 'STRING_AGG'],
      },
      {
        id: 'pg-date-generate-series',
        title: 'Date Functions & generate_series() (Filling Missing Days)',
        subtitle: 'Grouping by month/week and eliminating gaps on revenue charts',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite had zero orders on Dec 3, so `GROUP BY order_day` skips Dec 3 completely — distorting your line chart! **`generate_series()`** creates every calendar day so Dec 3 shows `$0`.',
        sections: [
          {
            heading: '1. Essential Date/Time Tools',
            body: [
              '• **`DATE_TRUNC(\'month\', ts)`:** Rounds a timestamp down to the start of the hour/day/week/month.',
              '• **`EXTRACT(HOUR FROM ts)`:** Pulls a single part (year, month, day of week, hour).',
              '• **`TO_CHAR(ts, \'YYYY-MM\')`:** Formats dates cleanly for display.',
              '• **`generate_series(start, stop, step)`:** Generates a continuous list of dates or integers!',
            ],
          },
          {
            heading: '2. Step-by-Step Example',
            body: ['Build a gapless 7-day revenue chart:'],
            codeBlocks: [
              {
                title: 'Gapless daily chart with generate_series()',
                language: 'sql',
                code: `WITH calendar AS (
    SELECT generate_series(
        CURRENT_DATE - 6,
        CURRENT_DATE,
        INTERVAL '1 day'
    )::DATE AS day
)
SELECT
    c.day,
    COALESCE(SUM(o.total_usd), 0) AS revenue
FROM calendar c
LEFT JOIN orders o
    ON DATE_TRUNC('day', o.created_at)::DATE = c.day
GROUP BY c.day
ORDER BY c.day;`,
                explanation: '`LEFT JOIN` onto `generate_series()` guarantees every single day appears — even zero-order days!',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which function rounds `2026-12-18 14:35:00` down to `2026-12-01 00:00:00`?',
          options: ["DATE_TRUNC('month', ts)", "EXTRACT(MONTH FROM ts)", "AGE(ts)", "NOW()"],
          answer: "DATE_TRUNC('month', ts)",
          explanation: '`DATE_TRUNC` truncates a timestamp to the start of the specified unit.',
        },
        toolbox: ['DATE_TRUNC()', 'EXTRACT()', 'AGE()', 'TO_CHAR()', 'generate_series()'],
      },
    ],
  },
  {
    id: 'pg-p5-ch24-normalization',
    track: 'sql',
    numberLabel: 'Phase 5 · Lesson 24',
    title: 'Database Design & Normalization (1NF, 2NF, 3NF)',
    tagline: 'Design clean tables that never suffer duplicate data or weird update bugs.',
    summary:
      'Step through 1NF, 2NF, and 3NF, learn 1:1 / 1:N / M:N relationship modeling, and know when controlled denormalization makes sense.',
    topics: [
      {
        id: 'pg-norm-1nf-2nf-3nf',
        title: 'Normalization Explained: 1NF, 2NF & 3NF',
        subtitle: 'Turning one messy spreadsheet into clean relational tables',
        readTimeMinutes: 9,
        visualId: 'pg-normalization',
        storyHook:
          'Putting `"Pizza, Ramen, Soda"` inside a single `dishes` cell makes it impossible to count how many Pizzas sold this month. Normalization fixes that cleanly.',
        sections: [
          {
            heading: '1. Simple Definitions (The 3 Normal Forms)',
            body: [
              '• **1NF (First Normal Form):** Every cell holds **one atomic value** — no comma-separated lists or repeating columns (`dish1, dish2, dish3`).',
              '• **2NF (Second Normal Form):** In tables with a composite key, every non-key column must depend on the **entire** primary key (not just half of it).',
              '• **3NF (Third Normal Form):** Non-key columns must **not depend on other non-key columns** (e.g., `city_tax_rate` depends on `city_id`, not `order_id` — move it to a `cities` table!).',
            ],
          },
          {
            heading: '2. Famous Summary',
            body: ['“Every non-key column depends on **the key** (1NF), **the whole key** (2NF), and **nothing but the key** (3NF).”'],
          },
        ],
        exercise: {
          prompt: 'Storing `"Pizza, Ramen"` inside a single `dishes` column violates which normal form?',
          options: ['1NF', '2NF', '3NF', 'None'],
          answer: '1NF',
          explanation: 'First Normal Form requires atomic (single) values per cell.',
        },
        toolbox: ['1NF', '2NF', '3NF', 'Atomic values', 'Transitive dependency'],
      },
      {
        id: 'pg-relationships-1n-mn',
        title: 'Modeling Relationships: 1:1, 1:N & M:N Junction Tables',
        subtitle: 'Connecting orders to multiple dishes cleanly',
        readTimeMinutes: 7,
        storyHook:
          'One ByteBite order contains **many** dishes, and one dish appears in **many** orders. How do you store a many-to-many (`M:N`) relationship in tables?',
        sections: [
          {
            heading: '1. The Three Relationship Types',
            body: [
              '• **1:1 (One-to-One):** Put the `FOREIGN KEY` + `UNIQUE` constraint on one side (e.g., `users` ↔ `user_profiles`).',
              '• **1:N (One-to-Many):** Put the `FOREIGN KEY` on the **“many”** side (e.g., `orders.customer_id → customers.customer_id`).',
              '• **M:N (Many-to-Many):** Create a **junction (bridge) table** (`order_items`) holding both foreign keys plus extra fields like `quantity` and `unit_price`.',
            ],
            codeBlocks: [
              {
                title: 'M:N junction table (orders ↔ menu_items)',
                language: 'sql',
                code: `CREATE TABLE order_items (
    order_id   BIGINT NOT NULL REFERENCES orders(order_id),
    item_id    BIGINT NOT NULL REFERENCES menu_items(item_id),
    quantity   INT NOT NULL CHECK (quantity > 0),
    unit_price NUMERIC(10, 2) NOT NULL,
    PRIMARY KEY (order_id, item_id)
);`,
                explanation: 'Saving `unit_price` inside `order_items` preserves historical prices even if menu prices change later!',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'How do you model a Many-to-Many (M:N) relationship between orders and menu_items?',
          options: [
            'Create a junction/bridge table (order_items) referencing both IDs',
            'Put comma-separated IDs inside orders',
            'Duplicate the orders table 10 times',
            'Use a single BOOLEAN column',
          ],
          answer: 'Create a junction/bridge table (order_items) referencing both IDs',
          explanation: 'A bridge table splits one M:N relationship into two clean 1:N relationships.',
        },
        toolbox: ['1:1', '1:N', 'M:N', 'Junction table'],
      },
      {
        id: 'pg-denormalization',
        title: 'When to Denormalize (OLTP vs. OLAP Analytics)',
        subtitle: 'Trading a little storage for huge read speed intentionally',
        readTimeMinutes: 6,
        storyHook:
          '3NF is perfect for transactional apps (`OLTP`), but analytics dashboards (`OLAP`) often hate joining 12 tables for every chart.',
        sections: [
          {
            heading: '1. Simple Rule',
            body: [
              'Start **normalized (3NF)** as your single source of truth. **Denormalize deliberately** only when proven by `EXPLAIN ANALYZE` — for example, caching `total_usd` on `orders`, storing historical `unit_price` on `order_items`, or building a **Materialized View** for BI reporting.',
            ],
          },
        ],
        exercise: {
          prompt: 'Why do engineers copy `unit_price` into `order_items` even though `menu_items` already has `price_usd`?',
          options: [
            'So future menu price edits do not overwrite historical order receipts',
            'Because JOINs are forbidden on NUMERIC columns',
            'To bypass PRIMARY KEYs',
            'To make backups bigger',
          ],
          answer: 'So future menu price edits do not overwrite historical order receipts',
          explanation: 'Point-in-time historical snapshots are essential for accurate accounting.',
        },
        toolbox: ['Denormalization', 'OLTP vs OLAP', 'Historical snapshots'],
      },
    ],
  },
  {
    id: 'pg-p5-ch25-special-types',
    track: 'sql',
    numberLabel: 'Phase 5 · Lesson 25',
    title: 'PostgreSQL Special Types: Arrays, ENUMs & Ranges',
    tagline: 'Leverage PostgreSQL’s rich built-in types beyond standard SQL.',
    summary:
      'Use TEXT[] arrays with ANY()/UNNEST(), custom ENUM/DOMAIN types, and Range types (TSTZRANGE) with exclusion constraints to prevent double-bookings.',
    topics: [
      {
        id: 'pg-arrays',
        title: 'Arrays: TEXT[], ANY(), UNNEST() & ARRAY_AGG()',
        subtitle: 'Storing compact tag lists natively with GIN index support',
        readTimeMinutes: 7,
        storyHook:
          'Each dish on ByteBite carries short tags like `{\'{vegan, spicy}\'}`. PostgreSQL supports native **typed arrays** — plus GIN indexes for instant tag filtering!',
        sections: [
          {
            heading: '1. Simple Definition & Operations',
            body: [
              'Use `\'vegan\' = ANY(tags)` to check membership, `UNNEST(tags)` to expand an array into rows, and `ARRAY_AGG(col)` to collect rows back into an array.',
            ],
            codeBlocks: [
              {
                title: 'Filter and expand PostgreSQL arrays',
                language: 'sql',
                code: `-- Find all vegan dishes
SELECT dish_name, tags
FROM menu_items
WHERE 'vegan' = ANY(tags);

-- Turn arrays into rows to count tag frequency
SELECT tag, COUNT(*)
FROM menu_items, UNNEST(tags) AS tag
GROUP BY tag;`,
                explanation: 'Note: PostgreSQL arrays are **1-indexed** (`tags[1]` is the first element, not `tags[0]`).',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which expression checks whether the string \'vegan\' exists inside a TEXT[] array column named tags?',
          options: ["'vegan' = ANY(tags)", "'vegan' LIKE tags", "tags == 'vegan'", "tags IS 'vegan'"],
          answer: "'vegan' = ANY(tags)",
          explanation: '`value = ANY(array_col)` is PostgreSQL’s native array membership test.',
        },
        toolbox: ['TEXT[]', 'ANY()', 'UNNEST()', 'ARRAY_AGG()'],
      },
      {
        id: 'pg-enum-domain',
        title: 'Custom Types: ENUM vs. Lookup Table & DOMAIN',
        subtitle: 'Reusable validated types across multiple tables',
        readTimeMinutes: 6,
        storyHook:
          'Instead of copy-pasting the same `CHECK (email ~ \'@\')` across 15 tables, define one reusable **`DOMAIN`** — or choose cleanly between `ENUM` and a lookup table.',
        sections: [
          {
            heading: '1. When to Use ENUM vs. CHECK / Lookup Table',
            body: [
              '• **`ENUM`:** Great for values that almost never change (e.g., `day_of_week`, `order_status` — note: removing an ENUM value is hard!).',
              '• **Lookup table + FK:** Best when business admins need to add/rename/disable values frequently.',
              '• **`DOMAIN`:** Wraps an existing type with a reusable `CHECK` rule (e.g., `positive_money`).',
            ],
            codeBlocks: [
              {
                title: 'Create reusable ENUM and DOMAIN types',
                language: 'sql',
                code: `CREATE TYPE order_status AS ENUM ('pending', 'paid', 'delivered', 'canceled');

CREATE DOMAIN positive_money AS NUMERIC(10, 2)
    CHECK (VALUE >= 0);`,
                explanation: 'Now every table can declare `total_usd positive_money` cleanly.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'When should you prefer a lookup table over a PostgreSQL ENUM?',
          options: [
            'When allowed values change, get renamed, or get removed frequently',
            'When values never change',
            'When you want zero tables',
            'Never',
          ],
          answer: 'When allowed values change, get renamed, or get removed frequently',
          explanation: 'Adding ENUM values is easy, but deleting/reordering them in production is difficult.',
        },
        toolbox: ['ENUM', 'DOMAIN', 'Lookup table tradeoff'],
      },
      {
        id: 'pg-range-exclusion',
        title: 'Range Types & Exclusion Constraints (No Double-Booking)',
        subtitle: 'Mathematically preventing overlapping reservations in PostgreSQL',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite partners allow customers to book **dining tables**. How do you stop two guests from booking Table #5 from `7:00–8:30 PM` and `8:00–9:30 PM` at the exact same millisecond?',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'PostgreSQL has built-in **Range Types** (`TSTZRANGE`, `DATERANGE`, `INT4RANGE`). Combined with an **`EXCLUDE USING GiST`** constraint, PostgreSQL **guarantees zero overlapping intervals** even under heavy concurrency!',
            ],
            codeBlocks: [
              {
                title: 'Prevent overlapping table reservations',
                language: 'sql',
                code: `CREATE EXTENSION IF NOT EXISTS btree_gist;

CREATE TABLE reservations (
    res_id     BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    table_id   BIGINT NOT NULL,
    slot       TSTZRANGE NOT NULL,
    EXCLUDE USING GiST (
        table_id WITH =,
        slot WITH &&
    )
);`,
                explanation: '`&&` means “overlaps.” No application-level race condition can ever double-book a table!',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which PostgreSQL constraint prevents two reservations for the same table from having overlapping time ranges?',
          options: ['EXCLUDE USING GiST', 'UNIQUE', 'NOT NULL', 'DEFAULT'],
          answer: 'EXCLUDE USING GiST',
          explanation: 'Exclusion constraints enforce non-overlap (`&&`) atomically at the database level.',
        },
        toolbox: ['TSTZRANGE', 'EXCLUDE USING GiST', '&& overlaps'],
      },
    ],
  },
  {
    id: 'pg-p5-ch26-advanced-querying',
    track: 'sql',
    numberLabel: 'Phase 5 · Lesson 26',
    title: 'Advanced Querying: LATERAL, ROLLUP & Extra Window Fns',
    tagline: 'Senior-level SQL patterns asked frequently in interviews.',
    summary:
      'Master LATERAL joins (per-row subqueries), GROUPING SETS / ROLLUP / CUBE subtotals, and NTILE / FIRST_VALUE / LAST_VALUE / PERCENT_RANK.',
    topics: [
      {
        id: 'pg-lateral-joins',
        title: 'LATERAL Joins (Correlated Top-N Per Row)',
        subtitle: 'A cleaner way to say “for each restaurant, fetch its 3 latest orders”',
        readTimeMinutes: 7,
        storyHook:
          'You want **every ByteBite restaurant alongside its 3 most recent orders**. Normal subqueries in `FROM` cannot reference `r.restaurant_id` — adding **`LATERAL`** unlocks that superpower!',
        sections: [
          {
            heading: '1. Simple Definition',
            body: [
              'A **`LATERAL`** subquery works like a **per-row `for` loop** inside SQL: the subquery on the right can reference columns from the table on the left!',
            ],
            codeBlocks: [
              {
                title: 'Each restaurant + its 3 newest orders',
                language: 'sql',
                code: `SELECT r.name, latest.order_id, latest.total_usd
FROM restaurants r
CROSS JOIN LATERAL (
    SELECT o.order_id, o.total_usd
    FROM orders o
    WHERE o.restaurant_id = r.restaurant_id
    ORDER BY o.created_at DESC
    LIMIT 3
) AS latest;`,
                explanation: 'Use `LEFT JOIN LATERAL (...) ON TRUE` if you also want restaurants that currently have 0 orders.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What special capability does the LATERAL keyword give a subquery in FROM/JOIN?',
          options: [
            'It can reference columns from preceding tables in the same FROM clause',
            'It disables indexes',
            'It runs on a separate server',
            'It sorts alphabetically',
          ],
          answer: 'It can reference columns from preceding tables in the same FROM clause',
          explanation: 'Think of `LATERAL` as a correlated subquery that can return multiple rows and columns.',
        },
        toolbox: ['LATERAL join', 'Top-N per group', 'LEFT JOIN LATERAL ... ON TRUE'],
      },
      {
        id: 'pg-rollup-cube',
        title: 'GROUPING SETS, ROLLUP & CUBE (Subtotals in One Query)',
        subtitle: 'Generating row totals and grand totals without UNION ALL',
        readTimeMinutes: 7,
        storyHook:
          'Finance wants city totals, city+status totals, **and** a grand total at the bottom — all in one table without gluing three `GROUP BY` queries with `UNION ALL`.',
        sections: [
          {
            heading: '1. Simple Definitions',
            body: [
              '• **`ROLLUP (city, status)`:** Computes subtotals `(city, status)`, `(city)`, and grand total `()`.',
              '• **`CUBE (city, status)`:** Computes **every combination**: `(city, status)`, `(city)`, `(status)`, and `()`.',
              '• **`GROUPING SETS`:** Lets you specify the exact combinations you want.',
            ],
            codeBlocks: [
              {
                title: 'Revenue subtotals + grand total with ROLLUP',
                language: 'sql',
                code: `SELECT
    COALESCE(city, 'ALL CITIES') AS city,
    COALESCE(status, 'ALL STATUSES') AS status,
    SUM(total_usd) AS revenue
FROM orders
GROUP BY ROLLUP (city, status)
ORDER BY city, status;`,
                explanation: 'Subtotal rows use `NULL` for rolled-up columns — wrap with `COALESCE` or check `GROUPING(col) = 1`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which grouping extension generates subtotals for EVERY possible combination of columns?',
          options: ['CUBE', 'ROLLUP', 'LIMIT', 'DISTINCT'],
          answer: 'CUBE',
          explanation: '`CUBE(a, b)` emits `(a,b)`, `(a)`, `(b)`, and `()` grand total.',
        },
        toolbox: ['ROLLUP', 'CUBE', 'GROUPING SETS', 'GROUPING()'],
      },
      {
        id: 'pg-extra-window-fns',
        title: 'Extra Window Functions: NTILE, FIRST_VALUE, LAST_VALUE & PERCENT_RANK',
        subtitle: 'Quartiles, percentile rankings, and the LAST_VALUE frame trap',
        readTimeMinutes: 7,
        storyHook:
          'Marketing wants to split ByteBite customers into **4 equal spending quartiles** (Bronze, Silver, Gold, Platinum). `NTILE(4)` does it in one line!',
        sections: [
          {
            heading: '1. Quick Definitions',
            body: [
              '• **`NTILE(4)`:** Splits rows into 4 roughly equal buckets (`1..4`).',
              '• **`PERCENT_RANK()`:** Relative rank from `0.0` to `1.0`.',
              '• **`FIRST_VALUE()` / `LAST_VALUE()`:** First or last value inside the current window frame.',
            ],
            codeBlocks: [
              {
                title: 'Customer spending quartiles + avoiding LAST_VALUE trap',
                language: 'sql',
                code: `SELECT
    customer_id,
    total_spent,
    NTILE(4) OVER (ORDER BY total_spent DESC) AS quartile,
    LAST_VALUE(total_spent) OVER (
        ORDER BY total_spent
        ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
    ) AS highest_spender
FROM customer_totals;`,
                explanation: 'Without `UNBOUNDED FOLLOWING`, `LAST_VALUE()` stops at the current row — the #1 window function trap!',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which frame clause is needed so `LAST_VALUE()` actually returns the true last row of the partition?',
          options: [
            'ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING',
            'LIMIT 1',
            'GROUP BY ALL',
            'ORDER BY NULLS FIRST',
          ],
          answer: 'ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING',
          explanation: 'The default frame ends at `CURRENT ROW`, so `LAST_VALUE()` otherwise just echoes the current row.',
        },
        toolbox: ['NTILE()', 'PERCENT_RANK()', 'FIRST_VALUE()', 'LAST_VALUE()'],
      },
    ],
  },
  {
    id: 'pg-p5-ch27-tuning',
    track: 'sql',
    numberLabel: 'Phase 5 · Lesson 27',
    title: 'Bulk Loading, Tuning & XID Wraparound',
    tagline: 'Load millions of rows per second and tune PostgreSQL’s core memory settings.',
    summary:
      'Master COPY/\\copy bulk loading, key postgresql.conf memory knobs (shared_buffers, work_mem, effective_cache_size, max_connections), REINDEX/pg_repack, and XID wraparound.',
    topics: [
      {
        id: 'pg-copy-bulk-load',
        title: 'Fast Bulk Loading with COPY & \\copy',
        subtitle: 'Loading 1 million CSV rows in seconds instead of hours',
        readTimeMinutes: 6,
        storyHook:
          'Sending 1 million individual `INSERT` statements over Python takes 20 minutes. **`COPY`** streams the CSV directly into PostgreSQL in **3 seconds**!',
        sections: [
          {
            heading: '1. COPY (Server) vs. \\copy (Client)',
            body: [
              '• **`COPY`:** Runs on the **database server** reading server-local files (fastest, needs superuser/file permissions).',
              '• **`\\copy`:** Runs inside **`psql` on your laptop** streaming your local CSV to the remote DB (works with managed cloud DBs like RDS/Neon!).',
            ],
            codeBlocks: [
              {
                title: 'Fast CSV import and export in psql',
                language: 'sql',
                code: `-- Load local CSV into ByteBite orders
\\copy orders (customer_id, city, status, total_usd) FROM 'orders.csv' WITH (FORMAT csv, HEADER true);

-- Export query results to local CSV
\\copy (SELECT * FROM orders WHERE status = 'delivered') TO 'delivered.csv' WITH (FORMAT csv, HEADER true);`,
                explanation: 'After bulk loads, always run `ANALYZE table_name;` so planner stats are fresh.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which command loads a CSV sitting on YOUR laptop into a managed cloud PostgreSQL database?',
          options: ['\\copy (psql client-side)', 'COPY (server-side)', 'TRUNCATE', 'EXPLAIN'],
          answer: '\\copy (psql client-side)',
          explanation: '`\\copy` streams data from your local machine over the PostgreSQL connection.',
        },
        toolbox: ['COPY', '\\copy', 'CSV bulk load'],
      },
      {
        id: 'pg-conf-tuning',
        title: 'Core postgresql.conf Tuning Parameters',
        subtitle: 'The 4 memory settings every PostgreSQL engineer must know',
        readTimeMinutes: 7,
        storyHook:
          'Default PostgreSQL ships configured for a tiny 512 MB machine (`shared_buffers = 128MB`, `work_mem = 4MB`)! Tuning just 4 settings unlocks dramatic speed on modern servers.',
        sections: [
          {
            heading: '1. The Big Four Settings',
            body: [
              '• **`shared_buffers`:** PostgreSQL’s main RAM cache (~**25% of total server RAM**).',
              '• **`effective_cache_size`:** Hint to the Query Planner about total OS + Postgres RAM cache (~**50–75% of RAM**). Does not allocate memory directly.',
              '• **`work_mem`:** Memory **per sort/hash operation** (careful: multiplied by concurrent queries! Start conservatively at `16MB–64MB`).',
              '• **`max_connections`:** Keep moderate (`100–200`) and put **PgBouncer** in front for thousands of clients.',
            ],
          },
        ],
        exercise: {
          prompt: 'Roughly what percentage of total server RAM is the standard starting rule for `shared_buffers`?',
          options: ['~25%', '1%', '95%', '100%'],
          answer: '~25%',
          explanation: 'PostgreSQL shares RAM with the OS page cache, so ~25% for `shared_buffers` is the classic starting point.',
        },
        toolbox: ['shared_buffers', 'effective_cache_size', 'work_mem', 'max_connections'],
      },
      {
        id: 'pg-reindex-xid',
        title: 'REINDEX, pg_repack & Transaction ID (XID) Wraparound',
        subtitle: 'Preventing index bloat and PostgreSQL’s most famous outage',
        readTimeMinutes: 7,
        storyHook:
          'PostgreSQL transaction IDs are 32-bit integers (~4 billion). If `autovacuum` is disabled or stuck behind an idle transaction, **PostgreSQL shuts down writes entirely** to prevent XID wraparound data loss!',
        sections: [
          {
            heading: '1. Simple Definitions',
            body: [
              '• **`REINDEX INDEX CONCURRENTLY idx;`:** Rebuilds a bloated index cleanly without locking production traffic.',
              '• **`pg_repack`:** Extension that shrinks bloated tables on disk online with minimal locking.',
              '• **XID Wraparound:** Prevented by keeping **`autovacuum` ON** and killing ancient `idle in transaction` sessions.',
            ],
          },
        ],
        exercise: {
          prompt: 'What protects PostgreSQL from catastrophic Transaction ID (XID) wraparound?',
          options: [
            'Keeping autovacuum running and freezing old tuples regularly',
            'Disabling WAL',
            'Turning off PRIMARY KEYs',
            'Never running SELECT',
          ],
          answer: 'Keeping autovacuum running and freezing old tuples regularly',
          explanation: 'Autovacuum freezes ancient XIDs so PostgreSQL can safely reuse transaction ID space.',
        },
        toolbox: ['REINDEX CONCURRENTLY', 'pg_repack', 'XID wraparound'],
      },
    ],
  },
  {
    id: 'pg-p5-ch28-partitioning-ecosystem',
    track: 'sql',
    numberLabel: 'Phase 5 · Lesson 28',
    title: 'Table Partitioning & Modern Production Ecosystem',
    tagline: 'Split billion-row tables, stream changes via CDC, and unlock AI/Geo extensions.',
    summary:
      'Master RANGE/LIST/HASH partitioning + pruning, Logical Replication & postgres_fdw, and essential extensions (pg_stat_statements, pg_trgm, pgcrypto, PostGIS, pgvector).',
    topics: [
      {
        id: 'pg-table-partitioning',
        title: 'Table Partitioning (RANGE, LIST, HASH) & Pruning',
        subtitle: 'Keeping 1-billion-row order tables fast and easy to archive',
        readTimeMinutes: 8,
        visualId: 'pg-partitioning',
        storyHook:
          'Deleting 10 million old orders from a single giant table causes massive bloat and slow queries. With **monthly `RANGE` partitioning**, archiving an entire old month is an instant `DROP TABLE orders_2025_01`!',
        sections: [
          {
            heading: '1. The Three Partition Strategies',
            body: [
              '• **`RANGE`:** Split by dates or IDs (most common: monthly `orders` partitions).',
              '• **`LIST`:** Split by exact categories (e.g., `region IN (\'us\', \'eu\', \'apac\')`).',
              '• **`HASH`:** Split evenly across N buckets when no natural date/category exists.',
              '**Partition Pruning** automatically skips partitions that cannot match your `WHERE` filter!',
            ],
            codeBlocks: [
              {
                title: 'Monthly RANGE partitioned orders table',
                language: 'sql',
                code: `CREATE TABLE orders_part (
    order_id   BIGINT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    total_usd  NUMERIC(10, 2) NOT NULL
) PARTITION BY RANGE (created_at);

CREATE TABLE orders_2026_12 PARTITION OF orders_part
    FOR VALUES FROM ('2026-12-01') TO ('2027-01-01');`,
                explanation: 'Note: the partition key (`created_at`) must be included in any `PRIMARY KEY` or `UNIQUE` constraint.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which partitioning strategy is standard for splitting a huge `orders` table into monthly tables?',
          options: ['RANGE', 'HASH', 'RANDOM', 'JSONB'],
          answer: 'RANGE',
          explanation: '`RANGE` partitions continuous intervals like months or quarters and allows instant archival drops.',
        },
        toolbox: ['RANGE / LIST / HASH', 'Partition pruning', 'Instant archive drop'],
      },
      {
        id: 'pg-logical-rep-fdw',
        title: 'Logical Replication (CDC) & Foreign Data Wrappers',
        subtitle: 'Streaming row changes to analytics warehouses and querying remote DBs',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite wants to stream live `orders` changes into Snowflake/BigQuery or upgrade from Postgres 15 to 17 with **near-zero downtime**. **Logical Replication** powers both!',
        sections: [
          {
            heading: '1. Simple Definitions',
            body: [
              '• **Logical Replication:** Publishes row-level changes (`INSERT`/`UPDATE`/`DELETE`) using **`PUBLICATION`** and **`SUBSCRIPTION`** — works across different Postgres versions and feeds CDC tools like Debezium!',
              '• **`postgres_fdw` (Foreign Data Wrapper):** Lets you query tables living on a *different* PostgreSQL server as if they were local tables.',
            ],
          },
        ],
        exercise: {
          prompt: 'Which replication type allows streaming selected tables across DIFFERENT major PostgreSQL versions?',
          options: ['Logical Replication', 'Physical Streaming Replication', 'CSV copy', 'B-Tree'],
          answer: 'Logical Replication',
          explanation: 'Physical replication requires matching major versions; logical replication works at the table/row level across versions.',
        },
        toolbox: ['Logical Replication', 'PUBLICATION / SUBSCRIPTION', 'CDC', 'postgres_fdw'],
      },
      {
        id: 'pg-extensions-ecosystem',
        title: 'Must-Know Extensions: pg_stat_statements, PostGIS & pgvector',
        subtitle: 'Supercharging PostgreSQL for observability, fuzzy search, maps, and AI',
        readTimeMinutes: 7,
        storyHook:
          'One of PostgreSQL’s greatest strengths is its **extension ecosystem**: add maps, AI vector search, fuzzy typo search, and deep query telemetry with a single `CREATE EXTENSION`.',
        sections: [
          {
            heading: '1. The 5 Production Extensions to Know',
            body: [
              '• **`pg_stat_statements`:** Tracks total time, call count, and avg latency of *every* query — the #1 tool for finding slow SQL in production.',
              '• **`pg_trgm`:** Trigram fuzzy search for typos (`"piza" → "Pizza"`) and fast `ILIKE \'%abc%\'` indexes.',
              '• **`pgcrypto`:** Built-in hashing, UUIDs, and encryption helpers.',
              '• **`PostGIS`:** Full geospatial SQL (“find all restaurants within 3 km of my GPS pin”).',
              '• **`pgvector`:** Stores AI embeddings for semantic search and RAG apps directly inside PostgreSQL!',
            ],
            codeBlocks: [
              {
                title: 'Enable query telemetry in one line',
                language: 'sql',
                code: `CREATE EXTENSION IF NOT EXISTS pg_stat_statements;

-- Top 5 queries consuming the most total DB time
SELECT calls, ROUND(mean_exec_time::NUMERIC, 2) AS avg_ms, query
FROM pg_stat_statements
ORDER BY total_exec_time DESC
LIMIT 5;`,
                explanation: 'Run this first whenever any database starts feeling slow.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which PostgreSQL extension turns Postgres into a vector database for AI embeddings and RAG search?',
          options: ['pgvector', 'pg_trgm', 'pg_dump', 'pg_hba'],
          answer: 'pgvector',
          explanation: '`pgvector` adds the `vector` data type and cosine/L2 similarity indexing.',
        },
        toolbox: ['pg_stat_statements', 'pg_trgm', 'pgcrypto', 'PostGIS', 'pgvector'],
      },
    ],
  },
];
