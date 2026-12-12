import type { Chapter } from '../../types/curriculum';

export const postgresPhase3Chapters: Chapter[] = [
  {
    id: 'pg-p3-ch12-window',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 12',
    title: 'Window Functions: Rankings & Running Totals',
    tagline: 'Calculate rankings, moving averages, and period-over-period deltas without collapsing rows.',
    summary:
      'Master OVER(), PARTITION BY, ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD, FIRST_VALUE/LAST_VALUE, and window frames (ROWS BETWEEN).',
    topics: [
      {
        id: 'pg-window-rankings',
        title: 'Ranking Functions: ROW_NUMBER, RANK & DENSE_RANK',
        subtitle: 'Solving top-N per group queries cleanly',
        readTimeMinutes: 8,
        visualId: 'pg-window',
        storyHook:
          'Unlike `GROUP BY` — which collapses 10 rows into 1 — **Window Functions** keep every single row visible while computing rankings inside each restaurant or city.',
        sections: [
          {
            heading: 'Handling Ties with Confidence',
            body: [
              'Use **`PARTITION BY restaurant_id`** to reset the counter for each restaurant. Pick `ROW_NUMBER()` when you need strictly unique ranks, `RANK()` for Olympic-style gaps (`1, 1, 3`), or `DENSE_RANK()` for gapless ranks (`1, 1, 2`).',
            ],
            codeBlocks: [
              {
                title: 'Top 2 highest-rated dishes per restaurant',
                language: 'sql',
                runnable: true,
                code: `WITH ranked AS (
    SELECT
        restaurant_id,
        dish_name,
        rating,
        DENSE_RANK() OVER (
            PARTITION BY restaurant_id
            ORDER BY rating DESC
        ) AS rnk
    FROM menu_items
)
SELECT * FROM ranked
WHERE rnk <= 2
ORDER BY restaurant_id, rnk;`,
                explanation: 'Because window functions run after `WHERE`, wrap them in a CTE before filtering `WHERE rnk <= 2`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Two ByteBite dishes tie at 4.9 stars. What rank does DENSE_RANK() give the next dish (4.7)?',
          options: ['2', '3', '4', '1'],
          answer: '2',
          explanation: '`DENSE_RANK()` never leaves gaps after ties (`1, 1, 2`).',
        },
        toolbox: ['OVER()', 'PARTITION BY', 'ROW_NUMBER', 'RANK', 'DENSE_RANK'],
      },
      {
        id: 'pg-window-lag-lead',
        title: 'LAG, LEAD & Day-Over-Day Growth',
        subtitle: 'Comparing each row with its previous or next neighbor',
        readTimeMinutes: 7,
        storyHook:
          'Finance asks: “For each day, show ByteBite revenue, yesterday’s revenue, and the exact percentage change.” Without `LAG()`, you would need an ugly self-join on `date - 1 day`.',
        sections: [
          {
            heading: 'Zero Self-Joins for Trend Math',
            body: [
              '`LAG(col, 1, 0)` looks 1 row backward (defaulting to `0` on the very first row instead of `NULL`). `LEAD(col, 1)` looks 1 row forward.',
            ],
            codeBlocks: [
              {
                title: 'Daily revenue vs. previous day',
                language: 'sql',
                code: `SELECT
    order_date,
    daily_revenue,
    LAG(daily_revenue) OVER (ORDER BY order_date) AS prev_day,
    daily_revenue - LAG(daily_revenue) OVER (ORDER BY order_date) AS diff_usd
FROM daily_sales
ORDER BY order_date;`,
                explanation: 'Also handy for measuring time gap between a customer’s consecutive orders.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which window function reads a value from the PREVIOUS row in the ordered window?',
          options: ['LEAD()', 'LAG()', 'FIRST_VALUE()', 'NTILE()'],
          answer: 'LAG()',
          explanation: '`LAG()` peeks backward; `LEAD()` peeks forward.',
        },
        toolbox: ['LAG()', 'LEAD()', 'Period-over-period delta'],
      },
      {
        id: 'pg-window-frames',
        title: 'Running Totals & Moving Averages (Window Frames)',
        subtitle: 'Using ROWS BETWEEN for 7-day rolling revenue',
        readTimeMinutes: 7,
        storyHook:
          'Daily food-delivery sales spike on Friday nights and dip on Tuesdays. A **7-day moving average** smooths out weekly noise so leadership sees the true growth trend.',
        sections: [
          {
            heading: 'Controlling the Sliding Window Frame',
            body: [
              'Add **`ROWS BETWEEN 6 PRECEDING AND CURRENT ROW`** to average exactly the last 7 rows. For cumulative running totals, omit the frame or use `UNBOUNDED PRECEDING`.',
            ],
            codeBlocks: [
              {
                title: 'Running total + 7-day moving average',
                language: 'sql',
                code: `SELECT
    order_date,
    daily_revenue,
    SUM(daily_revenue) OVER (
        ORDER BY order_date
        ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
    ) AS running_total,
    ROUND(AVG(daily_revenue) OVER (
        ORDER BY order_date
        ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
    ), 2) AS avg_7_day
FROM daily_sales;`,
                explanation: 'Using `ROWS` (physical rows) instead of default `RANGE` prevents surprising sums when duplicate dates appear.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which frame computes a moving average of the current day plus the 6 previous rows?',
          options: [
            'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW',
            'ROWS BETWEEN 6 FOLLOWING AND CURRENT ROW',
            'GROUP BY 7 DAYS',
            'LIMIT 7',
          ],
          answer: 'ROWS BETWEEN 6 PRECEDING AND CURRENT ROW',
          explanation: '6 preceding rows + 1 current row = 7-row rolling window.',
        },
        toolbox: ['Running total', 'Moving average', 'ROWS BETWEEN', 'UNBOUNDED PRECEDING'],
      },
    ],
  },
  {
    id: 'pg-p3-ch13-jsonb',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 13',
    title: 'Semi-Structured Data: JSON & JSONB',
    tagline: 'Store flexible toppings, dietary tags, and API payloads inside PostgreSQL with GIN speed.',
    summary:
      'Compare JSON vs JSONB, master extraction/containment operators, index JSONB with GIN, and unnest JSON arrays with jsonb_array_elements.',
    topics: [
      {
        id: 'pg-jsonb-operators',
        title: 'JSON vs. JSONB & Core Operators (->, ->>, @>, #>>)',
        subtitle: 'Flexible schema for ByteBite dish options without leaving Postgres',
        readTimeMinutes: 8,
        visualId: 'pg-jsonb',
        storyHook:
          'Pizzas have crust types; ramen has broth richness; smoothies have protein scoops. Adding 60 mostly-NULL columns hurts readability. **`JSONB`** lets ByteBite store custom metadata cleanly while keeping full SQL power.',
        sections: [
          {
            heading: 'Why JSONB Beats JSON Almost Every Time',
            body: [
              '`JSON` stores raw text (re-parsed on every read). **`JSONB`** stores parsed binary JSON — dramatically faster to query, removes duplicate keys, and supports **GIN indexes**.',
            ],
            codeBlocks: [
              {
                title: 'Extract and filter JSONB fields cleanly',
                language: 'sql',
                code: `SELECT
    dish_name,
    meta ->> 'spice' AS spice_level,
    (meta #>> '{nutrition,cal}')::INT AS calories
FROM menu_items
WHERE meta @> '{"vegan": true}';`,
                explanation: '`->` returns JSONB (quoted); `->>` returns plain `TEXT`. Cast with `::INT` when doing math.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which operator extracts a JSONB field as clean plain TEXT?',
          options: ['->', '->>', '@>', '::'],
          answer: '->>',
          explanation: '`->` keeps JSONB wrapping; `->>` returns plain `TEXT`.',
        },
        toolbox: ['JSONB', '->', '->>', '@>', '#>>'],
      },
      {
        id: 'pg-jsonb-updating',
        title: 'Updating JSONB Keys & Unnesting Arrays',
        subtitle: 'Patching nested preferences and querying tag arrays',
        readTimeMinutes: 7,
        storyHook:
          'A restaurant marks a dish as `gluten_free: true` without overwriting its other JSON metadata. Use **`jsonb_set`** or the **`||` merge operator** to patch a single key cleanly.',
        sections: [
          {
            heading: 'Partial Updates Without Overwriting',
            body: [
              'Use `meta || \'{"gluten_free": true}\'::jsonb` to merge top-level keys, and `meta - \'old_key\'` to delete a key. To turn a JSON array like `["spicy", "vegan"]` into SQL rows, use **`jsonb_array_elements_text()`**.',
            ],
            codeBlocks: [
              {
                title: 'Merge a key and expand JSON array tags',
                language: 'sql',
                code: `-- Add or update a single key
UPDATE menu_items
SET meta = meta || '{"gluten_free": true}'::jsonb
WHERE item_id = 42;

-- Turn JSON array tags into relational rows
SELECT m.dish_name, tag
FROM menu_items m,
     jsonb_array_elements_text(m.meta -> 'tags') AS tag;`,
                explanation: '`||` merges shallow keys atomically; `jsonb_set()` handles deeply nested paths.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which operator merges new top-level keys into an existing JSONB column?',
          options: ['+', '||', '&&', '@@'],
          answer: '||',
          explanation: '`meta || \'{"key": "val"}\'::jsonb` updates or appends keys without wiping existing ones.',
        },
        toolbox: ['|| merge', 'jsonb_set()', 'jsonb_array_elements_text()'],
      },
      {
        id: 'pg-jsonb-gin-indexing',
        title: 'Indexing JSONB with GIN (Fast Containment Queries)',
        subtitle: 'Scanning millions of JSON payloads in milliseconds',
        readTimeMinutes: 6,
        storyHook:
          'Without an index, `WHERE meta @> \'{"vegan": true}\'` scans every row in `menu_items`. Adding one **GIN index** turns a 400 ms scan into a 0.5 ms lookup.',
        sections: [
          {
            heading: 'Default GIN vs. jsonb_path_ops',
            body: [
              '`USING GIN (meta)` supports `@>`, `?`, `?|`, `?&`. For purely `@>` containment queries, **`USING GIN (meta jsonb_path_ops)`** builds a smaller, faster index!',
            ],
            codeBlocks: [
              {
                title: 'Create a compact fast GIN index',
                language: 'sql',
                code: `CREATE INDEX idx_menu_meta_gin
ON menu_items USING GIN (meta jsonb_path_ops);`,
                explanation: 'Remember: `->>` equality queries need a B-Tree expression index, while `@>` uses GIN.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which index type accelerates JSONB containment (`@>`) queries?',
          options: ['Hash', 'GIN', 'BRIN', 'Unique'],
          answer: 'GIN',
          explanation: 'Generalized Inverted Indexes (GIN) map keys/values directly to matching row IDs.',
        },
        toolbox: ['GIN index', 'jsonb_path_ops', 'Expression index'],
      },
    ],
  },
  {
    id: 'pg-p3-ch14-views',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 14',
    title: 'Views & Materialized Views',
    tagline: 'Save reusable SQL as virtual tables — or cache heavy BI queries on disk.',
    summary:
      'Compare regular VIEWs (security, abstraction, live reads) with MATERIALIZED VIEWs and zero-downtime CONCURRENTLY refreshes.',
    topics: [
      {
        id: 'pg-views-regular',
        title: 'Regular Views: Abstraction & Security Barriers',
        subtitle: 'Hiding PII emails and reusable joins behind clean virtual tables',
        readTimeMinutes: 6,
        storyHook:
          'ByteBite analysts need customer order stats — **without seeing phone numbers or hashed passwords**. Granting access to a clean `VIEW` exposes only approved columns while keeping underlying queries live.',
        sections: [
          {
            heading: 'Zero Duplicated Storage',
            body: [
              'A regular `VIEW` stores **only the SQL definition**, not data. Every `SELECT * FROM v_active_orders` re-runs the underlying query against fresh live rows.',
            ],
            codeBlocks: [
              {
                title: 'Safe analyst view hiding private PII',
                language: 'sql',
                code: `CREATE OR REPLACE VIEW v_public_order_summary AS
SELECT
    o.order_id,
    o.city,
    o.status,
    o.total_usd,
    o.created_at
FROM orders o
WHERE o.status <> 'canceled';`,
                explanation: 'In PostgreSQL 15+, add `WITH (security_invoker = true)` so Row-Level Security policies apply to the caller.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Does a regular PostgreSQL VIEW store a separate copy of the table rows on disk?',
          options: ['Yes, updated hourly', 'No, it stores only the query definition', 'Yes, compressed', 'Only for JOINs'],
          answer: 'No, it stores only the query definition',
          explanation: 'Regular views execute their SQL dynamically against live tables on every query.',
        },
        toolbox: ['CREATE VIEW', 'Data abstraction', 'security_invoker'],
      },
      {
        id: 'pg-views-materialized',
        title: 'Materialized Views for Instant BI Dashboards',
        subtitle: 'Precomputing 6-table joins into 5 ms reads',
        readTimeMinutes: 7,
        visualId: 'pg-views',
        storyHook:
          'When a manager opens ByteBite’s revenue dashboard, re-scanning 5 million rows every page load takes 4 seconds. A **`MATERIALIZED VIEW`** saves the aggregated result on disk so reads finish in milliseconds.',
        sections: [
          {
            heading: 'Trading Freshness for Raw Speed',
            body: [
              'You can add normal **B-Tree indexes** directly on a Materialized View, just like a real table. The tradeoff: data stays at the last snapshot until you run `REFRESH MATERIALIZED VIEW`.',
            ],
            codeBlocks: [
              {
                title: 'Daily KPI materialized view + index',
                language: 'sql',
                code: `CREATE MATERIALIZED VIEW mv_daily_city_kpis AS
SELECT
    city,
    DATE_TRUNC('day', created_at) AS order_day,
    COUNT(*) AS orders,
    SUM(total_usd) AS revenue
FROM orders
WHERE status = 'delivered'
GROUP BY city, DATE_TRUNC('day', created_at);

CREATE UNIQUE INDEX idx_mv_city_day
ON mv_daily_city_kpis (city, order_day);`,
                explanation: 'Schedule refreshes every 5–15 minutes via cron, Airflow, or `pg_cron`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'When should you choose a MATERIALIZED VIEW over a regular VIEW?',
          options: [
            'When you need zero-lag live data on every millisecond',
            'When a heavy aggregation is read often and slight staleness is acceptable',
            'When storing raw passwords',
            'Never',
          ],
          answer: 'When a heavy aggregation is read often and slight staleness is acceptable',
          explanation: 'Materialized views cache expensive results on disk for blazingly fast repeated reads.',
        },
        toolbox: ['MATERIALIZED VIEW', 'Snapshot caching', 'Indexing views'],
      },
      {
        id: 'pg-views-refresh-concurrently',
        title: 'Zero-Downtime Refresh: CONCURRENTLY',
        subtitle: 'Rebuilding snapshots without locking out dashboard users',
        readTimeMinutes: 5,
        storyHook:
          'Running a plain `REFRESH MATERIALIZED VIEW` acquires an `ACCESS EXCLUSIVE` lock — freezing every executive dashboard until the rebuild completes. Add one keyword (`CONCURRENTLY`) to keep reads flowing.',
        sections: [
          {
            heading: 'The UNIQUE Index Requirement',
            body: [
              '`REFRESH MATERIALIZED VIEW CONCURRENTLY` diffs old vs. new rows in the background and swaps only changed rows. It requires at least one **`UNIQUE` index** covering non-NULL columns.',
            ],
            codeBlocks: [
              {
                title: 'Non-blocking refresh',
                language: 'sql',
                code: `REFRESH MATERIALIZED VIEW CONCURRENTLY mv_daily_city_kpis;`,
                explanation: 'Takes slightly longer CPU time than a plain refresh, with zero blocking for readers!',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What is mandatory to run REFRESH MATERIALIZED VIEW CONCURRENTLY?',
          options: [
            'A UNIQUE index on the materialized view',
            'Disabling WAL',
            'A trigger on INSERT',
            'Dropping all other views',
          ],
          answer: 'A UNIQUE index on the materialized view',
          explanation: 'PostgreSQL needs a unique key to match existing rows against refreshed rows safely.',
        },
        toolbox: ['REFRESH CONCURRENTLY', 'Non-blocking refresh', 'UNIQUE index'],
      },
    ],
  },
  {
    id: 'pg-p3-ch15-fts',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 15',
    title: 'Full-Text Search Built Into PostgreSQL',
    tagline: 'Google-style ranked dish search without deploying a separate search cluster.',
    summary:
      'Use tsvector, tsquery, @@, websearch_to_tsquery, ts_rank, and GIN indexes on ByteBite dish descriptions.',
    topics: [
      {
        id: 'pg-full-text-search',
        title: 'tsvector, tsquery & Linguistic Stemming',
        subtitle: 'Why ILIKE misses real searches — and how Postgres FTS fixes it',
        readTimeMinutes: 7,
        visualId: 'pg-fts',
        storyHook:
          'A customer types “grilled noodles.” `ILIKE \'%grilled noodles%\'` misses “Spicy Grilled Thai Noodles.” PostgreSQL stems words (`grilled -> grill`, `noodles -> noodl`) and matches them regardless of order.',
        sections: [
          {
            heading: 'Documents (tsvector) vs. Queries (tsquery)',
            body: [
              'Use `to_tsvector(\'english\', text)` to turn text into normalized stemmed tokens (*lexemes*). Use `websearch_to_tsquery(\'english\', user_input)` for safe real-world user input (supports quotes and `-exclude` without syntax errors!).',
            ],
            codeBlocks: [
              {
                title: 'Safe user-facing search query',
                language: 'sql',
                code: `SELECT dish_name
FROM menu_items
WHERE to_tsvector('english', dish_name || ' ' || description)
      @@ websearch_to_tsquery('english', 'grilled noodles -pork');`,
                explanation: '`websearch_to_tsquery` handles messy user typing safely — never crashes on stray punctuation.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which operator matches a tsvector document against a tsquery?',
          options: ['LIKE', '@@', '~=', '&&'],
          answer: '@@',
          explanation: '`document_tsvector @@ query_tsquery` returns TRUE when the search matches.',
        },
        toolbox: ['tsvector', 'tsquery', '@@', 'websearch_to_tsquery'],
      },
      {
        id: 'pg-fts-ranking',
        title: 'Relevance Ranking with ts_rank & Weights',
        subtitle: 'Putting dish title matches above description matches',
        readTimeMinutes: 6,
        storyHook:
          'A dish named **“Spicy Ramen”** should appear *above* a mild salad whose description casually mentions “goes well with spicy ramen.” **`setweight()`** + **`ts_rank()`** handles this natively.',
        sections: [
          {
            heading: 'Boosting Title Matches with Weight A vs. B',
            body: [
              'PostgreSQL supports four weights: `A` (highest), `B`, `C`, and `D` (lowest). Assign `A` to `dish_name` and `B` to `description`.',
            ],
            codeBlocks: [
              {
                title: 'Weighted search ranking',
                language: 'sql',
                code: `SELECT
    dish_name,
    ts_rank(
        setweight(to_tsvector('english', dish_name), 'A') ||
        setweight(to_tsvector('english', coalesce(description, '')), 'B'),
        websearch_to_tsquery('english', 'spicy ramen')
    ) AS relevance
FROM menu_items
ORDER BY relevance DESC
LIMIT 10;`,
                explanation: 'Title hits score noticeably higher than incidental description mentions.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which weight gives the HIGHEST relevance boost inside setweight()?',
          options: ['A', 'B', 'C', 'D'],
          answer: 'A',
          explanation: 'Weights descend from `A` (highest) to `D` (lowest).',
        },
        toolbox: ['ts_rank()', 'setweight()', 'Relevance boosting'],
      },
      {
        id: 'pg-fts-gin-generated',
        title: 'Fast Search with Generated Columns & GIN Indexes',
        subtitle: 'Making full-text search sub-millisecond in production',
        readTimeMinutes: 6,
        storyHook:
          'Computing `to_tsvector()` on the fly for 500,000 dishes is slow. Storing it as a **`GENERATED ALWAYS ... STORED`** column with a **GIN index** makes searches lightning fast.',
        sections: [
          {
            heading: 'Auto-Updated Search Vector Column',
            body: [
              'Generated columns recompute automatically whenever `dish_name` or `description` changes — zero triggers needed.',
            ],
            codeBlocks: [
              {
                title: 'Generated tsvector + GIN index',
                language: 'sql',
                code: `ALTER TABLE menu_items
ADD COLUMN search_vec tsvector
GENERATED ALWAYS AS (
    to_tsvector('english', coalesce(dish_name, '') || ' ' || coalesce(description, ''))
) STORED;

CREATE INDEX idx_menu_search_gin
ON menu_items USING GIN (search_vec);`,
                explanation: 'Queries using `WHERE search_vec @@ q` jump straight into the GIN index.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which index type is standard for accelerating PostgreSQL tsvector columns?',
          options: ['B-Tree', 'GIN', 'Hash', 'Unique'],
          answer: 'GIN',
          explanation: 'GIN maps each stemmed word directly to all rows containing it.',
        },
        toolbox: ['GENERATED ALWAYS ... STORED', 'GIN index', 'Auto-synced vectors'],
      },
    ],
  },
  {
    id: 'pg-p3-ch16-plpgsql',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 16',
    title: 'PL/pgSQL: Functions & Stored Procedures',
    tagline: 'Run safe, atomic business logic right next to your data.',
    summary:
      'Build functions and stored procedures with DECLARE, BEGIN/END, IF/ELSE, FOR loops, EXCEPTION handling, and FOR UPDATE row locks.',
    topics: [
      {
        id: 'pg-plpgsql-basics',
        title: 'Writing Functions with DECLARE, BEGIN & IF/ELSE',
        subtitle: 'Atomic ByteBite wallet checkout inside PostgreSQL',
        readTimeMinutes: 8,
        visualId: 'pg-plpgsql',
        storyHook:
          'Checking a wallet balance in Python, then sending a second `UPDATE` query, creates a window where two simultaneous taps can **double-spend the same $20**! Wrapping it in a PL/pgSQL function with `FOR UPDATE` makes it airtight.',
        sections: [
          {
            heading: 'Inside a PL/pgSQL Block',
            body: [
              'Declare local variables in `DECLARE`, write SQL and `IF/ELSE` logic inside `BEGIN ... END`, and use `RAISE EXCEPTION` to abort and roll back cleanly on invalid business states.',
            ],
            codeBlocks: [
              {
                title: 'Atomic ByteBite wallet charge function',
                language: 'sql',
                code: `CREATE OR REPLACE FUNCTION charge_wallet(
    p_customer_id BIGINT,
    p_amount NUMERIC(10, 2)
) RETURNS NUMERIC(10, 2)
LANGUAGE plpgsql AS $$
DECLARE
    v_balance NUMERIC(10, 2);
BEGIN
    SELECT wallet_usd INTO v_balance
    FROM customers
    WHERE customer_id = p_customer_id
    FOR UPDATE;

    IF v_balance < p_amount THEN
        RAISE EXCEPTION 'Insufficient balance: %', v_balance;
    END IF;

    UPDATE customers
    SET wallet_usd = wallet_usd - p_amount
    WHERE customer_id = p_customer_id
    RETURNING wallet_usd INTO v_balance;

    RETURN v_balance;
END;
$$;`,
                explanation: '`FOR UPDATE` locks just that one customer’s row until the transaction finishes.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why does `SELECT ... FOR UPDATE` prevent double-spending in charge_wallet()?',
          options: [
            'It locks the customer row until COMMIT/ROLLBACK so concurrent requests wait',
            'It deletes the customer row',
            'It creates a backup file',
            'It disables constraints',
          ],
          answer: 'It locks the customer row until COMMIT/ROLLBACK so concurrent requests wait',
          explanation: 'Row-level locking serializes concurrent updates to the same wallet balance.',
        },
        toolbox: ['DECLARE / BEGIN / END', 'IF / ELSE', 'RAISE EXCEPTION', 'FOR UPDATE'],
      },
      {
        id: 'pg-plpgsql-procedures',
        title: 'Functions vs. Stored Procedures (CALL & Transactions)',
        subtitle: 'When to return values vs. manage batch COMMITs',
        readTimeMinutes: 6,
        storyHook:
          'You want a nightly job that archives 1 million old ByteBite logs in batches of 10,000 rows, committing after each batch so locks stay short. Only a **Stored Procedure** can `COMMIT` inside a loop.',
        sections: [
          {
            heading: 'Key Differences',
            body: [
              '**Functions (`SELECT fn()`)** return a value or table and cannot run `COMMIT`/`ROLLBACK`. **Procedures (`CALL proc()`)** do not return a normal query result set, but can commit/rollback mid-execution.',
            ],
            codeBlocks: [
              {
                title: 'Batch cleanup stored procedure',
                language: 'sql',
                code: `CREATE OR REPLACE PROCEDURE prune_old_sessions()
LANGUAGE plpgsql AS $$
BEGIN
    DELETE FROM user_sessions WHERE expires_at < NOW() - INTERVAL '30 days';
    COMMIT;
END;
$$;

CALL prune_old_sessions();`,
                explanation: 'Invoke procedures with `CALL`, functions with `SELECT`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which object allows COMMIT and ROLLBACK inside its body?',
          options: ['Function', 'Stored Procedure', 'View', 'CTE'],
          answer: 'Stored Procedure',
          explanation: 'Procedures invoked via `CALL` support explicit transaction control.',
        },
        toolbox: ['CREATE PROCEDURE', 'CALL', 'Batch COMMIT'],
      },
      {
        id: 'pg-plpgsql-exceptions',
        title: 'Safe Error Handling with EXCEPTION Blocks',
        subtitle: 'Catching unique violations cleanly instead of crashing jobs',
        readTimeMinutes: 6,
        storyHook:
          'During a bulk coupon import, one malformed row should be logged — not crash the other 9,999 valid coupons. PL/pgSQL’s **`EXCEPTION WHEN ...`** block acts like `try/catch`.',
        sections: [
          {
            heading: 'Savepoint Overhead Note',
            body: [
              'Every `BEGIN ... EXCEPTION ... END` block creates an internal subtransaction (savepoint). Use it for genuinely unexpected or per-row errors, not inside tight 1-million-row loops if `ON CONFLICT` can handle duplicates faster!',
            ],
            codeBlocks: [
              {
                title: 'Catching specific error codes',
                language: 'sql',
                code: `BEGIN
    INSERT INTO coupons (code, discount_pct) VALUES ('SAVE20', 20);
EXCEPTION
    WHEN unique_violation THEN
        RAISE NOTICE 'Coupon SAVE20 already exists — skipping.';
END;`,
                explanation: 'Always catch specific error names (`unique_violation`, `division_by_zero`) rather than hiding bugs with `WHEN OTHERS`.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What is the preferred faster alternative to catching unique_violation in a tight insert loop?',
          options: ['INSERT ... ON CONFLICT', 'DROP INDEX', 'TRUNCATE', 'CURSOR'],
          answer: 'INSERT ... ON CONFLICT',
          explanation: '`ON CONFLICT` avoids subtransaction overhead and handles duplicates atomically.',
        },
        toolbox: ['EXCEPTION WHEN', 'unique_violation', 'RAISE NOTICE'],
      },
    ],
  },
  {
    id: 'pg-p3-ch17-triggers',
    track: 'sql',
    numberLabel: 'Phase 3 · Lesson 17',
    title: 'Triggers & Automatic Audit Trails',
    tagline: 'React automatically to INSERT, UPDATE, or DELETE — even from manual admin edits.',
    summary:
      'Build BEFORE/AFTER triggers using OLD and NEW records, prevent unnecessary writes with WHEN clauses, and understand trigger pitfalls.',
    topics: [
      {
        id: 'pg-triggers-audit',
        title: 'AFTER Triggers & Automatic Audit Logs',
        subtitle: 'Never lose track of who changed a ByteBite menu price',
        readTimeMinutes: 7,
        visualId: 'pg-triggers',
        storyHook:
          'A restaurant asks: “Why did our pizza jump from $14 to $18?” An **`AFTER UPDATE` trigger** logs every price change automatically into `price_audit_log` — whether the edit came from the web app, an API, or a manual `psql` session.',
        sections: [
          {
            heading: 'Two-Step Setup: Function + Trigger',
            body: [
              'First create a function with `RETURNS TRIGGER`. Then attach it to a table with `CREATE TRIGGER`. Inside, **`OLD`** holds the row before the edit and **`NEW`** holds the row after.',
            ],
            codeBlocks: [
              {
                title: 'Price-change audit log trigger',
                language: 'sql',
                code: `CREATE OR REPLACE FUNCTION log_price_change()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO price_audit_log (item_id, old_price, new_price, changed_at)
    VALUES (NEW.item_id, OLD.price_usd, NEW.price_usd, NOW());
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_menu_price_audit
AFTER UPDATE OF price_usd ON menu_items
FOR EACH ROW
WHEN (OLD.price_usd IS DISTINCT FROM NEW.price_usd)
EXECUTE FUNCTION log_price_change();`,
                explanation: 'Putting `WHEN (OLD.price_usd IS DISTINCT FROM NEW.price_usd)` skips firing the trigger entirely when only the description changed!',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which two special variables hold the row before and after an UPDATE inside a row-level trigger?',
          options: ['BEFORE / AFTER', 'OLD / NEW', 'SRC / DST', 'PREV / CURR'],
          answer: 'OLD / NEW',
          explanation: '`OLD` is the existing row; `NEW` is the updated row.',
        },
        toolbox: ['AFTER UPDATE', 'OLD / NEW', 'WHEN clause', 'Audit logs'],
      },
      {
        id: 'pg-triggers-before',
        title: 'BEFORE Triggers: Auto-Updating updated_at Timestamps',
        subtitle: 'Modifying incoming rows before they hit disk',
        readTimeMinutes: 6,
        storyHook:
          'Stop trusting every microservice to remember `SET updated_at = NOW()`. A 5-line **`BEFORE UPDATE` trigger** stamps it automatically on every single edit.',
        sections: [
          {
            heading: 'BEFORE vs. AFTER',
            body: [
              'Use **`BEFORE`** triggers when you want to **modify `NEW`** or validate/reject the row before it is written. Use **`AFTER`** triggers for side effects like audit logs (where the row is guaranteed written and constraints passed).',
            ],
            codeBlocks: [
              {
                title: 'Reusable updated_at trigger function',
                language: 'sql',
                code: `CREATE OR REPLACE FUNCTION touch_updated_at()
RETURNS TRIGGER LANGUAGE plpgsql AS $$
BEGIN
    NEW.updated_at := NOW();
    RETURN NEW;
END;
$$;

CREATE TRIGGER trg_orders_touch
BEFORE UPDATE ON orders
FOR EACH ROW
EXECUTE FUNCTION touch_updated_at();`,
                explanation: 'Returning `NULL` from a `BEFORE` row trigger silently cancels that row’s write!',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which trigger timing lets you modify `NEW.updated_at` before the row is written to disk?',
          options: ['BEFORE UPDATE', 'AFTER UPDATE', 'AFTER DELETE', 'ON SELECT'],
          answer: 'BEFORE UPDATE',
          explanation: 'Only `BEFORE` triggers can alter the `NEW` record prior to storage.',
        },
        toolbox: ['BEFORE UPDATE', 'Auto updated_at', 'Modifying NEW'],
      },
      {
        id: 'pg-triggers-pitfalls',
        title: 'Trigger Best Practices & Avoiding Hidden Loops',
        subtitle: 'Keeping triggers fast, predictable, and debuggable',
        readTimeMinutes: 5,
        storyHook:
          'A trigger on Table A updates Table B, whose trigger updates Table A — boom, infinite recursion! Follow three golden rules so triggers stay your friend instead of a debugging nightmare.',
        sections: [
          {
            heading: 'Three Production Trigger Rules',
            body: [
              '1. **Keep triggers tiny & fast** — slow triggers slow down every `INSERT`/`UPDATE`. 2. **Never send emails or HTTP calls** directly inside a trigger (use an outbox table instead). 3. **Document them clearly** and inspect active triggers anytime in `psql` with `\\d table_name`.',
            ],
          },
        ],
        exercise: {
          prompt: 'Why should you avoid calling an external email API directly inside a PostgreSQL trigger?',
          options: [
            'Slow network calls hold database locks and cannot be rolled back if the transaction fails',
            'PostgreSQL forbids HTTP words in comments',
            'Emails require BIGINT',
            'Triggers only run on weekends',
          ],
          answer: 'Slow network calls hold database locks and cannot be rolled back if the transaction fails',
          explanation: 'Write an event row to an outbox table inside the transaction, and let a background worker send the email.',
        },
        toolbox: ['Outbox pattern', 'Trigger safety', 'Avoid recursion'],
      },
    ],
  },
];
