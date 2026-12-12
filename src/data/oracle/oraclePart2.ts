import type { Chapter } from '../../types/curriculum';

export const oraclePart2Chapters: Chapter[] = [
  {
    id: 'oracle-ch7-analytics-mviews',
    track: 'oracle',
    numberLabel: 'Phase 3 · Lesson 7',
    title: 'Analytic Functions & Materialized Views',
    tagline: 'Rank orders, compute moving metrics, and pre-aggregate ByteBite dashboards with Oracle Query Rewrite.',
    summary:
      'Master Oracle 19c/23ai analytic functions (ROW_NUMBER, RANK, DENSE_RANK, KEEP FIRST/LAST, LAG/LEAD, frame clauses) and build Materialized Views with FAST vs COMPLETE refresh and automatic Query Rewrite.',
    topics: [
      {
        id: 'oracle-analytic-ranking',
        title: 'Ranking Analytics: ROW_NUMBER, RANK, DENSE_RANK & KEEP',
        subtitle: 'Rank ByteBite orders per restaurant and extract top-row attributes in one pass',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite leadership wants the **top 2 highest-value orders per restaurant** along with each winning customer ID and order timestamp. A classic `GROUP BY restaurant_id` collapses rows and loses the customer ID — Oracle **analytic functions** keep every row intact while computing rankings inside each partition.',
        sections: [
          {
            heading: '1. Analytic Functions vs GROUP BY',
            body: [
              'In Oracle terminology, SQL window functions are called **analytic functions**. They evaluate after `FROM`, `WHERE`, `GROUP BY`, and `HAVING`, but before `ORDER BY`. Because they never collapse rows, you can inspect raw `order_id` values right beside restaurant-level ranks.',
              'The `OVER (PARTITION BY ... ORDER BY ...)` clause splits the result set into independent buckets (`restaurant_id`) and sorts rows inside each bucket. Omitting `PARTITION BY` treats the entire result set as one giant partition.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Podium Ribbons Without Deleting the Roster',
              text: '`GROUP BY` prints one trophy sheet with only the restaurant name and top dollar amount. Analytic functions keep the full ledger of every order and stamp a rank ribbon next to each line.',
            },
          },
          {
            heading: '2. Tie Handling: ROW_NUMBER, RANK & DENSE_RANK',
            body: [
              'When two orders at Curry Cloud tie at `$54.50`, each ranking function behaves differently. Always choose intentionally based on whether business stakeholders want unique rows, Olympic-style gaps, or dense podium tiers.',
            ],
            tablePreview: {
              title: 'Oracle Ranking Behavior on Tied ByteBite Order Totals (DESC)',
              columns: ['order_id', 'total_amount', 'ROW_NUMBER()', 'RANK()', 'DENSE_RANK()'],
              rows: [
                [201, 54.5, 1, 1, 1],
                [205, 54.5, 2, 1, 1],
                [209, 41.0, 3, 3, 2],
                [214, 28.0, 4, 4, 3],
              ],
              caption: 'RANK() skips to 3 after a tie at 1; DENSE_RANK() stays at 2; ROW_NUMBER() always assigns distinct integers.',
            },
          },
          {
            heading: '3. Oracle\'s Secret Weapon: KEEP (DENSE_RANK FIRST)',
            body: [
              'When you **do** want a single summary row per restaurant — for example, the `order_id` of the largest order without writing a self-join or subquery — Oracle provides `KEEP (DENSE_RANK FIRST ORDER BY ...)`. It pairs with an aggregate like `MAX()` or `MIN()` to break ties cleanly in a single table scan.',
              'Remember you cannot put an analytic function directly in a `WHERE` clause (Oracle raises `ORA-00934` or `ORA-30483`). Wrap it in a CTE or inline view and filter on the alias outside.',
            ],
            codeBlocks: [
              {
                title: 'Top-2 Ranking + KEEP (DENSE_RANK FIRST) in Oracle 19c/23ai',
                language: 'sql',
                code: `WITH ranked_orders AS (
  SELECT
    r.name AS restaurant_name,
    o.order_id,
    o.total_amount,
    ROW_NUMBER() OVER (
      PARTITION BY o.restaurant_id
      ORDER BY o.total_amount DESC, o.order_id ASC
    ) AS rn,
    DENSE_RANK() OVER (
      PARTITION BY o.restaurant_id
      ORDER BY o.total_amount DESC
    ) AS dr
  FROM orders o
  JOIN restaurants r ON r.restaurant_id = o.restaurant_id
  WHERE o.status = 'DELIVERED'
)
SELECT restaurant_name, order_id, total_amount, rn, dr
FROM ranked_orders
WHERE rn <= 2
ORDER BY restaurant_name, rn;

-- Single-pass summary per restaurant using KEEP
SELECT
  restaurant_id,
  MAX(total_amount) AS max_order,
  MAX(order_id) KEEP (DENSE_RANK FIRST ORDER BY total_amount DESC, order_id ASC) AS top_order_id
FROM orders
WHERE status = 'DELIVERED'
GROUP BY restaurant_id;`,
                expectedOutput: `RESTAURANT_NAME   ORDER_ID  TOTAL_AMOUNT  RN  DR
----------------  --------  ------------  --  --
Curry Cloud            201         54.50   1   1
Curry Cloud            205         54.50   2   1
Taco Nova              104         62.00   1   1
Taco Nova              108         45.00   2   2

RESTAURANT_ID  MAX_ORDER  TOP_ORDER_ID
-------------  ---------  ------------
           10      62.00           104
           20      54.50           201`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Oracle syntax retrieves the `order_id` of the earliest delivered order per restaurant inside a single `GROUP BY restaurant_id` query?',
          options: [
            'MIN(order_id) KEEP (DENSE_RANK FIRST ORDER BY ordered_at ASC)',
            'FIRST_VALUE(order_id) WHERE ROWNUM = 1',
            'ROW_NUMBER(order_id) GROUP BY restaurant_id',
            'RANK(order_id) HAVING MIN(ordered_at)',
          ],
          answer: 'MIN(order_id) KEEP (DENSE_RANK FIRST ORDER BY ordered_at ASC)',
          explanation: 'KEEP (DENSE_RANK FIRST ORDER BY ordered_at ASC) restricts the outer MIN(order_id) aggregate to the row(s) tied for the earliest ordered_at inside each group.',
        },
        toolbox: ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()', 'KEEP (DENSE_RANK FIRST)', 'PARTITION BY', 'CTE Top-N Filter'],
      },
      {
        id: 'oracle-analytic-lag-frames',
        title: 'LAG, LEAD, Running Totals & Window Frames',
        subtitle: 'Compare consecutive orders and build rolling 3-day revenue metrics',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite finance asks two questions every morning: how much did each customer\'s spend change **compared to their previous order**, and what is each restaurant\'s **rolling 3-day revenue**? Instead of expensive self-joins on `orders`, Oracle solves both in one sorted pass with `LAG`/`LEAD` and window frames.',
        sections: [
          {
            heading: '1. Peeking Backward & Forward with LAG and LEAD',
            body: [
              '`LAG(col, offset, default)` reads a column from a previous row inside the same partition; `LEAD(col, offset, default)` reads from a following row. Providing a `default` such as `0` avoids `NULL` propagation when a customer places their very first order.',
              'Oracle also supports `IGNORE NULLS` on `LAG`, `LEAD`, `FIRST_VALUE`, and `LAST_VALUE`, which is invaluable when sparse promo columns contain occasional `NULL` entries.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Default Frame Trap with LAST_VALUE',
              text: 'Whenever an analytic function includes `ORDER BY`, Oracle defaults the frame to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. That makes `LAST_VALUE(total_amount)` return the *current* row unless you explicitly widen the frame to `ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING`.',
            },
          },
          {
            heading: '2. ROWS BETWEEN vs RANGE BETWEEN',
            body: [
              'A window frame restricts which rows inside the partition feed an aggregate like `SUM()` or `AVG()`. Understanding `ROWS` versus `RANGE` prevents subtle bugs whenever timestamps or order dates repeat.',
            ],
            tablePreview: {
              title: 'Oracle Frame Clause Comparison',
              columns: ['Frame Clause', 'Unit', 'Behavior on Duplicate Order Dates'],
              rows: [
                ['ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', 'Physical rows', 'Includes strictly the current row plus 2 prior rows'],
                ['RANGE BETWEEN INTERVAL \'2\' DAY PRECEDING AND CURRENT ROW', 'Logical value', 'Includes every row within the last 2 calendar days'],
                ['ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW', 'Physical rows', 'Deterministic row-by-row running total'],
                ['RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW', 'Logical value', 'Default when ORDER BY is present; groups ties together'],
              ],
              caption: 'Use ROWS for exact N-row counts and RANGE with INTERVAL for calendar-based rolling windows.',
            },
          },
          {
            heading: '3. Computing Order Deltas & Running Revenue',
            body: [
              'Notice how `LAG` detects spending jumps per customer while `SUM(...) OVER (... ROWS BETWEEN ...)` computes both a cumulative running total and a rolling 3-order moving average without a single self-join.',
            ],
            codeBlocks: [
              {
                title: 'Customer Order Deltas & Restaurant Rolling Averages',
                language: 'sql',
                code: `SELECT
  customer_id,
  order_id,
  TRUNC(ordered_at) AS order_date,
  total_amount,
  LAG(total_amount, 1, 0) OVER (
    PARTITION BY customer_id
    ORDER BY ordered_at, order_id
  ) AS prev_amount,
  total_amount - LAG(total_amount, 1, total_amount) OVER (
    PARTITION BY customer_id
    ORDER BY ordered_at, order_id
  ) AS delta_vs_prev,
  SUM(total_amount) OVER (
    PARTITION BY customer_id
    ORDER BY ordered_at, order_id
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total,
  ROUND(AVG(total_amount) OVER (
    PARTITION BY customer_id
    ORDER BY ordered_at, order_id
    ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
  ), 2) AS avg_last_3_orders
FROM orders
WHERE status = 'DELIVERED'
ORDER BY customer_id, ordered_at, order_id;`,
                expectedOutput: `CUSTOMER_ID  ORDER_ID  ORDER_DATE  TOTAL_AMOUNT  PREV_AMOUNT  DELTA_VS_PREV  RUNNING_TOTAL  AVG_LAST_3_ORDERS
-----------  --------  ----------  ------------  -----------  -------------  -------------  -----------------
          1       101  2026-03-01         25.00         0.00           0.00          25.00              25.00
          1       107  2026-03-04         40.00        25.00          15.00          65.00              32.50
          1       115  2026-03-08         35.00        40.00          -5.00         100.00              33.33`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why does `SUM(total_amount) OVER (ORDER BY order_date)` sometimes jump unexpectedly when two orders share the exact same `order_date`?',
          options: [
            'The default frame is RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, which sums all peer rows with the same order_date together',
            'Oracle ignores ORDER BY inside SUM() unless PARTITION BY is also specified',
            'SUM() automatically triggers a DISTINCT filter on duplicate dates',
            'RANGE frames only work on NUMBER columns, not DATE columns',
          ],
          answer: 'The default frame is RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, which sums all peer rows with the same order_date together',
          explanation: 'With RANGE, rows sharing the same ORDER BY value are treated as peers and included together in the running sum. Switch to ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW (with a unique tie-breaker) for strict row-by-row accumulation.',
        },
        toolbox: ['LAG()', 'LEAD()', 'IGNORE NULLS', 'ROWS BETWEEN', 'RANGE BETWEEN INTERVAL', 'Running Totals'],
      },
      {
        id: 'oracle-views-mviews',
        title: 'Views, Materialized Views & Query Rewrite',
        subtitle: 'Speed up ByteBite executive dashboards with incremental MV refreshes',
        readTimeMinutes: 10,
        storyHook:
          'A standard `VIEW` only stores SQL text — every time ByteBite\'s BI tool queries daily revenue across 50 million `orders`, Oracle re-scans the table. A **Materialized View (MView)** physically stores the pre-aggregated result on disk and can even intercept raw queries automatically via **Query Rewrite**.',
        sections: [
          {
            heading: '1. Standard View vs Materialized View',
            body: [
              'A **View** is a virtual table defined by a saved query. It adds zero storage overhead and always reflects live data, making it ideal for hiding complex joins or enforcing column-level security.',
              'A **Materialized View** stores both the query definition and the computed rows in a real database segment. You can index it, partition it, and refresh it on a schedule (`START WITH ... NEXT ...`) or on transaction commit (`ON COMMIT`).',
            ],
            tablePreview: {
              title: 'FAST Refresh vs COMPLETE Refresh in Oracle',
              columns: ['Refresh Method', 'Requirement', 'Speed & I/O Impact', 'Best Use Case'],
              rows: [
                ['FAST', 'Materialized View Log (MLOG$) on base tables', 'Very fast; applies only changed rows', 'Frequent refreshes on large fact tables'],
                ['COMPLETE', 'No MView log needed', 'Slow; truncates/deletes and re-runs full query', 'Small lookup joins or complex non-fast queries'],
                ['FORCE (Default)', 'Attempts FAST, falls back to COMPLETE', 'Predictable resilience', 'General reporting MViews'],
              ],
              caption: 'FAST refresh requires CREATE MATERIALIZED VIEW LOG WITH ROWID, SEQUENCE and matching aggregate expressions.',
            },
          },
          {
            heading: '2. Automatic Query Rewrite',
            body: [
              'When an MView is created with `ENABLE QUERY REWRITE`, the Oracle optimizer can transparently redirect a user query written against the base `orders` table to read the tiny pre-aggregated MView instead — even if the application developer never knew the MView existed.',
              'Query Rewrite requires `QUERY_REWRITE_ENABLED = TRUE` and relies on trusted constraints (foreign keys, `NOT NULL`) and freshness settings (`QUERY_REWRITE_INTEGRITY = ENFORCED | TRUSTED | STALE_TOLERATED`).',
            ],
            callout: {
              type: 'watch-out',
              title: 'FAST Refresh Requires COUNT(*) in Aggregates',
              text: 'If you want an aggregate MView to support `FAST` refresh on `AVG` or `SUM`, Oracle needs `COUNT(*)` and `COUNT(column)` in the `SELECT` list so it can mathematically adjust averages when rows are deleted or updated.',
            },
          },
          {
            heading: '3. Creating an MV Log, MView & Verifying Rewrite',
            body: [
              'Below is the complete production pattern for ByteBite daily restaurant revenue: create the log on `orders`, define the MView with `REFRESH FAST ON DEMAND` and `ENABLE QUERY REWRITE`, and trigger refreshes via `DBMS_MVIEW.REFRESH`.',
            ],
            codeBlocks: [
              {
                title: 'Materialized View Log + FAST Refresh MView',
                language: 'sql',
                code: `-- 1. Standard logical view for clean joins
CREATE OR REPLACE VIEW v_delivered_orders AS
SELECT o.order_id, r.name AS restaurant_name, o.total_amount, o.ordered_at
FROM orders o
JOIN restaurants r ON r.restaurant_id = o.restaurant_id
WHERE o.status = 'DELIVERED';

-- 2. MV log enables incremental FAST refresh
CREATE MATERIALIZED VIEW LOG ON orders
WITH ROWID, SEQUENCE (restaurant_id, status, total_amount, ordered_at)
INCLUDING NEW VALUES;

-- 3. Pre-aggregated Materialized View with Query Rewrite
CREATE MATERIALIZED VIEW mv_daily_rest_rev
BUILD IMMEDIATE
REFRESH FAST ON DEMAND
ENABLE QUERY REWRITE
AS
SELECT
  restaurant_id,
  TRUNC(ordered_at) AS sales_date,
  SUM(total_amount) AS total_rev,
  COUNT(total_amount) AS cnt_amt,
  COUNT(*) AS order_cnt
FROM orders
WHERE status = 'DELIVERED'
GROUP BY restaurant_id, TRUNC(ordered_at);

-- Manual incremental refresh
EXEC DBMS_MVIEW.REFRESH('mv_daily_rest_rev', 'F');`,
                expectedOutput: `View V_DELIVERED_ORDERS created.
Materialized view log ORDERS created.
Materialized view MV_DAILY_REST_REV created.
PL/SQL procedure successfully completed.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which object must exist on the base `orders` table before Oracle can execute `REFRESH FAST` on a Materialized View?',
          options: [
            'A Materialized View Log (CREATE MATERIALIZED VIEW LOG ON orders)',
            'A Bitmap Join Index on every column in orders',
            'A BEFORE INSERT row-level trigger copying rows to a staging table',
            'A Global Temporary Table mirroring orders',
          ],
          answer: 'A Materialized View Log (CREATE MATERIALIZED VIEW LOG ON orders)',
          explanation: 'Oracle records DML deltas in the base table\'s Materialized View Log (MLOG$ table) so REFRESH FAST only processes newly inserted, updated, or deleted rows.',
        },
        toolbox: ['CREATE VIEW', 'MATERIALIZED VIEW LOG', 'REFRESH FAST', 'REFRESH COMPLETE', 'ENABLE QUERY REWRITE', 'DBMS_MVIEW.REFRESH'],
      },
    ],
  },
  {
    id: 'oracle-ch8-plsql-basics',
    track: 'oracle',
    numberLabel: 'Phase 3 · Lesson 8',
    title: 'PL/SQL Fundamentals',
    tagline: 'Move procedural business logic next to the data with blocks, anchored types, loops, and structured exceptions.',
    summary:
      'Learn Oracle\'s procedural extension to SQL: anonymous block anatomy, %TYPE and %ROWTYPE anchoring, IF/CASE and cursor FOR loops, and resilient error handling with EXCEPTION_INIT and RAISE_APPLICATION_ERROR.',
    topics: [
      {
        id: 'oracle-plsql-blocks-types',
        title: 'Anonymous Blocks, %TYPE & %ROWTYPE',
        subtitle: 'Write schema-resilient PL/SQL blocks with DECLARE, BEGIN, EXCEPTION, END',
        readTimeMinutes: 8,
        storyHook:
          'When ByteBite computes loyalty points in Python over 20 network round-trips, latency skyrockets. **PL/SQL** runs inside the Oracle Database process right next to the data buffers — zero network chatter, full transactional safety.',
        sections: [
          {
            heading: '1. The Four-Section PL/SQL Block',
            body: [
              'Every PL/SQL unit follows a predictable structure: `DECLARE` (optional variables, constants, cursors), `BEGIN` (mandatory executable SQL and logic), `EXCEPTION` (optional error handlers), and `END;` (mandatory terminator, followed by `/` in SQL*Plus or SQLcl).',
              'Inside the executable section, `SELECT ... INTO` fetches **strictly one row** into local variables. Zero rows raises `NO_DATA_FOUND`; two or more rows raises `TOO_MANY_ROWS`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why %TYPE and %ROWTYPE Save You From Pager Duty',
              text: 'If you hardcode `v_email VARCHAR2(50)` and a DBA widens `customers.email` to `VARCHAR2(200)`, your script crashes with `ORA-06502`. Declaring `v_email customers.email%TYPE` automatically inherits the column\'s exact datatype and length at compile time.',
            },
          },
          {
            heading: '2. Anchored Types at a Glance',
            body: [
              'Anchored declarations keep PL/SQL tightly coupled to the real ByteBite schema so refactoring a column rarely breaks application code.',
            ],
            tablePreview: {
              title: 'Oracle Variable Anchoring Options',
              columns: ['Declaration', 'Meaning', 'Typical Use Case'],
              rows: [
                ['v_total orders.total_amount%TYPE', 'Matches one column type/precision', 'Holding scalar totals, emails, statuses'],
                ['v_cust customers%ROWTYPE', 'Record matching all columns of a table row', 'Fetching an entire customer row with SELECT * INTO'],
                ['c_tax CONSTANT NUMBER := 0.08', 'Immutable value set at declaration', 'Tax rates, promo caps, magic thresholds'],
              ],
              caption: 'Note that %TYPE copies datatype/size, NOT NOT NULL constraints.',
            },
          },
          {
            heading: '3. Running a Complete Anonymous Block',
            body: [
              'Enable `SET SERVEROUTPUT ON` in SQL*Plus, SQLcl, or SQL Developer so `DBMS_OUTPUT.PUT_LINE` prints buffer output back to your terminal.',
            ],
            codeBlocks: [
              {
                title: 'Anonymous Block Inspecting a ByteBite Order',
                language: 'sql',
                code: `SET SERVEROUTPUT ON;

DECLARE
  v_order     orders%ROWTYPE;
  v_cust_name customers.full_name%TYPE;
  c_vip_min   CONSTANT orders.total_amount%TYPE := 50;
BEGIN
  SELECT *
    INTO v_order
    FROM orders
   WHERE order_id = 104;

  SELECT full_name
    INTO v_cust_name
    FROM customers
   WHERE customer_id = v_order.customer_id;

  DBMS_OUTPUT.PUT_LINE('Customer: ' || v_cust_name);
  DBMS_OUTPUT.PUT_LINE('Total: $' || TO_CHAR(v_order.total_amount, 'FM999.00'));

  IF v_order.total_amount >= c_vip_min THEN
    DBMS_OUTPUT.PUT_LINE('Tier: VIP Delivery Eligible');
  END IF;
END;
/`,
                expectedOutput: `Customer: Priya Nair
Total: $62.00
Tier: VIP Delivery Eligible

PL/SQL procedure successfully completed.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which PL/SQL declaration protects your variable if `restaurants.name` is later widened from `VARCHAR2(60)` to `VARCHAR2(150)`?',
          options: [
            'v_name restaurants.name%TYPE;',
            'v_name restaurants.name%ROWTYPE;',
            'v_name VARCHAR2(MAX);',
            'v_name ANCHOR restaurants.name;',
          ],
          answer: 'v_name restaurants.name%TYPE;',
          explanation: '%TYPE anchors a scalar variable to a single column\'s exact datatype and length. %ROWTYPE creates a composite record matching all columns of a table or cursor.',
        },
        toolbox: ['DECLARE/BEGIN/EXCEPTION/END', '%TYPE', '%ROWTYPE', 'SELECT ... INTO', 'CONSTANT', 'DBMS_OUTPUT.PUT_LINE'],
      },
      {
        id: 'oracle-plsql-control-loops',
        title: 'Control Flow: IF/ELSIF, CASE & Loops',
        subtitle: 'Branch cleanly and iterate over query rows with cursor FOR loops',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite\'s delivery dispatcher needs to classify each pending order as `EXPRESS`, `STANDARD`, or `BATCH`, then print a dispatch ticket for every active restaurant. PL/SQL gives you readable branching (`IF`, `CASE`) and zero-boilerplate cursor loops.',
        sections: [
          {
            heading: '1. IF/ELSIF vs Searched CASE Expressions',
            body: [
              'Use `IF / ELSIF / ELSE / END IF;` when branches execute different multi-statement actions. Use a `CASE` **expression** when your goal is simply computing a single value to assign to a variable — it is shorter, clearer, and forces you to think about every branch.',
              'Unlike SQL\'s `CASE` expression (which returns `NULL` if no branch matches), a PL/SQL `CASE` **statement** without an `ELSE` raises `CASE_NOT_FOUND` (`ORA-06592`) at runtime.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Handle NULL in IF Comparisons',
              text: 'In Oracle three-valued logic, `IF v_promo = \'FREE\'` evaluates to `UNKNOWN` (not false) if `v_promo IS NULL`. Write `IF v_promo IS NULL` explicitly or wrap with `NVL(v_promo, \'NONE\')`.',
            },
          },
          {
            heading: '2. Comparing PL/SQL Loop Styles',
            body: [
              'Oracle offers four loop constructs. For row-by-row processing of small datasets, the **implicit cursor FOR loop** is king because Oracle automatically opens, fetches, detects `%NOTFOUND`, and closes the cursor for you — preventing leaked cursor handles (`ORA-01000`).',
            ],
            tablePreview: {
              title: 'Choosing the Right PL/SQL Loop',
              columns: ['Loop Type', 'Exit Condition', 'Typical Use Case'],
              rows: [
                ['Basic LOOP ... END LOOP', 'EXIT WHEN cond;', 'Do-until style retry loops'],
                ['WHILE cond LOOP', 'Checked before iteration', 'Polling or bounded queue draining'],
                ['Numeric FOR i IN 1..10 LOOP', 'Fixed integer range', 'Generating test data or batch IDs'],
                ['Cursor FOR rec IN (SELECT ...) LOOP', 'No more rows', 'Small row-by-row reports (use BULK COLLECT for big data)'],
              ],
              caption: 'Never manually issue OPEN, FETCH, or CLOSE on a cursor FOR loop — PL/SQL manages it.',
            },
          },
          {
            heading: '3. Putting Branching and Loops Together',
            body: [
              'Here is a clean anonymous block combining a searched `CASE` expression, a `WHILE` counter, and a cursor `FOR` loop over ByteBite pending orders.',
            ],
            codeBlocks: [
              {
                title: 'Dispatch Priority Classification with CASE & Cursor FOR Loop',
                language: 'sql',
                code: `SET SERVEROUTPUT ON;

DECLARE
  v_priority VARCHAR2(15);
  v_count    PLS_INTEGER := 0;
BEGIN
  FOR ord IN (
    SELECT order_id, total_amount, status
      FROM orders
     WHERE status = 'PENDING'
     ORDER BY ordered_at ASC
  ) LOOP
    v_priority := CASE
      WHEN ord.total_amount >= 60 THEN 'EXPRESS'
      WHEN ord.total_amount >= 30 THEN 'STANDARD'
      ELSE 'BATCH'
    END;

    v_count := v_count + 1;
    DBMS_OUTPUT.PUT_LINE(
      'Order #' || ord.order_id || ' -> ' || v_priority ||
      ' ($' || TO_CHAR(ord.total_amount, 'FM999.00') || ')'
    );
  END LOOP;

  DBMS_OUTPUT.PUT_LINE('Total pending queued: ' || v_count);
END;
/`,
                expectedOutput: `Order #130 -> EXPRESS ($74.50)
Order #131 -> STANDARD ($38.00)
Order #132 -> BATCH ($16.25)
Total pending queued: 3`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What happens in a PL/SQL `CASE` statement (not expression) if no `WHEN` branch matches and there is no `ELSE` clause?',
          options: [
            'Oracle raises the predefined CASE_NOT_FOUND exception (ORA-06592)',
            'Execution silently continues to the next statement',
            'The target variable is automatically set to NULL',
            'Oracle raises NO_DATA_FOUND (ORA-01403)',
          ],
          answer: 'Oracle raises the predefined CASE_NOT_FOUND exception (ORA-06592)',
          explanation: 'A PL/SQL CASE statement requires a matching branch or ELSE; otherwise it throws CASE_NOT_FOUND. SQL CASE expressions return NULL instead.',
        },
        toolbox: ['IF / ELSIF / ELSE', 'CASE Expression', 'FOR i IN 1..N', 'WHILE Loop', 'Cursor FOR Loop', 'PLS_INTEGER'],
      },
      {
        id: 'oracle-plsql-exceptions',
        title: 'Exception Handling, PRAGMA EXCEPTION_INIT & Custom Errors',
        subtitle: 'Turn raw ORA- codes into safe rollbacks and clear ByteBite business messages',
        readTimeMinutes: 9,
        storyHook:
          'When an unhandled `ORA-02292` (foreign key child record exists) bubbles straight to the ByteBite mobile app, users see gibberish and your transaction might stay half-finished. Proper PL/SQL **exception handling** traps errors by name, logs diagnostics, and surfaces clear business rules.',
        sections: [
          {
            heading: '1. Predefined vs Named vs User-Defined Exceptions',
            body: [
              'Oracle predefines names for common errors like `NO_DATA_FOUND` (`ORA-01403`), `TOO_MANY_ROWS` (`ORA-01422`), `DUP_VAL_ON_INDEX` (`ORA-00001`), and `ZERO_DIVIDE` (`ORA-01476`).',
              'Thousands of other Oracle errors (like `ORA-02292` child record found) have a number but no built-in name. Use `PRAGMA EXCEPTION_INIT(my_exc, -2292);` to bind a readable name at compile time so you can catch it explicitly without resorting to a lazy catch-all.',
            ],
            callout: {
              type: 'watch-out',
              title: 'The Cardinal Sin: WHEN OTHERS THEN NULL',
              text: 'Swallowing errors silently hides failed inserts, corrupted balances, and deadlocks. In `WHEN OTHERS`, always capture `SQLCODE` and `SQLERRM` (and `DBMS_UTILITY.FORMAT_ERROR_BACKTRACE`), log them, and re-raise with `RAISE;` so callers know the transaction failed.',
            },
          },
          {
            heading: '2. Raising Business Rule Errors with RAISE_APPLICATION_ERROR',
            body: [
              'Use `RAISE_APPLICATION_ERROR(error_number, message)` with a negative integer reserved for user apps (`-20000` through `-20999`) to abort execution and send a clear message back to JDBC, Python (`oracledb`), or SQL*Plus.',
            ],
            tablePreview: {
              title: 'Key Oracle Exception Tools',
              columns: ['Tool / Name', 'ORA Code / Range', 'Purpose'],
              rows: [
                ['NO_DATA_FOUND', 'ORA-01403', 'SELECT INTO returned 0 rows'],
                ['TOO_MANY_ROWS', 'ORA-01422', 'SELECT INTO returned 2+ rows'],
                ['PRAGMA EXCEPTION_INIT', 'Any ORA- error', 'Attach a custom name to an unnamed ORA error'],
                ['RAISE_APPLICATION_ERROR', '-20000 to -20999', 'Raise custom business error with message'],
                ['FORMAT_ERROR_BACKTRACE', 'DBMS_UTILITY', 'Exact line number where the error originated'],
              ],
              caption: 'Always place WHEN OTHERS as the very last handler in the EXCEPTION block.',
            },
          },
          {
            heading: '3. Safe Restaurant Deletion Pattern',
            body: [
              'The block below demonstrates `PRAGMA EXCEPTION_INIT`, `NO_DATA_FOUND`, `RAISE_APPLICATION_ERROR`, and safe `WHEN OTHERS` logging with `RAISE;`.',
            ],
            codeBlocks: [
              {
                title: 'Handling ORA-02292 & Business Rules Cleanly',
                language: 'sql',
                code: `DECLARE
  e_has_orders EXCEPTION;
  PRAGMA EXCEPTION_INIT(e_has_orders, -2292);
  v_rest_id    restaurants.restaurant_id%TYPE := 10;
BEGIN
  IF v_rest_id <= 0 THEN
    RAISE_APPLICATION_ERROR(-20001, 'Restaurant ID must be positive.');
  END IF;

  DELETE FROM restaurants WHERE restaurant_id = v_rest_id;

  IF SQL%ROWCOUNT = 0 THEN
    RAISE NO_DATA_FOUND;
  END IF;

  COMMIT;
EXCEPTION
  WHEN e_has_orders THEN
    ROLLBACK;
    RAISE_APPLICATION_ERROR(-20002, 'Cannot delete restaurant with existing orders.');
  WHEN NO_DATA_FOUND THEN
    DBMS_OUTPUT.PUT_LINE('No restaurant found for ID ' || v_rest_id);
  WHEN OTHERS THEN
    ROLLBACK;
    DBMS_OUTPUT.PUT_LINE('Err ' || SQLCODE || ': ' || SQLERRM);
    DBMS_OUTPUT.PUT_LINE(DBMS_UTILITY.FORMAT_ERROR_BACKTRACE);
    RAISE;
END;
/`,
                expectedOutput: `ORA-20002: Cannot delete restaurant with existing orders.
ORA-06512: at line 20`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which integer range is reserved by Oracle for `RAISE_APPLICATION_ERROR` custom error numbers?',
          options: [
            '-20000 to -20999',
            '-1000 to -1999',
            '50000 to 59999',
            '-100 to -500',
          ],
          answer: '-20000 to -20999',
          explanation: 'Oracle reserves error codes -20000 through -20999 exclusively for user-defined application errors via RAISE_APPLICATION_ERROR.',
        },
        toolbox: ['NO_DATA_FOUND', 'TOO_MANY_ROWS', 'WHEN OTHERS', 'PRAGMA EXCEPTION_INIT', 'RAISE_APPLICATION_ERROR', 'FORMAT_ERROR_BACKTRACE'],
      },
    ],
  },
  {
    id: 'oracle-ch9-packages-triggers',
    track: 'oracle',
    numberLabel: 'Phase 3 · Lesson 9',
    title: 'Packages, Bulk PL/SQL & Triggers',
    tagline: 'Organize code into packages, eliminate SQL/PLSQL context switches, and dodge mutating-table errors.',
    summary:
      'Build modular Package Spec vs Body architectures, accelerate batch DML 10x–50x using BULK COLLECT LIMIT and FORALL, and solve ORA-04091 mutating table errors cleanly with compound triggers.',
    topics: [
      {
        id: 'oracle-procedures-functions-packages',
        title: 'Stored Procedures, Functions & Package Architecture',
        subtitle: 'Separate public API contracts from private implementation inside Oracle Packages',
        readTimeMinutes: 9,
        visualId: 'oracle-package',
        storyHook:
          'Standalone procedures and functions work for one-off tasks, but once ByteBite has 40 order-related routines, the schema turns into spaghetti. **Oracle Packages** group related procedures, functions, types, and private helpers into one cached unit with a clean public interface.',
        sections: [
          {
            heading: '1. Procedure vs Function vs Package',
            body: [
              'A **Procedure** performs an action (e.g., `cancel_order`) and uses `IN`, `OUT`, or `IN OUT` parameters. A **Function** computes and returns a value (`RETURN NUMBER`) so it can be called inside SQL `SELECT` or `WHERE` clauses — provided it does not perform DML side effects.',
              'A **Package** splits code into two database objects: the **Specification (Spec)** declares what callers are allowed to see, and the **Body** contains the actual SQL and private helper functions hidden from outside callers.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Zero Recompilation Storm',
              text: 'If you tune a query inside a **Package Body**, dependent packages, views, and applications stay **VALID** because the public **Package Spec** never changed. With standalone procedures, every signature tweak ripples invalidations across the schema.',
            },
          },
          {
            heading: '2. Benefits of Oracle Packages in Production',
            body: [
              'When any session calls one routine in a package, Oracle loads the entire package into the SGA shared pool and caches package-level variables in that session\'s PGA.',
            ],
            tablePreview: {
              title: 'Package Spec vs Package Body',
              columns: ['Aspect', 'Package Spec', 'Package Body'],
              rows: [
                ['Visibility', 'Public contract (like a header file)', 'Private implementation'],
                ['Contains', 'Signatures, public types, constants', 'Full logic, private helpers, cursors'],
                ['Can exist alone?', 'Yes (constants/types only)', 'No — requires matching Spec'],
                ['Recompile invalidates callers?', 'Yes', 'No (callers remain VALID)'],
              ],
              caption: 'Watch out for ORA-04068 if you recompile a stateful package while active sessions hold its variables.',
            },
          },
          {
            heading: '3. Building the ByteBite order_pkg',
            body: [
              'Below is a minimal, production-style `order_pkg` exposing `calc_tax` (public function) and `place_order` (public procedure) while keeping `log_audit` private inside the body.',
            ],
            codeBlocks: [
              {
                title: 'ByteBite Package Spec & Body',
                language: 'sql',
                code: `-- Public specification
CREATE OR REPLACE PACKAGE order_pkg AS
  c_tax_rate CONSTANT NUMBER := 0.08;

  FUNCTION calc_tax(p_subtotal IN NUMBER) RETURN NUMBER;

  PROCEDURE apply_discount(
    p_order_id IN  orders.order_id%TYPE,
    p_pct      IN  NUMBER,
    p_new_tot  OUT orders.total_amount%TYPE
  );
END order_pkg;
/

-- Private implementation body
CREATE OR REPLACE PACKAGE BODY order_pkg AS
  PROCEDURE log_audit(p_msg IN VARCHAR2) IS
  BEGIN
    DBMS_OUTPUT.PUT_LINE('[AUDIT] ' || p_msg);
  END log_audit;

  FUNCTION calc_tax(p_subtotal IN NUMBER) RETURN NUMBER IS
  BEGIN
    RETURN ROUND(p_subtotal * c_tax_rate, 2);
  END calc_tax;

  PROCEDURE apply_discount(
    p_order_id IN  orders.order_id%TYPE,
    p_pct      IN  NUMBER,
    p_new_tot  OUT orders.total_amount%TYPE
  ) IS
  BEGIN
    UPDATE orders
       SET total_amount = ROUND(total_amount * (1 - p_pct / 100), 2)
     WHERE order_id = p_order_id
    RETURNING total_amount INTO p_new_tot;

    log_audit('Order ' || p_order_id || ' discounted to ' || p_new_tot);
  END apply_discount;
END order_pkg;
/`,
                expectedOutput: `Package ORDER_PKG created.
Package Body ORDER_PKG created.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which architectural advantage happens when you optimize a SQL query strictly inside a Package Body without touching the Package Spec?',
          options: [
            'Dependent objects remain VALID and do not trigger cascading recompilation',
            'Oracle automatically converts the package into a Materialized View',
            'All active transactions are committed without locking rows',
            'The function becomes executable without GRANT EXECUTE privileges',
          ],
          answer: 'Dependent objects remain VALID and do not trigger cascading recompilation',
          explanation: 'Callers depend on the Package Spec signature, not the Body. Editing only the Body preserves dependency validity across the schema.',
        },
        toolbox: ['Package Spec', 'Package Body', 'IN / OUT / IN OUT', 'Private Helpers', 'RETURNING INTO', 'ORA-04068'],
      },
      {
        id: 'oracle-cursors-bulk-collect',
        title: 'Explicit Cursors, BULK COLLECT LIMIT & FORALL',
        subtitle: 'Eliminate slow-by-slow PL/SQL ↔ SQL context switches',
        readTimeMinutes: 10,
        storyHook:
          'A junior engineer writes a cursor `FOR` loop updating 500,000 ByteBite `orders` one row at a time — it takes 14 minutes. Switching the exact same logic to **`BULK COLLECT LIMIT` + `FORALL`** drops runtime to 8 seconds by slashing **context switches** between the PL/SQL and SQL engines.',
        sections: [
          {
            heading: '1. Why Row-by-Row Loops Are Slow ("Slow-by-Slow")',
            body: [
              'Oracle runs two separate engines inside the server: the **PL/SQL engine** (loops, `IF`, variables) and the **SQL engine** (table scans, updates, undo/redo). Every time a loop fetches one row or executes one `UPDATE`, Oracle performs a CPU **context switch** between engines.',
              '100,000 rows inside a naive loop causes **100,000+ round-trip switches**. `BULK COLLECT` fetches arrays of rows in a single trip, and `FORALL` binds an entire array of values to the SQL engine in one trip.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Use Unbounded BULK COLLECT in Production',
              text: 'Writing `SELECT ... BULK COLLECT INTO l_tab FROM orders` with no `LIMIT` loads the entire 50-million-row table into PGA memory and crashes the session with `ORA-04030: out of process memory`. Always pair explicit cursors with `LIMIT 1000` (typically 100–5,000 rows).',
            },
          },
          {
            heading: '2. Explicit Cursor Attributes & FORALL',
            body: [
              'Explicit cursors follow four steps: `OPEN`, `FETCH ... BULK COLLECT ... LIMIT`, process with `FORALL`, and `CLOSE`. Note that `FORALL` is **not** a loop — it is a single declarative bulk-bind statement. Adding `SAVE EXCEPTIONS` lets valid rows succeed while capturing failing row indexes in `SQL%BULK_EXCEPTIONS`.',
            ],
            tablePreview: {
              title: 'Row-by-Row Loop vs Bulk PL/SQL (500K Rows)',
              columns: ['Approach', 'Engine Context Switches', 'PGA Memory Risk', 'Typical Runtime'],
              rows: [
                ['Cursor FOR + UPDATE', '~500,000+', 'Very Low', '10–15 min'],
                ['BULK COLLECT (no LIMIT) + FORALL', '~2', 'CRITICAL (ORA-04030)', 'Fast if it fits'],
                ['BULK COLLECT LIMIT 1000 + FORALL', '~1,000', 'Bounded & Safe', '5–12 sec'],
              ],
              caption: 'Always prefer pure SQL first; use BULK COLLECT LIMIT + FORALL only when procedural logic is truly required.',
            },
          },
          {
            heading: '3. Production Batch Archive Template',
            body: [
              'Study how `EXIT WHEN l_ids.COUNT = 0;` is checked immediately after `FETCH`, **not** `EXIT WHEN c_old%NOTFOUND;` — otherwise the final partial batch (say 420 rows) would be skipped!',
            ],
            codeBlocks: [
              {
                title: 'Chunked BULK COLLECT LIMIT 1000 + FORALL with SAVE EXCEPTIONS',
                language: 'sql',
                code: `DECLARE
  CURSOR c_delivered IS
    SELECT order_id
      FROM orders
     WHERE status = 'DELIVERED'
       AND ordered_at < ADD_MONTHS(SYSDATE, -12);

  TYPE t_id_tab IS TABLE OF orders.order_id%TYPE;
  l_ids t_id_tab;
BEGIN
  OPEN c_delivered;
  LOOP
    FETCH c_delivered BULK COLLECT INTO l_ids LIMIT 1000;
    EXIT WHEN l_ids.COUNT = 0;

    FORALL i IN 1 .. l_ids.COUNT SAVE EXCEPTIONS
      UPDATE orders
         SET status = 'ARCHIVED'
       WHERE order_id = l_ids(i);
  END LOOP;
  CLOSE c_delivered;
  COMMIT;
EXCEPTION
  WHEN OTHERS THEN
    IF c_delivered%ISOPEN THEN
      CLOSE c_delivered;
    END IF;
    RAISE;
END;
/`,
                expectedOutput: `PL/SQL procedure successfully completed.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Inside a `BULK COLLECT ... LIMIT 1000` loop, why must you exit with `EXIT WHEN l_ids.COUNT = 0` instead of `EXIT WHEN c_delivered%NOTFOUND` right after the `FETCH`?',
          options: [
            'When the last partial batch fetches e.g. 300 rows (< 1000), %NOTFOUND becomes TRUE immediately and you would skip processing those final 300 rows',
            '%NOTFOUND is not supported on explicit cursors in Oracle 19c',
            'l_ids.COUNT automatically closes the cursor handle',
            'EXIT WHEN c_delivered%NOTFOUND causes ORA-04030 memory exhaustion',
          ],
          answer: 'When the last partial batch fetches e.g. 300 rows (< 1000), %NOTFOUND becomes TRUE immediately and you would skip processing those final 300 rows',
          explanation: 'Oracle sets %NOTFOUND as soon as fewer than LIMIT rows are returned, even though those remaining rows are validly sitting in l_ids. Checking l_ids.COUNT = 0 ensures every final partial batch is processed.',
        },
        toolbox: ['Explicit Cursors', 'BULK COLLECT LIMIT', 'FORALL', 'SAVE EXCEPTIONS', 'Context Switches', 'ORA-04030'],
      },
      {
        id: 'oracle-triggers-mutating',
        title: 'Triggers & Solving ORA-04091 Mutating Table Errors',
        subtitle: 'Master BEFORE/AFTER triggers, :OLD/:NEW, and Compound Triggers',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite writes a row-level trigger on `orders` that queries `SELECT COUNT(*) FROM orders` to enforce a maximum of 5 open orders per customer. The very first `INSERT` crashes with **`ORA-04091: table ORDERS is mutating, trigger/function may not see it`**. Understanding why — and fixing it with a **Compound Trigger** — is a classic Oracle interview favorite.',
        sections: [
          {
            heading: '1. Trigger Timing & Row Correlation Names',
            body: [
              'DML triggers fire `BEFORE` or `AFTER` an `INSERT`, `UPDATE`, or `DELETE`. Row-level triggers (`FOR EACH ROW`) give you `:OLD` (prior column values) and `:NEW` (incoming column values) so you can validate rules or stamp audit columns like `updated_at`.',
              'Statement-level triggers (no `FOR EACH ROW`) fire **once** per SQL statement and cannot reference `:OLD` or `:NEW`, but they **are** allowed to query the table safely because the row mutation is already finished (in `AFTER` timing).',
            ],
            tablePreview: {
              title: 'Availability of :OLD and :NEW in Row-Level Triggers',
              columns: ['DML Event', ':OLD Values', ':NEW Values'],
              rows: [
                ['INSERT', 'All NULL', 'Incoming row (modifiable in BEFORE)'],
                ['UPDATE', 'Existing row before change', 'Updated row (modifiable in BEFORE)'],
                ['DELETE', 'Existing row being removed', 'All NULL'],
              ],
              caption: 'Never put COMMIT or ROLLBACK inside a standard DML trigger — Oracle raises ORA-04092.',
            },
          },
          {
            heading: '2. Why ORA-04091 Mutating Table Happens',
            body: [
              'A table is **mutating** while a DML statement is halfway through modifying its rows. Oracle forbids a row-level trigger from issuing a `SELECT` against that same table because the answer would depend on arbitrary internal row-processing order, breaking read consistency.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'The Cleanest Modern Fix: Compound Triggers (11g–23ai)',
              text: 'A **Compound Trigger** bundles `BEFORE STATEMENT`, `AFTER EACH ROW`, and `AFTER STATEMENT` inside one object sharing package-like state. Collect affected `customer_id` values in a collection during `AFTER EACH ROW`, then query `orders` **once** safely in `AFTER STATEMENT` after mutation completes.',
            },
          },
          {
            heading: '3. Solving the 5-Open-Order Limit with a Compound Trigger',
            body: [
              'Notice how `t_cust_set` stores distinct affected `customer_id` values during row processing, and `AFTER STATEMENT` validates the count with zero `ORA-04091` risk.',
            ],
            codeBlocks: [
              {
                title: 'Compound Trigger Preventing ORA-04091 on ByteBite Orders',
                language: 'sql',
                code: `CREATE OR REPLACE TRIGGER trg_max_open_orders
FOR INSERT OR UPDATE OF status, customer_id ON orders
COMPOUND TRIGGER

  TYPE t_cust_map IS TABLE OF BOOLEAN INDEX BY PLS_INTEGER;
  g_customers t_cust_map;

  AFTER EACH ROW IS
  BEGIN
    IF :NEW.status = 'PENDING' THEN
      g_customers(:NEW.customer_id) := TRUE;
    END IF;
  END AFTER EACH ROW;

  AFTER STATEMENT IS
    v_cid  PLS_INTEGER;
    v_open PLS_INTEGER;
  BEGIN
    v_cid := g_customers.FIRST;
    WHILE v_cid IS NOT NULL LOOP
      SELECT COUNT(*)
        INTO v_open
        FROM orders
       WHERE customer_id = v_cid
         AND status = 'PENDING';

      IF v_open > 5 THEN
        RAISE_APPLICATION_ERROR(
          -20010,
          'Customer ' || v_cid || ' exceeds max 5 pending orders.'
        );
      END IF;
      v_cid := g_customers.NEXT(v_cid);
    END LOOP;
  END AFTER STATEMENT;

END trg_max_open_orders;
/`,
                expectedOutput: `Trigger TRG_MAX_OPEN_ORDERS created.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why does Oracle raise `ORA-04091` when a `FOR EACH ROW` trigger on `orders` runs `SELECT COUNT(*) FROM orders`?',
          options: [
            'The table is mid-change (mutating), so querying it from a row-level trigger would yield inconsistent results depending on row processing order',
            'Triggers are never allowed to execute SELECT statements against any table',
            'COUNT(*) requires a COMMIT inside the trigger before running',
            ':NEW and :OLD cannot be used inside the same trigger body',
          ],
          answer: 'The table is mid-change (mutating), so querying it from a row-level trigger would yield inconsistent results depending on row processing order',
          explanation: 'Oracle blocks row-level triggers from querying the mutating table itself to preserve deterministic read consistency. Collecting keys in AFTER EACH ROW and checking in AFTER STATEMENT via a Compound Trigger solves this cleanly.',
        },
        toolbox: ['BEFORE / AFTER', ':OLD / :NEW', 'FOR EACH ROW', 'ORA-04091 Mutating Table', 'Compound Trigger', 'ORA-04092'],
      },
    ],
  },
  {
    id: 'oracle-ch10-storage-partition',
    track: 'oracle',
    numberLabel: 'Phase 3 · Lesson 10',
    title: 'Storage, Indexes & Partitioning',
    tagline: 'Trace data from Tablespaces to OS Datafiles, pick the right Oracle index, and partition 100M+ ByteBite orders.',
    summary:
      'Understand Oracle\'s logical-to-physical storage hierarchy (Tablespace -> Segment -> Extent -> Block -> Datafile), compare B-Tree, Bitmap, Function-Based, Reverse Key, and Invisible indexes, and implement Range, List, Hash, and Interval Partitioning with Local vs Global indexes.',
    topics: [
      {
        id: 'oracle-tablespaces-segments',
        title: 'Logical vs Physical Storage: Tablespaces to Data Blocks',
        subtitle: 'Understand where ByteBite table rows actually live on disk',
        readTimeMinutes: 8,
        storyHook:
          'When ByteBite\'s midnight ETL fails with **`ORA-01653: unable to extend table BYTEBITE.ORDERS by 1024 in tablespace USERS`**, you need to know instantly how Oracle maps a logical table onto physical `.dbf` files so you fix the bottleneck instead of guessing.',
        sections: [
          {
            heading: '1. The Five-Layer Storage Hierarchy',
            body: [
              'Oracle cleanly separates **logical** structures (what developers and SQL see) from **physical** OS files (what SAN/cloud storage admins see). Understanding this chain makes disk alerts, fragmentation, and I/O sizing straightforward.',
              'At the top, a **Tablespace** is a logical storage container backed by one or more physical **Datafiles**. Inside a tablespace, each table, index, or partition owns a **Segment**, which grows in chunks called **Extents**, each made of contiguous **Oracle Data Blocks** (commonly 8 KB).',
            ],
            tablePreview: {
              title: 'Oracle Logical-to-Physical Storage Hierarchy',
              columns: ['Layer', 'Logical / Physical', 'ByteBite Example', 'Key Fact'],
              rows: [
                ['Tablespace', 'Logical', 'BYTEBITE_DATA', 'Can span multiple physical datafiles'],
                ['Segment', 'Logical', 'Table ORDERS / Index PK_ORDERS', 'One segment per non-partitioned object'],
                ['Extent', 'Logical', 'Contiguous 1 MB / 8 MB chunk', 'Allocated automatically when segment grows'],
                ['Data Block', 'Logical (smallest I/O unit)', '8 KB block (DB_BLOCK_SIZE)', 'Holds multiple rows + ITL transaction slots'],
                ['Datafile', 'Physical OS file', '/u02/oradata/bytebite01.dbf', 'Autoextend up to 32 GB for smallfile 8K TBS'],
              ],
              caption: 'Bigfile tablespaces support a single massive datafile (up to 128 TB at 32K block size) — ideal for cloud storage.',
            },
          },
          {
            heading: '2. Free Space & Row Migration Awareness',
            body: [
              'Each data block reserves a percentage of free space (`PCTFREE`, default `10%`) for future `UPDATE` statements that widen rows. If a row grows and no longer fits inside its original block, Oracle **migrates** the row to a new block and leaves a forwarding pointer behind — causing **two** logical reads per row lookup instead of one.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Diagnosing Space Before 2 AM Pages',
              text: 'Use `DBA_SEGMENTS` to spot your fastest-growing tables (`orders`, `order_items`) and `DBA_DATA_FILES` (plus `MAXBYTES`) to see whether a datafile can still autoextend or is about to hit the 32 GB smallfile ceiling.',
            },
          },
          {
            heading: '3. Inspecting Segments & Tablespace Usage',
            body: [
              'Run these two dictionary queries to inspect ByteBite segment sizes and check datafile headroom.',
            ],
            codeBlocks: [
              {
                title: 'Inspecting ByteBite Storage & Adding a Datafile',
                language: 'sql',
                code: `-- Top ByteBite segments consuming disk
SELECT segment_name, segment_type, tablespace_name,
       ROUND(bytes / 1024 / 1024, 1) AS size_mb
  FROM user_segments
 ORDER BY bytes DESC;

-- Check tablespace free space & autoextend headroom (DBA)
SELECT tablespace_name, file_name,
       ROUND(bytes / 1024 / 1024, 1) AS cur_mb,
       ROUND(maxbytes / 1024 / 1024, 1) AS max_mb,
       autoextensible
  FROM dba_data_files
 WHERE tablespace_name = 'BYTEBITE_DATA';

-- Expand storage when ORA-01653 threatens
ALTER TABLESPACE bytebite_data
  ADD DATAFILE '/u02/oradata/bytebite02.dbf' SIZE 2G AUTOEXTEND ON MAXSIZE 30G;`,
                expectedOutput: `SEGMENT_NAME   SEGMENT_TYPE  TABLESPACE_NAME  SIZE_MB
-------------  ------------  ---------------  -------
ORDER_ITEMS    TABLE         BYTEBITE_DATA     1420.5
ORDERS         TABLE         BYTEBITE_DATA      890.0
IDX_ORD_CUST   INDEX         BYTEBITE_IDX       210.3

Tablespace BYTEBITE_DATA altered.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which ordering correctly traces Oracle storage from the broadest logical container down to the smallest logical I/O unit?',
          options: [
            'Tablespace -> Segment -> Extent -> Data Block',
            'Segment -> Tablespace -> Data Block -> Extent',
            'Extent -> Segment -> Datafile -> Tablespace',
            'Data Block -> Extent -> Tablespace -> Segment',
          ],
          answer: 'Tablespace -> Segment -> Extent -> Data Block',
          explanation: 'A Tablespace contains Segments (tables/indexes); each Segment grows by allocating Extents; each Extent is composed of contiguous Oracle Data Blocks.',
        },
        toolbox: ['Tablespace', 'Segment', 'Extent', 'Data Block (8 KB)', 'Datafile', 'ORA-01653 / PCTFREE'],
      },
      {
        id: 'oracle-index-types',
        title: 'Oracle Index Types: B-Tree, Bitmap, FBI, Reverse & Invisible',
        subtitle: 'Choose the exact index architecture for OLTP lookups vs analytical slicing',
        readTimeMinutes: 9,
        storyHook:
          'Putting a standard B-Tree index on `orders.status` (only 4 distinct values) wastes space, while putting a **Bitmap index** on an OLTP table causes brutal row-lock contention. Knowing Oracle\'s five specialized index types saves both latency and production outages.',
        sections: [
          {
            heading: '1. Matching the Index to the Workload',
            body: [
              '**B-Tree** is Oracle\'s default balanced-tree index — ideal for high-cardinality OLTP lookups (`customer_id`, `order_id`, email). **Bitmap** indexes store compressed bit vectors per distinct value — phenomenal for low-cardinality data warehouse filters (`status`, `city`, `is_veg`), combining multiple conditions via instant bitwise `AND`/`OR`.',
              'A **Function-Based Index (FBI)** precomputes expressions like `LOWER(email)` or `TRUNC(ordered_at)` so queries do not accidentally disable index usage. A **Reverse Key** index reverses the bytes of monotonically increasing sequence keys (`order_id`) to scatter inserts across leaf blocks and stop right-hand buffer-busy waits in RAC.',
            ],
            tablePreview: {
              title: 'Oracle Index Selection Matrix',
              columns: ['Index Type', 'Best For', 'Watch-Out'],
              rows: [
                ['B-Tree', 'High cardinality, OLTP point & range queries', 'Does NOT store completely NULL keys'],
                ['Bitmap', 'Low cardinality, DW / read-heavy analytics', 'Locks entire key range chunk -> terrible for OLTP DML'],
                ['Function-Based', 'WHERE LOWER(email) = :e or TRUNC(dt) = ...', 'Predicate must match the indexed expression'],
                ['Reverse Key', 'Sequence PK hot-block contention (RAC)', 'Cannot serve range scans (BETWEEN, >)'],
                ['Invisible', 'Testing index removal safely in production', 'Still maintained on DML until dropped'],
              ],
              caption: 'Set an index INVISIBLE before dropping it — if queries stay fast, drop it; if they regress, flip it back VISIBLE in 1 ms.',
            },
          },
          {
            heading: '2. Zero-Risk Testing with Invisible Indexes',
            body: [
              'In legacy databases nobody dares drop an unused index for fear of breaking a quarterly finance report. Oracle lets you run `ALTER INDEX idx_name INVISIBLE;`. The optimizer immediately ignores it for new queries, while Oracle continues updating it on DML so reverting takes milliseconds instead of a 2-hour rebuild.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Use Bitmap Indexes on High-Concurrency OLTP Tables',
              text: 'A single `UPDATE orders SET status = \'DELIVERED\'` can lock a bitmap chunk covering **thousands** of unrelated customer rows. Other checkout sessions updating different orders stall behind `enq: TX - row lock contention`.',
            },
          },
          {
            heading: '3. Creating Specialized ByteBite Indexes',
            body: [
              'Notice how each index below targets a specific ByteBite query pattern cleanly.',
            ],
            codeBlocks: [
              {
                title: 'B-Tree, Function-Based, Bitmap & Invisible Indexes',
                language: 'sql',
                code: `-- 1. Composite B-Tree (equality column first, range column second)
CREATE INDEX idx_ord_cust_dt ON orders (customer_id, ordered_at DESC);

-- 2. Function-Based Index for case-insensitive customer login
CREATE INDEX idx_cust_lower_email ON customers (LOWER(email));

-- 3. Bitmap Index ONLY on read-heavy reporting clone / DW fact table
CREATE BITMAP INDEX bmx_ord_fact_status ON orders_fact (status);

-- 4. Reverse Key Index to eliminate hot right-edge inserts
CREATE INDEX idx_ord_id_rev ON orders (order_id) REVERSE;

-- 5. Safely hide a suspected redundant index before dropping
ALTER INDEX idx_ord_old INVISIBLE;
-- If regression occurs, restore instantly:
ALTER INDEX idx_ord_old VISIBLE;`,
                expectedOutput: `Index IDX_ORD_CUST_DT created.
Index IDX_CUST_LOWER_EMAIL created.
Bitmap index BMX_ORD_FACT_STATUS created.
Index IDX_ORD_ID_REV created.
Index IDX_ORD_OLD altered.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which index type solves right-hand hot-block contention caused by monotonic sequence inserts in RAC, and what trade-off does it introduce?',
          options: [
            'Reverse Key index — eliminates hot leaf inserts, but cannot satisfy range scans (>, <, BETWEEN)',
            'Bitmap index — eliminates leaf splits, but slows SELECT COUNT(*)',
            'Function-Based index — scatters rows, but disables UNIQUE constraints',
            'Invisible index — stops lock contention, but drops all statistics',
          ],
          answer: 'Reverse Key index — eliminates hot leaf inserts, but cannot satisfy range scans (>, <, BETWEEN)',
          explanation: 'Reversing key bytes spreads sequential inserts evenly across B-Tree leaf blocks, but destroys natural sort order so range scans cannot use the index.',
        },
        toolbox: ['B-Tree Index', 'Bitmap Index', 'Function-Based Index', 'Reverse Key', 'Invisible Index', 'Composite Ordering'],
      },
      {
        id: 'oracle-partitioning',
        title: 'Partitioning: Range, List, Hash, Interval & Indexes',
        subtitle: 'Prune billions of ByteBite orders down to a single month segment',
        readTimeMinutes: 10,
        storyHook:
          'When ByteBite\'s `orders` table crosses 200 million rows, archiving last year\'s data with `DELETE` generates mountains of undo/redo and locks the table for hours. With **Interval Range Partitioning**, Oracle automatically spawns one monthly segment and archiving becomes a 1-second metadata `DROP PARTITION`.',
        sections: [
          {
            heading: '1. Four Core Partitioning Strategies',
            body: [
              '**Partition Pruning** lets the optimizer skip irrelevant partitions entirely when a query filters on the partition key (e.g., `WHERE ordered_at >= DATE \'2026-03-01\'`).',
              '**Interval Partitioning** extends `RANGE` partitioning so you never wake up on the 1st of the month to `ORA-14400: inserted partition key does not map to any partition` — Oracle creates the new monthly partition automatically on the first insert.',
            ],
            tablePreview: {
              title: 'Oracle Partitioning Methods',
              columns: ['Strategy', 'Partition Key Example', 'Primary Strength'],
              rows: [
                ['RANGE', 'ordered_at (fixed boundaries)', 'Time-series queries & rolling retention'],
                ['INTERVAL', 'ordered_at + NUMTOYMINTERVAL(1,\'MONTH\')', 'Auto-creates future monthly partitions'],
                ['LIST', 'region (\'WEST\', \'EAST\', \'EU\')', 'Discrete categorical/regional data isolation'],
                ['HASH', 'customer_id (PARTITIONS 16)', 'Evens out hot spots when no natural range exists'],
              ],
              caption: 'Composite partitioning (e.g. RANGE-HASH) combines time pruning with even parallel distribution.',
            },
          },
          {
            heading: '2. Local vs Global Partitioned Indexes',
            body: [
              'A **Local Index** is partitioned identically to the base table (1-to-1). Dropping or truncating a monthly partition keeps every remaining local index partition **USABLE** with zero rebuilds.',
              'A **Global Index** spans the entire table (e.g., enforcing a global `UNIQUE (order_id)` across all months). Dropping an old partition **invalidates** a global index unless you append `UPDATE GLOBAL INDEXES` (which is asynchronous in Oracle 12c+/19c/23ai).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Rule of Thumb for Architects',
              text: 'Prefer **LOCAL** indexes whenever the partition key is included in the query (or for warehouse facts). Use **GLOBAL** indexes sparingly — mainly for OLTP primary keys or cross-partition point lookups.',
            },
          },
          {
            heading: '3. Creating an Interval-Partitioned Orders Table',
            body: [
              'Define one anchor partition (`p_init`), attach `INTERVAL (NUMTOYMINTERVAL(1, \'MONTH\'))`, and add a `LOCAL` index for effortless monthly maintenance.',
            ],
            codeBlocks: [
              {
                title: 'Interval Range Partitioning + Local Index + Instant Purge',
                language: 'sql',
                code: `CREATE TABLE orders_part (
  order_id      NUMBER        NOT NULL,
  customer_id   NUMBER        NOT NULL,
  restaurant_id NUMBER        NOT NULL,
  status        VARCHAR2(20)  NOT NULL,
  total_amount  NUMBER(10,2)  NOT NULL,
  ordered_at    DATE          NOT NULL
)
PARTITION BY RANGE (ordered_at)
INTERVAL (NUMTOYMINTERVAL(1, 'MONTH')) (
  PARTITION p_2025_01 VALUES LESS THAN (DATE '2025-02-01')
);

-- Local index stays USABLE when dropping old months
CREATE INDEX idx_op_cust_local
  ON orders_part (customer_id, ordered_at) LOCAL;

-- Instant metadata drop (no slow row-by-row DELETE!)
ALTER TABLE orders_part
  DROP PARTITION FOR (DATE '2025-01-15')
  UPDATE GLOBAL INDEXES;`,
                expectedOutput: `Table ORDERS_PART created.
Index IDX_OP_CUST_LOCAL created.
Table ORDERS_PART altered.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What happens to a **GLOBAL** index when you run `ALTER TABLE orders_part DROP PARTITION p_2025_01;` WITHOUT the `UPDATE GLOBAL INDEXES` clause?',
          options: [
            'The global index becomes UNUSABLE until rebuilt (unlike LOCAL indexes which stay USABLE)',
            'Oracle automatically converts the global index into a local index',
            'The DROP PARTITION command is converted into a row-by-row DELETE',
            'Nothing — global indexes automatically track dropped partitions without any clause',
          ],
          answer: 'The global index becomes UNUSABLE until rebuilt (unlike LOCAL indexes which stay USABLE)',
          explanation: 'A global index holds ROWIDs spanning all partitions. Dropping a partition without UPDATE GLOBAL INDEXES marks it UNUSABLE, breaking queries that rely on it.',
        },
        toolbox: ['RANGE / LIST / HASH', 'Interval Partitioning', 'Partition Pruning', 'LOCAL Index', 'GLOBAL Index', 'UPDATE GLOBAL INDEXES'],
      },
    ],
  },
  {
    id: 'oracle-ch11-tuning',
    track: 'oracle',
    numberLabel: 'Phase 3 · Lesson 11',
    title: 'Performance Tuning & Execution Plans',
    tagline: 'Read execution plans like an Oracle ACE, diagnose waits with AWR/ASH, and stop hard-parsing storms.',
    summary:
      'Diagnose slow SQL using EXPLAIN PLAN and DBMS_XPLAN.DISPLAY_CURSOR, analyze database bottlenecks via AWR, ASH, ADDM, and top wait events, and apply Bind Variables and optimizer hints responsibly.',
    topics: [
      {
        id: 'oracle-explain-xplan',
        title: 'Execution Plans: EXPLAIN PLAN & DBMS_XPLAN',
        subtitle: 'Spot cardinality misestimates, full scans, and filter vs access predicates',
        readTimeMinutes: 9,
        storyHook:
          'A ByteBite checkout query suddenly jumps from 12 ms to 14 seconds. Guessing randomly wastes hours — reading the **real runtime execution plan** with `DBMS_XPLAN.DISPLAY_CURSOR` shows you in 10 seconds whether Oracle chose a Nested Loop instead of a Hash Join because of stale table stats.',
        sections: [
          {
            heading: '1. EXPLAIN PLAN vs DISPLAY_CURSOR',
            body: [
              '`EXPLAIN PLAN FOR` shows the optimizer\'s **predicted** plan without actually running the SQL. Because it ignores bind-variable peeking and runtime row counts, it can lie on skewed data.',
              '`DBMS_XPLAN.DISPLAY_CURSOR(NULL, NULL, \'ALLSTATS LAST\')` (after running the query with `/*+ GATHER_PLAN_STATISTICS */`) prints **both** estimated rows (`E-Rows`) **and** actual rows (`A-Rows`), exposing stale stats instantly.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'How to Read an Execution Plan Tree',
              text: 'Read the **most indented** child line first, working bottom-up toward parent ID 0. Compare `E-Rows` vs `A-Rows`: if Oracle expected `10` rows and actually received `450,000`, refresh stats (`DBMS_STATS.GATHER_TABLE_STATS`) before touching hints!',
            },
          },
          {
            heading: '2. Access Predicates vs Filter Predicates',
            body: [
              'At the bottom of every `DBMS_XPLAN` output sits the **Predicate Information** section. Understanding `access()` versus `filter()` tells you whether an index actually narrowed the search or merely scanned rows to throw them away later.',
            ],
            tablePreview: {
              title: 'Key DBMS_XPLAN Diagnostics',
              columns: ['Metric / Tag', 'Meaning', 'Red Flag to Watch'],
              rows: [
                ['access("O"."CUSTOMER_ID"=:B1)', 'Used index B-Tree to jump directly to matching keys', 'Missing on large high-selectivity lookups'],
                ['filter("O"."STATUS"=\'PENDING\')', 'Rows were fetched first, then discarded in memory', 'Filter discards 99% of scanned rows'],
                ['E-Rows vs A-Rows', 'Optimizer estimate vs actual runtime rows', '10x–1000x mismatch = stale stats or skewed column'],
                ['Buffers', 'Logical memory block reads', 'Exploding buffers = inefficient join/loop'],
              ],
              caption: 'Cost is an internal relative unit (mostly I/O + CPU); never compare cost numbers across different queries.',
            },
          },
          {
            heading: '3. Pulling Actual Runtime Execution Metrics',
            body: [
              'Always pass `ALLSTATS LAST` with `/*+ GATHER_PLAN_STATISTICS */` in tuning sessions so you compare estimates against reality.',
            ],
            codeBlocks: [
              {
                title: 'Actual Runtime Plan via DBMS_XPLAN.DISPLAY_CURSOR',
                language: 'sql',
                code: `SELECT /*+ GATHER_PLAN_STATISTICS */
       o.order_id, o.total_amount, r.name
  FROM orders o
  JOIN restaurants r ON r.restaurant_id = o.restaurant_id
 WHERE o.customer_id = 42
   AND o.status = 'DELIVERED';

SELECT *
  FROM TABLE(DBMS_XPLAN.DISPLAY_CURSOR(NULL, NULL, 'ALLSTATS LAST'));`,
                expectedOutput: `Plan hash value: 2847109234
----------------------------------------------------------------------------------
| Id | Operation                    | Name            | E-Rows | A-Rows | Buffers|
----------------------------------------------------------------------------------
|  0 | SELECT STATEMENT             |                 |        |     14 |     28 |
|  1 |  NESTED LOOPS                |                 |     12 |     14 |     28 |
|* 2 |   TABLE ACCESS BY INDEX ROWID| ORDERS          |     12 |     14 |     18 |
|* 3 |    INDEX RANGE SCAN          | IDX_ORD_CUST_DT |     20 |     20 |      4 |
|  4 |   TABLE ACCESS BY INDEX ROWID| RESTAURANTS     |      1 |     14 |     10 |
|* 5 |    INDEX UNIQUE SCAN         | PK_RESTAURANTS  |      1 |     14 |      2 |
----------------------------------------------------------------------------------
Predicate Information:
  2 - filter("O"."STATUS"='DELIVERED')
  3 - access("O"."CUSTOMER_ID"=42)
  5 - access("R"."RESTAURANT_ID"="O"."RESTAURANT_ID")`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'In `DBMS_XPLAN.DISPLAY_CURSOR` output, what is the biggest clue that stale statistics caused Oracle to choose a bad join method?',
          options: [
            'A massive discrepancy between E-Rows (estimated) and A-Rows (actual)',
            'The presence of a Plan hash value header',
            'Seeing INDEX UNIQUE SCAN on a primary key',
            'The query having an ID 0 SELECT STATEMENT root node',
          ],
          answer: 'A massive discrepancy between E-Rows (estimated) and A-Rows (actual)',
          explanation: 'When E-Rows is off by orders of magnitude compared to A-Rows, the optimizer bases join orders and algorithms on wrong assumptions. Gathering fresh statistics fixes the root cause.',
        },
        toolbox: ['EXPLAIN PLAN', 'DBMS_XPLAN.DISPLAY_CURSOR', 'GATHER_PLAN_STATISTICS', 'E-Rows vs A-Rows', 'access vs filter', 'DBMS_STATS'],
      },
      {
        id: 'oracle-awr-ash-addm',
        title: 'AWR, ASH, ADDM & Top Oracle Wait Events',
        subtitle: 'Pinpoint whether ByteBite is waiting on disk I/O, row locks, or CPU',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite\'s API slows to a crawl between 12:15 PM and 12:30 PM every Friday lunch rush. Is it storage latency, a missing index, or two batch jobs fighting over the same row? Oracle\'s **AWR**, **ASH**, and **ADDM** telemetry turn guesswork into hard evidence.',
        sections: [
          {
            heading: '1. The Diagnostic Trio: AWR, ASH & ADDM',
            body: [
              '**AWR (Automatic Workload Repository)** takes hourly snapshots of database statistics, top SQL, and wait events (stored in `SYSAUX`). **ASH (Active Session History)** samples active sessions **every 1 second** in memory — letting you zoom into a 3-minute spike between snapshots.',
              '**ADDM (Automatic Database Diagnostic Monitor)** analyzes AWR snapshots automatically and outputs plain-English findings with ranked recommendations and percentage impact.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Licensing Note: Diagnostics Pack',
              text: 'In Oracle Database Enterprise Edition, querying `AWR`, `ASH`, and `ADDM` views (`DBA_HIST_*`, `V$ACTIVE_SESSION_HISTORY`) requires the **Diagnostics Pack** license. On Standard Edition 2, use free **Statspack** instead.',
            },
          },
          {
            heading: '2. Decoding Common Oracle Wait Events',
            body: [
              'Every millisecond a session spends **not** running on CPU is recorded as a specific **wait event**. Reading the top 5 timed foreground events usually points straight to the root cause.',
            ],
            tablePreview: {
              title: 'Top ByteBite Wait Events & First Action',
              columns: ['Wait Event', 'Category', 'What It Usually Means'],
              rows: [
                ['db file sequential read', 'User I/O', 'Single-block index lookup / random disk read'],
                ['db file scattered read', 'User I/O', 'Multi-block full table scan (missing index or big batch)'],
                ['enq: TX - row lock contention', 'Application', 'Two sessions updating/deleting the same row; missing COMMIT'],
                ['log file sync', 'Commit', 'Slow redo log disk flush or excessive tiny commits in a loop'],
                ['library cache: mutex X', 'Concurrency', 'Hard-parsing storm (missing bind variables!)'],
              ],
              caption: 'High CPU with low waits usually points to excessive logical reads (inefficient SQL or nested loops).',
            },
          },
          {
            heading: '3. Querying ASH & Live Blocking Locks',
            body: [
              'Use `V$ACTIVE_SESSION_HISTORY` to see what waited during the last 15 minutes, and `V$SESSION` to immediately spot which session is blocking checkout updates.',
            ],
            codeBlocks: [
              {
                title: 'Inspecting Recent Wait Events & Blocking Sessions',
                language: 'sql',
                code: `-- Top wait events in the last 15 minutes from ASH
SELECT NVL(event, 'ON CPU') AS wait_event,
       COUNT(*) AS samples
  FROM v$active_session_history
 WHERE sample_time > SYSDATE - (15 / 1440)
 GROUP BY NVL(event, 'ON CPU')
 ORDER BY samples DESC
 FETCH FIRST 5 ROWS ONLY;

-- Find who is blocking whom right now (enq: TX contention)
SELECT sid, serial#, username, status, blocking_session, event, sql_id
  FROM v$session
 WHERE blocking_session IS NOT NULL;`,
                expectedOutput: `WAIT_EVENT                     SAMPLES
-----------------------------  -------
enq: TX - row lock contention      184
ON CPU                              92
db file sequential read             41
log file sync                       18

SID  SERIAL#  USERNAME  STATUS  BLOCKING_SESSION  EVENT                          SQL_ID
---  -------  --------  ------  ----------------  -----------------------------  -------------
142    44109  BYTEBITE  ACTIVE                88  enq: TX - row lock contention  8g7k2m1p9q01r`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'During a peak lunch rush, your AWR report shows `enq: TX - row lock contention` consuming 65% of DB time. What is the most likely cause?',
          options: [
            'Multiple sessions are competing to update or delete the exact same row(s) while a blocker holds an uncommitted transaction',
            'Oracle is running a multi-block full table scan on a huge partitioned table',
            'The server ran out of TEMP tablespace for sorting',
            'Queries are missing bind variables and overflowing the shared pool',
          ],
          answer: 'Multiple sessions are competing to update or delete the exact same row(s) while a blocker holds an uncommitted transaction',
          explanation: 'enq: TX - row lock contention indicates transactional row-level blocking — typically an uncommitted update, hot counter row, or unindexed foreign key.',
        },
        toolbox: ['AWR', 'ASH (1s samples)', 'ADDM', 'db file sequential read', 'enq: TX - row lock contention', 'log file sync'],
      },
      {
        id: 'oracle-hints-binds',
        title: 'Optimizer Hints & Bind Variables vs Hard Parsing',
        subtitle: 'Share SQL cursors across 10,000 users and apply hints as a surgical last resort',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite\'s Node.js service builds SQL via string concatenation: `SELECT * FROM orders WHERE order_id = 101`, `102`, `103`... Every single query triggers a full **hard parse** in Oracle\'s Shared Pool, pegging CPU at 100% on `library cache` latches before executing a single row!',
        sections: [
          {
            heading: '1. Bind Variables Stop Hard-Parsing Storms',
            body: [
              'When Oracle receives a SQL statement, it hashes the exact text to check the **Library Cache**. Literal values (`101`, `102`) create **distinct SQL text** every time, forcing expensive syntax checks, optimization, and shared pool memory allocation (**hard parse**).',
              'Replacing literals with **bind variables** (`:order_id`) lets 50,000 requests share **one** compiled execution plan (**soft parse**), slashing CPU and eliminating `ORA-04031` shared pool fragmentation.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Syntax Rule: Hints Never Fail Silently — Wait, They DO!',
              text: 'Oracle optimizer hints use `/*+ HINT */`. If you misspell a hint name or alias (e.g. `/*+ INDX(o idx_foo) */`), Oracle **ignores it silently as a plain SQL comment** with zero error message. Always verify with `DBMS_XPLAN`!',
            },
          },
          {
            heading: '2. Common Oracle Hints (Use Sparingly)',
            body: [
              'Hints override the Cost-Based Optimizer when you have proven knowledge the optimizer lacks. Prefer fixing stats, indexes, or SQL Plan Baselines first so plans can adapt as data grows.',
            ],
            tablePreview: {
              title: 'High-Value Optimizer Hints',
              columns: ['Hint', 'Effect', 'When Appropriate'],
              rows: [
                ['/*+ INDEX(o idx_ord_cust_dt) */', 'Forces index scan on alias o', 'Debugging or confirmed optimizer mischoice'],
                ['/*+ FULL(o) */', 'Forces full table scan', 'Reading >20% of a large table'],
                ['/*+ PARALLEL(o 4) */', 'Parallelizes scan/DML across 4 workers', 'Nightly warehouse ETL or bulk rebuilds'],
                ['/*+ FIRST_ROWS(20) */', 'Optimizes for fastest initial page', 'Paginated mobile UI feeds'],
                ['/*+ APPEND */', 'Direct-path INSERT above HWM', 'Bulk batch loads (locks table exclusively)'],
              ],
              caption: 'Always reference the table ALIAS (e.g. o), not the table name, once a table is aliased in FROM.',
            },
          },
          {
            heading: '3. Bind Variables & Surgical Hint Example',
            body: [
              'Compare the bad literal pattern against clean bind variables and verify a parallel reporting hint cleanly.',
            ],
            codeBlocks: [
              {
                title: 'Bind Variables (Soft Parse) vs Literal Strings (Hard Parse)',
                language: 'sql',
                code: `-- BAD: 100k unique strings = 100k hard parses in Shared Pool
SELECT order_id, total_amount FROM orders WHERE order_id = 104;
SELECT order_id, total_amount FROM orders WHERE order_id = 105;

-- GOOD: Reusable bind variable = 1 hard parse, 99,999 soft parses
VAR b_order_id NUMBER
EXEC :b_order_id := 104;

SELECT order_id, total_amount
  FROM orders
 WHERE order_id = :b_order_id;

-- Surgical hint for nightly DW summary (uses alias "o")
SELECT /*+ FULL(o) PARALLEL(o 4) */
       restaurant_id, SUM(total_amount) AS rev
  FROM orders o
 WHERE status = 'DELIVERED'
 GROUP BY restaurant_id;`,
                expectedOutput: `ORDER_ID  TOTAL_AMOUNT
--------  ------------
     104         62.00

RESTAURANT_ID      REV
-------------  -------
           10  18420.50
           20  12990.00`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which problem is directly solved by replacing SQL string-concatenated literals with bind variables (`:b_order_id`)?',
          options: [
            'Hard-parsing storms, library cache latch contention, and shared pool bloat',
            'Mutating table trigger errors (ORA-04091)',
            'Out-of-space errors in BYTEBITE_DATA tablespace (ORA-01653)',
            'Row migration inside 8 KB data blocks',
          ],
          answer: 'Hard-parsing storms, library cache latch contention, and shared pool bloat',
          explanation: 'Bind variables keep the SQL text identical across executions so Oracle reuses the cached cursor via soft parsing instead of hard parsing every literal.',
        },
        toolbox: ['Bind Variables', 'Hard vs Soft Parse', '/*+ INDEX */', '/*+ PARALLEL */', '/*+ FULL */', 'SQL Plan Baselines'],
      },
    ],
  },
  {
    id: 'oracle-ch12-admin-ha',
    track: 'oracle',
    numberLabel: 'Phase 3 · Lesson 12',
    title: 'Administration, Security & High Availability',
    tagline: 'Lock down ByteBite with VPD, recover human mistakes with RMAN & Flashback, and achieve zero-downtime HA.',
    summary:
      'Enforce least-privilege security with Users, Roles, Profiles, and Virtual Private Database (VPD), master RMAN backups, ArchiveLog mode, and Flashback recovery, and design enterprise HA with Data Guard, RAC, and GoldenGate.',
    topics: [
      {
        id: 'oracle-security-vpd',
        title: 'Users, Roles, Profiles & Virtual Private Database (VPD)',
        subtitle: 'Enforce least privilege and row-level tenant isolation inside the database',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite hosts 2,000 partner restaurants on one shared `orders` table. If a reporting query forgets `WHERE restaurant_id = :my_id`, Taco Nova could see Curry Cloud\'s revenue! **Oracle Virtual Private Database (VPD)** injects that predicate **automatically inside the database engine** on every single query.',
        sections: [
          {
            heading: '1. Least Privilege: Users, Roles & Profiles',
            body: [
              'Never give application services `DBA`, `SYSDBA`, or `GRANT ANY TABLE`. Group minimum needed privileges (`SELECT`, `INSERT`, `UPDATE`) into a **Role**, grant the role to a **User**, and attach a **Profile** to enforce password complexity, failed login lockouts, and idle-session limits.',
            ],
            tablePreview: {
              title: 'Oracle Security Building Blocks',
              columns: ['Object', 'Responsibility', 'ByteBite Example'],
              rows: [
                ['User / Schema', 'Identity + owned database objects', 'app_checkout, bi_reader'],
                ['Role', 'Bundle of object/system privileges', 'role_order_ro (SELECT on orders)'],
                ['Profile', 'Resource & password policy', 'FAILED_LOGIN_ATTEMPTS 5, PASSWORD_LIFE_TIME 90'],
                ['VPD Policy', 'Dynamic row-level WHERE predicate', 'DBMS_RLS injects restaurant_id = SYS_CONTEXT(...)'],
              ],
              caption: 'VPD works transparently across SQL*Plus, JDBC, Python, and BI tools — even if a query forgets a WHERE clause.',
            },
          },
          {
            heading: '2. How VPD (Fine-Grained Access Control) Works',
            body: [
              'You register a PL/SQL policy function via `DBMS_RLS.ADD_POLICY`. Whenever a non-exempt user queries `orders`, Oracle transparently calls the function, receives a predicate string like `restaurant_id = 10`, and appends it to the parsed SQL **before** optimization.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why VPD Beats Application-Side Filtering',
              text: 'If one microservice developer forgets a tenant filter, data leaks instantly. With **VPD** attached directly to `orders`, the database itself guarantees isolation regardless of which app or ad-hoc report queries the table.',
            },
          },
          {
            heading: '3. Least-Privilege Setup & VPD Policy Example',
            body: [
              'Create a hardened profile, role, read-only user, and attach a `DBMS_RLS` policy isolating each restaurant partner to its own rows.',
            ],
            codeBlocks: [
              {
                title: 'Hardened Profile, Role & VPD Policy Function',
                language: 'sql',
                code: `-- 1. Password & resource profile
CREATE PROFILE bytebite_app_prof LIMIT
  FAILED_LOGIN_ATTEMPTS 5
  PASSWORD_LOCK_TIME    1/24
  PASSWORD_LIFE_TIME    90;

-- 2. Role + least-privilege user
CREATE ROLE role_partner_ro;
GRANT SELECT ON bytebite.orders TO role_partner_ro;

CREATE USER partner_portal IDENTIFIED BY "Str0ng#Pass2026"
  PROFILE bytebite_app_prof;
GRANT CREATE SESSION, role_partner_ro TO partner_portal;

-- 3. VPD predicate function
CREATE OR REPLACE FUNCTION vpd_rest_filter(
  p_schema IN VARCHAR2,
  p_table  IN VARCHAR2
) RETURN VARCHAR2 AS
  v_rest_id VARCHAR2(20) := SYS_CONTEXT('USERENV', 'CLIENT_IDENTIFIER');
BEGIN
  IF v_rest_id IS NULL THEN
    RETURN '1 = 0'; -- fail closed!
  END IF;
  RETURN 'restaurant_id = ' || DBMS_ASSERT.ENQUOTE_LITERAL(v_rest_id);
END;
/

BEGIN
  DBMS_RLS.ADD_POLICY(
    object_schema   => 'BYTEBITE',
    object_name     => 'ORDERS',
    policy_name     => 'POL_REST_ISOLATION',
    function_schema => 'BYTEBITE',
    policy_function => 'VPD_REST_FILTER',
    statement_types => 'SELECT'
  );
END;
/`,
                expectedOutput: `Profile BYTEBITE_APP_PROF created.
Role ROLE_PARTNER_RO created.
User PARTNER_PORTAL created.
Function VPD_REST_FILTER created.
PL/SQL procedure successfully completed.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'In the VPD policy function above, why does returning `\'1 = 0\'` when `CLIENT_IDENTIFIER` is `NULL` follow security best practice?',
          options: [
            'It fails closed — returning zero rows instead of accidentally exposing every restaurant\'s data',
            'It bypasses optimizer parsing for admin users',
            'It forces Oracle to run a FULL TABLE SCAN for audit logging',
            'It automatically commits open transactions',
          ],
          answer: 'It fails closed — returning zero rows instead of accidentally exposing every restaurant\'s data',
          explanation: 'Returning NULL or 1=1 when context is missing leaks all rows. Returning 1=0 enforces fail-closed security.',
        },
        toolbox: ['Users & Roles', 'Profiles', 'Least Privilege', 'VPD (DBMS_RLS)', 'SYS_CONTEXT', 'Fail-Closed Policy'],
      },
      {
        id: 'oracle-rman-flashback',
        title: 'RMAN Backup/Recovery, ArchiveLog & Flashback',
        subtitle: 'Survive storage failures and undo accidental DROPs or DELETEs in seconds',
        readTimeMinutes: 9,
        storyHook:
          'At 4:10 PM, an engineer accidentally runs `DELETE FROM orders WHERE status = \'PENDING\'; COMMIT;` in production. Without **Flashback** or **ArchiveLog + RMAN**, you\'d spend hours restoring terabytes. With Flashback enabled, you restore those exact rows in **under 30 seconds**.',
        sections: [
          {
            heading: '1. Why ARCHIVELOG Mode Is Non-Negotiable',
            body: [
              'In `NOARCHIVELOG` mode, Oracle overwrites online redo logs in a circle — you can only take cold offline backups and lose every commit since the last backup. In **`ARCHIVELOG` mode**, Oracle archives every filled redo log before reusing it, enabling **hot online backups** and **point-in-time recovery (PITR)** to the exact second before a disaster.',
              '**RMAN (Recovery Manager)** is Oracle\'s built-in block-aware backup engine. Unlike plain OS file copies, RMAN validates block checksums, skips never-used blocks, supports incremental level 0/1 backups, and tracks backup metadata automatically.',
            ],
            tablePreview: {
              title: 'Flashback Recovery Features in Oracle',
              columns: ['Feature', 'Powered By', 'Solves Which Mistake?'],
              rows: [
                ['Flashback Query (AS OF)', 'UNDO tablespace', 'Inspect or re-insert rows deleted/updated minutes ago'],
                ['Flashback Table', 'UNDO + ROW MOVEMENT', 'Rewind an entire table to a past timestamp'],
                ['Flashback Drop', 'Recycle Bin (RECYCLEBIN)', 'Instantly undrop a table after DROP TABLE'],
                ['Flashback Database', 'Flashback Logs (FRA)', 'Rewind the whole DB after bad deployment/batch'],
              ],
              caption: 'Flashback is designed for fast recovery from human errors — it does NOT replace off-site RMAN backups.',
            },
          },
          {
            heading: '2. Incremental RMAN Strategy',
            body: [
              'Most ByteBite-scale teams run a weekly **Level 0** full baseline backup plus nightly **Level 1** incremental backups (only blocks changed since the last backup) plus frequent archived log backups — achieving minimal backup windows and fast restores.',
            ],
            callout: {
              type: 'watch-out',
              title: 'An Untested Backup Is Just a Hope',
              text: 'Periodically run `RESTORE DATABASE VALIDATE;` or restore to a scratch environment so you confirm backup integrity, archive log continuity, and exact RTO before a real outage hits.',
            },
          },
          {
            heading: '3. RMAN Commands & Flashback Rescue',
            body: [
              'Save both sets of commands below — RMAN runs from the OS shell (`rman target /`), while Flashback runs directly in SQL.',
            ],
            codeBlocks: [
              {
                title: 'RMAN Level 0 + ArchiveLog Backup (Shell)',
                language: 'bash',
                code: `rman target /

RMAN> BACKUP INCREMENTAL LEVEL 0 DATABASE PLUS ARCHIVELOG DELETE INPUT;
RMAN> VALIDATE BACKUPSET 42;
RMAN> LIST BACKUP SUMMARY;`,
                expectedOutput: `Starting backup at 12-DEC-26
Finished backup at 12-DEC-26
List of Backups
===============
Key  TY LV S Device Type Completion Time
---  -- -- - ----------- ---------------
42   B  0  A DISK        12-DEC-26
43   B  A  A DISK        12-DEC-26`,
              },
              {
                title: 'Flashback Query, Table & Drop Rescue (SQL)',
                language: 'sql',
                code: `-- 1. Inspect deleted rows from 15 minutes ago via UNDO
SELECT * FROM orders
AS OF TIMESTAMP (SYSTIMESTAMP - INTERVAL '15' MINUTE)
WHERE status = 'PENDING';

-- 2. Rewind an entire table in-place
ALTER TABLE orders ENABLE ROW MOVEMENT;
FLASHBACK TABLE orders
  TO TIMESTAMP (SYSTIMESTAMP - INTERVAL '15' MINUTE);

-- 3. Undrop a mistakenly dropped table from Recycle Bin
FLASHBACK TABLE orders_backup TO BEFORE DROP;`,
                expectedOutput: `Table ORDERS altered.
Flashback complete.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which Oracle database mode MUST be enabled to perform hot online RMAN backups and point-in-time recovery (PITR)?',
          options: [
            'ARCHIVELOG mode',
            'READ ONLY mode',
            'NOARCHIVELOG mode',
            'RESTRICTED SESSION mode',
          ],
          answer: 'ARCHIVELOG mode',
          explanation: 'ARCHIVELOG mode preserves filled redo log files before overwriting them, which is required for online backups and rolling forward to an exact point in time.',
        },
        toolbox: ['RMAN', 'ARCHIVELOG Mode', 'Incremental L0 / L1', 'Flashback Query (AS OF)', 'Flashback Table', 'Flashback Drop'],
      },
      {
        id: 'oracle-dataguard-rac',
        title: 'High Availability: Data Guard, RAC & GoldenGate',
        subtitle: 'Survive both single-node crashes and entire data-center outages',
        readTimeMinutes: 9,
        storyHook:
          'When ByteBite goes global, **5 minutes of downtime** costs tens of thousands of dollars in missed lunch orders. Enterprise Oracle combines **RAC** (multi-node compute HA), **Data Guard** (region-level disaster recovery), and **GoldenGate** (zero-downtime replication & upgrades) so the database stays online 99.999%.',
        sections: [
          {
            heading: '1. Data Guard: Primary → Standby Protection',
            body: [
              '**Oracle Data Guard** ships redo data from a Primary database to one or more physical **Standby** databases in another availability zone or region. **Active Data Guard** opens the physical standby **read-only** while continuously applying redo — offloading BI dashboards off the primary!',
              'You choose between **SYNC** transport (zero data loss, `RPO = 0`, slightly higher commit latency) and **ASYNC** transport (minimal latency across long distances, near-zero RPO).',
            ],
            tablePreview: {
              title: 'Oracle HA & Replication Technologies Compared',
              columns: ['Technology', 'Protects Against', 'Storage Model', 'Key Strength'],
              rows: [
                ['RAC (Real Application Clusters)', 'Single server / CPU crash', 'Shared storage (ASM) across N nodes', 'Active-active horizontal scaling & fast failover'],
                ['Data Guard (SYNC)', 'Storage or entire DC outage', 'Independent copy in DR region', 'Zero data loss (RPO = 0) + Active DG read offload'],
                ['Data Guard (ASYNC)', 'Regional disaster', 'Independent copy across WAN', 'No commit latency penalty over long distances'],
                ['GoldenGate', 'Migrations, upgrades, active-active', 'Logical SQL/trail replication', 'Heterogeneous (Oracle <-> Postgres/Snowflake/Kafka)'],
              ],
              caption: 'RAC protects against compute failure; Data Guard protects against storage/site failure. Enterprise shops use BOTH.',
            },
          },
          {
            heading: '2. Why RAC Alone Is NOT Disaster Recovery',
            body: [
              'In **Oracle RAC**, multiple database instances share **one** physical copy of the datafiles (via ASM). If a node dies, surviving nodes take over in seconds with **Cache Fusion** moving memory blocks over a private interconnect. However, if the storage array burns down or someone drops a tablespace, all RAC nodes share that same loss — which is why **Data Guard** always backs up RAC.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Switchover vs Failover in Data Guard',
              text: 'A **Switchover** is a *planned*, zero-data-loss role swap (great for OS patching!). A **Failover** is an *unplanned* emergency promotion after the primary crashes.',
            },
          },
          {
            heading: '3. Checking Data Guard Transport & Apply Status',
            body: [
              'Use Data Guard Broker (`dgmgrl`) to verify standby sync lag and execute clean planned switchovers in one command.',
            ],
            codeBlocks: [
              {
                title: 'Verifying Data Guard Configuration & Standby Lag (DGMGRL)',
                language: 'bash',
                code: `dgmgrl sys/password@bytebite_primary

DGMGRL> SHOW CONFIGURATION;
DGMGRL> SHOW DATABASE bytebite_standby;
-- Planned zero-data-loss role swap for maintenance:
DGMGRL> SWITCHOVER TO bytebite_standby;`,
                expectedOutput: `Configuration - bytebite_dg
  Protection Mode: MaxAvailability
  Members:
    bytebite_primary - Primary database
    bytebite_standby - Physical standby database (SYNC)

Configuration Status:
SUCCESS   (status updated 12 seconds ago)`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which combination protects ByteBite against **both** a single database server crash **and** an entire data-center/storage array failure?',
          options: [
            'RAC (active-active nodes on shared storage) paired with Data Guard (independent standby in another region)',
            'RAC alone — adding a second node duplicates all datafiles automatically',
            'An Invisible Index paired with a Function-Based Index',
            'Running RMAN in NOARCHIVELOG mode once a week',
          ],
          answer: 'RAC (active-active nodes on shared storage) paired with Data Guard (independent standby in another region)',
          explanation: 'RAC nodes share one storage copy (protecting compute availability), while Data Guard maintains a separate synchronized database copy in a second site (protecting against storage/region loss).',
        },
        toolbox: ['Data Guard (SYNC/ASYNC)', 'Active Data Guard', 'Switchover vs Failover', 'Oracle RAC', 'DGMGRL', 'GoldenGate'],
      },
    ],
  },
];

