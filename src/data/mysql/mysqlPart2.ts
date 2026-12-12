import type { Chapter } from '../../types/curriculum';

export const mysqlPart2Chapters: Chapter[] = [
  {
    id: 'mysql-ch7-window-views',
    track: 'mysql',
    numberLabel: 'Phase 3 · Lesson 7',
    title: 'Window Functions & Views',
    tagline: 'Rank orders, compute running totals, and build reusable virtual and summary tables in MySQL 8.',
    summary:
      'Master MySQL 8 window functions (ROW_NUMBER, RANK, DENSE_RANK, LAG/LEAD, frame clauses) and learn how Views (MERGE vs TEMPTABLE) and summary tables substitute for native materialized views.',
    topics: [
      {
        id: 'mysql-window-rankings',
        title: 'Ranking Window Functions: ROW_NUMBER, RANK & DENSE_RANK',
        subtitle: 'Partition ByteBite leaderboards without collapsing rows',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite wants the **top 3 highest-value orders per restaurant** while keeping every order ID, customer ID, and timestamp intact. `GROUP BY` destroys row-level detail — MySQL 8 **window functions** keep every row and attach a calculated rank right next to it.',
        sections: [
          {
            heading: '1. Why Window Functions Beat GROUP BY for Leaderboards',
            body: [
              'A traditional `GROUP BY restaurant_id` collapses ten orders into one summary row, hiding which customer placed the winning order. A **window function** performs a calculation across a set of rows related to the current row — called a **window** — without collapsing the result set.',
              'The `OVER (...)` clause defines that window. `PARTITION BY restaurant_id` resets the ranking counter for each restaurant, while `ORDER BY total_amount DESC` decides who takes first place inside each partition.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Classroom Report Cards',
              text: '`GROUP BY` gives you one average score per classroom and throws away the student names. Window functions keep every student on the sheet and write their class rank (`PARTITION BY classroom`) next to their personal score.',
            },
          },
          {
            heading: '2. Comparing ROW_NUMBER, RANK & DENSE_RANK on Ties',
            body: [
              'When two ByteBite orders at the same restaurant tie at `$45.00`, the three ranking functions disagree on how to number both the tie and the next row. Choosing the wrong one quietly drops tied winners or creates numbering gaps.',
            ],
            tablePreview: {
              title: 'How MySQL 8 Ranks Tied Order Totals (DESC)',
              columns: ['order_id', 'total_amount', 'ROW_NUMBER()', 'RANK()', 'DENSE_RANK()'],
              rows: [
                [104, 62.0, 1, 1, 1],
                [108, 45.0, 2, 2, 2],
                [112, 45.0, 3, 2, 2],
                [119, 31.5, 4, 4, 3],
              ],
              caption: 'RANK() leaves a gap (2, 2, 4); DENSE_RANK() does not (2, 2, 3); ROW_NUMBER() always produces unique numbers.',
            },
          },
          {
            heading: '3. Filtering Top-N Per Group with a CTE',
            body: [
              'In SQL evaluation order, `WHERE` runs **before** window functions. That means writing `WHERE ROW_NUMBER() OVER (...) <= 3` triggers MySQL error `3593: You cannot use the window function in this context`. Wrap the ranking query inside a Common Table Expression (`WITH ranked AS (...)`) and filter in the outer query.',
              'For deterministic pagination or tie-breaking with `ROW_NUMBER()`, always append a unique column such as `order_id ASC` to the `ORDER BY` inside `OVER (...)` so repeated runs return the exact same rows.',
            ],
            codeBlocks: [
              {
                title: 'Top 2 Orders per Restaurant (MySQL 8.0+)',
                language: 'sql',
                code: `WITH ranked_orders AS (
  SELECT
    o.restaurant_id,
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
  WHERE o.status = 'delivered'
)
SELECT restaurant_name, order_id, total_amount, rn, dr
FROM ranked_orders
WHERE rn <= 2
ORDER BY restaurant_id, rn;`,
                expectedOutput: `+-----------------+----------+--------------+----+----+
| restaurant_name | order_id | total_amount | rn | dr |
+-----------------+----------+--------------+----+----+
| Taco Nova       |      104 |        62.00 |  1 |  1 |
| Taco Nova       |      108 |        45.00 |  2 |  2 |
| Curry Cloud     |      201 |        54.50 |  1 |  1 |
| Curry Cloud     |      205 |        54.50 |  2 |  1 |
+-----------------+----------+--------------+----+----+`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Two delivered ByteBite orders at Taco Nova tie for the highest amount ($62.00), and the next order is $45.00. What values does `DENSE_RANK()` assign?',
          options: ['1, 1, 2', '1, 1, 3', '1, 2, 3', '1, 2, 2'],
          answer: '1, 1, 2',
          explanation: '`DENSE_RANK()` assigns tied rows the same rank and does not skip the next integer.',
        },
        toolbox: ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()', 'PARTITION BY', 'CTE Top-N'],
      },
      {
        id: 'mysql-window-lag-frames',
        title: 'LAG, LEAD, Running Totals & Window Frame Clauses',
        subtitle: 'Compare consecutive orders and build rolling 3-day revenue metrics',
        readTimeMinutes: 9,
        storyHook:
          'Finance asks ByteBite for two metrics in a single dashboard query: **day-over-day revenue change** and a **3-day rolling average** per restaurant. Without `LAG()` and frame clauses, you would have to write ugly self-joins that scan `orders` multiple times.',
        sections: [
          {
            heading: '1. Peeking at Neighboring Rows with LAG() and LEAD()',
            body: [
              '`LAG(expr, offset, default)` looks backward inside the current partition; `LEAD(expr, offset, default)` looks forward. In ByteBite, `LAG(order_date)` lets you measure how many days elapsed between a customer’s previous order and their latest one — perfect for churn detection.',
              'Always supply the optional third argument (the default value, e.g. `0`) when subtracting two numbers if you do not want the very first row in each partition to evaluate to `NULL`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Checking Your Rearview Mirror',
              text: '`LAG()` is glancing in the rearview mirror at the row right behind you; `LEAD()` is looking through the windshield at the row coming up next. Both work strictly inside your lane (`PARTITION BY`).',
            },
          },
          {
            heading: '2. Running Totals & Moving Averages with ROWS BETWEEN',
            body: [
              'When you add an `ORDER BY` to `SUM()` or `AVG()`, MySQL defaults the frame to `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. That creates a **running total** from the start of the partition up to the current row — except ties in the `ORDER BY` column are summed *together* under `RANGE`, which surprises many engineers.',
              'Use `ROWS BETWEEN` when you want exact physical row counts: `ROWS BETWEEN 2 PRECEDING AND CURRENT ROW` always averages the current day plus the two prior rows, producing a clean 3-row rolling window.',
            ],
            tablePreview: {
              title: 'Common MySQL Window Frame Specifications',
              columns: ['Frame Clause', 'Rows Included', 'Typical ByteBite Use Case'],
              rows: [
                ['ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW', 'First row through current row', 'Strict cumulative revenue'],
                ['ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', 'Current + 2 previous rows', '3-day rolling order average'],
                ['ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING', 'Entire partition', 'Share of total restaurant sales'],
                ['RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW', 'Start through ties of current ORDER BY', 'Default frame when ORDER BY is present'],
              ],
            },
          },
          {
            heading: '3. Day-over-Day Delta & 3-Day Rolling Revenue Query',
            body: [
              'First aggregate `orders` to one row per `(restaurant_id, order_day)` using `GROUP BY`. Then apply `LAG()`, a cumulative `SUM()`, and a 3-day `AVG()` in the same `SELECT` — MySQL evaluates all compatible windows cleanly in a single pass after sorting.',
              'Notice the named `WINDOW w AS (...)` clause at the bottom: MySQL 8 supports reusing a window definition across multiple functions to keep long analytics queries DRY and readable.',
            ],
            codeBlocks: [
              {
                title: 'Daily Revenue Delta & Rolling 3-Day Average',
                language: 'sql',
                code: `WITH daily_sales AS (
  SELECT
    restaurant_id,
    DATE(created_at) AS order_day,
    SUM(total_amount) AS revenue
  FROM orders
  WHERE status = 'delivered'
  GROUP BY restaurant_id, DATE(created_at)
)
SELECT
  restaurant_id,
  order_day,
  revenue,
  revenue - LAG(revenue, 1, revenue) OVER w AS day_delta,
  SUM(revenue) OVER (
    w ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ) AS running_total,
  ROUND(AVG(revenue) OVER (
    w ROWS BETWEEN 2 PRECEDING AND CURRENT ROW
  ), 2) AS rolling_3d_avg
FROM daily_sales
WINDOW w AS (PARTITION BY restaurant_id ORDER BY order_day)
ORDER BY restaurant_id, order_day;`,
                expectedOutput: `+---------------+------------+---------+-----------+---------------+----------------+
| restaurant_id | order_day  | revenue | day_delta | running_total | rolling_3d_avg |
+---------------+------------+---------+-----------+---------------+----------------+
|            10 | 2026-04-01 |  120.00 |      0.00 |        120.00 |         120.00 |
|            10 | 2026-04-02 |  180.00 |     60.00 |        300.00 |         150.00 |
|            10 | 2026-04-03 |  150.00 |    -30.00 |        450.00 |         150.00 |
|            10 | 2026-04-04 |  240.00 |     90.00 |        690.00 |         190.00 |
+---------------+------------+---------+-----------+---------------+----------------+`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which window frame guarantees an average of strictly the current row and the two rows immediately before it, even if two rows share the same `order_day`?',
          options: [
            'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW',
            'RANGE BETWEEN 2 PRECEDING AND CURRENT ROW',
            'ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW',
            'ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING',
          ],
          answer: 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW',
          explanation: '`ROWS` counts physical rows relative to the current row, whereas `RANGE` groups peers with equal `ORDER BY` values.',
        },
        toolbox: ['LAG()', 'LEAD()', 'ROWS BETWEEN', 'RANGE vs ROWS', 'WINDOW clause'],
      },
      {
        id: 'mysql-views-summary',
        title: 'Views, MERGE vs TEMPTABLE & Summary Tables',
        subtitle: 'Virtual abstractions and how MySQL handles materialized-view workloads',
        readTimeMinutes: 8,
        storyHook:
          'Support engineers at ByteBite need customer order history without seeing raw password hashes or payment tokens. A **View** hides sensitive columns and simplifies joins — yet using the wrong `ALGORITHM` or treating a View like a precomputed table can tank dashboard latency.',
        sections: [
          {
            heading: '1. Creating Secure Views with ALGORITHM=MERGE vs TEMPTABLE',
            body: [
              'A MySQL **View** stores zero data of its own — it saves only the query definition. When you select from a view, MySQL chooses one of two processing algorithms: `MERGE` folds the view’s SQL directly into your outer query (allowing index pushdown), whereas `TEMPTABLE` materializes the entire view result into an internal temporary table first.',
              'Views containing `GROUP BY`, `DISTINCT`, `UNION`, `LIMIT`, aggregates, or window functions **cannot** use `MERGE`; MySQL automatically forces `TEMPTABLE`, blocking outer `WHERE` filters from using base-table indexes efficiently.',
            ],
            tablePreview: {
              title: 'View Algorithms in MySQL 8',
              columns: ['Algorithm', 'How MySQL Executes It', 'Updatable?', 'Index Pushdown'],
              rows: [
                ['MERGE', 'Rewrites outer query by substituting view text', 'Usually Yes (simple 1-table/join views)', 'Excellent'],
                ['TEMPTABLE', 'Materializes view into temp table, then filters', 'No', 'Limited / Often full scan'],
                ['UNDEFINED', 'Optimizer picks MERGE when legal, else TEMPTABLE', 'Depends on query', 'Automatic'],
              ],
            },
          },
          {
            heading: '2. Why MySQL Has No Native Materialized Views',
            body: [
              'Unlike PostgreSQL (`CREATE MATERIALIZED VIEW`) or Oracle, **MySQL 8 does not provide native materialized views**. A regular view querying `SUM(total_amount)` over 50 million `orders` rows recomputes the entire aggregation on every single dashboard page load.',
              'Production MySQL teams solve this with a **summary table**: a real InnoDB table indexed by `(restaurant_id, order_day)` that is refreshed incrementally via a scheduled MySQL Event, an application worker, or `INSERT ... ON DUPLICATE KEY UPDATE` (optionally maintained on write via triggers for low-write tables).',
            ],
            callout: {
              type: 'watch-out',
              title: 'Trap: WITH CHECK OPTION & Nested Views',
              text: 'If you create an updatable view like `WHERE status = \'active\'`, add `WITH CHECK OPTION` so nobody can `INSERT` a row through the view that immediately disappears from it. Also avoid stacking views 4 layers deep — deep view nesting obscures bad plans during incident debugging.',
            },
          },
          {
            heading: '3. Building a Safe View and an Incremental Summary Table',
            body: [
              'Use a `MERGE`-eligible view for row-level security and column masking (`v_public_orders`), and pair it with an InnoDB summary table (`daily_restaurant_summary`) for heavy BI aggregations. Refreshing only the last 2 days with `ON DUPLICATE KEY UPDATE` keeps writes fast and idempotent.',
            ],
            codeBlocks: [
              {
                title: 'MERGE View + InnoDB Summary Table Pattern',
                language: 'sql',
                code: `-- 1) Lightweight virtual view (MERGE allows PK/index lookup)
CREATE OR REPLACE ALGORITHM = MERGE
VIEW v_active_orders AS
SELECT order_id, customer_id, restaurant_id, total_amount, status, created_at
FROM orders
WHERE status IN ('pending', 'preparing', 'out_for_delivery')
WITH CHECK OPTION;

-- 2) Summary table replacing a materialized view
CREATE TABLE daily_restaurant_summary (
  restaurant_id INT NOT NULL,
  order_day     DATE NOT NULL,
  order_count   INT NOT NULL,
  gross_revenue DECIMAL(12,2) NOT NULL,
  PRIMARY KEY (restaurant_id, order_day)
) ENGINE = InnoDB;

-- 3) Idempotent incremental refresh
INSERT INTO daily_restaurant_summary (restaurant_id, order_day, order_count, gross_revenue)
SELECT restaurant_id, DATE(created_at), COUNT(*), SUM(total_amount)
FROM orders
WHERE status = 'delivered'
  AND created_at >= CURDATE() - INTERVAL 1 DAY
GROUP BY restaurant_id, DATE(created_at)
ON DUPLICATE KEY UPDATE
  order_count   = VALUES(order_count),
  gross_revenue = VALUES(gross_revenue);`,
                expectedOutput: `Query OK, 0 rows affected (0.02 sec)
Query OK, 0 rows affected (0.04 sec)
Query OK, 42 rows affected (0.08 sec)
Records: 21  Duplicates: 21  Warnings: 0`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which MySQL construct prevents a user from querying a view with `GROUP BY` from assuming it is precomputed on disk?',
          options: [
            'Regular views store only the query definition; use a summary table for precomputed results',
            'Views automatically persist data when you add ALGORITHM = TEMPTABLE',
            'CREATE MATERIALIZED VIEW is enabled by default in MySQL 8.0',
            'WITH CHECK OPTION caches query results in the buffer pool',
          ],
          answer: 'Regular views store only the query definition; use a summary table for precomputed results',
          explanation: 'MySQL lacks native materialized views; `TEMPTABLE` only builds a transient in-memory/temp table per query execution.',
        },
        toolbox: ['CREATE VIEW', 'ALGORITHM=MERGE', 'TEMPTABLE', 'WITH CHECK OPTION', 'Summary Tables'],
      },
    ],
  },
  {
    id: 'mysql-ch8-routines-triggers',
    track: 'mysql',
    numberLabel: 'Phase 3 · Lesson 8',
    title: 'Stored Programs & Triggers',
    tagline: 'Encapsulate reusable business logic inside MySQL with procedures, functions, triggers, and events.',
    summary:
      'Build safe stored procedures with IN/OUT/INOUT parameters and error handlers, write DETERMINISTIC functions without slow cursor traps, and automate audits with triggers and scheduled events.',
    topics: [
      {
        id: 'mysql-stored-procedures',
        title: 'Stored Procedures: DELIMITER, Parameters & Error Handlers',
        subtitle: 'Bundle multi-step ByteBite workflows with safe exception handling',
        readTimeMinutes: 9,
        storyHook:
          'When a ByteBite customer cancels an order, the database must verify the order is still cancellable, update its status, and return a clear message plus the refund amount. A **stored procedure** keeps those steps together on the server and cuts network round-trips.',
        sections: [
          {
            heading: '1. Why You Must Change DELIMITER',
            body: [
              'Inside a stored procedure, every SQL statement ends with a semicolon (`;`). If you leave the client delimiter as `;`, the MySQL CLI cuts off your `CREATE PROCEDURE` at the very first semicolon inside `BEGIN ... END` and throws a syntax error.',
              'Switching temporarily to `DELIMITER //` tells the client to treat `//` as the end of the entire procedure definition. Always restore `DELIMITER ;` immediately afterward so later queries run normally.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Client Directive, Not Server SQL',
              text: '`DELIMITER` is understood by the `mysql` CLI, Workbench, and DBeaver — not by the MySQL server protocol itself. If you deploy migrations via a Python or Node driver, send each `CREATE PROCEDURE` statement directly without `DELIMITER` lines.',
            },
          },
          {
            heading: '2. IN, OUT & INOUT Parameters',
            body: [
              'Stored procedures accept three parameter directions. **`IN`** (the default) passes a read-only input value into the routine. **`OUT`** returns a value back to the caller’s session variable (initialized to `NULL` on entry). **`INOUT`** passes a value in and lets the procedure modify it in place.',
              'To keep procedures debuggable and maintainable, declare local variables with `DECLARE` at the top of the `BEGIN` block before any cursors or handlers — MySQL strictly enforces that declaration order.',
            ],
            tablePreview: {
              title: 'Parameter Modes in MySQL Stored Procedures',
              columns: ['Mode', 'Caller Passes', 'Value on Entry', 'Typical Use'],
              rows: [
                ['IN', 'Literal, expression, or variable', 'Caller value', 'Order ID, cancellation reason'],
                ['OUT', 'Session variable (`@var`)', 'NULL', 'Calculated refund amount, status code'],
                ['INOUT', 'Session variable (`@var`)', 'Caller value', 'Running coupon balance adjusted in place'],
              ],
            },
          },
          {
            heading: '3. Handling Errors Safely with DECLARE ... HANDLER',
            body: [
              'If an `UPDATE` or `INSERT` inside a procedure fails with a duplicate key or deadlock, an unhandled error aborts the routine immediately and can leave a transaction half-open. Define a `DECLARE EXIT HANDLER FOR SQLEXCEPTION` block that executes `ROLLBACK` and returns a clean error message or `RESIGNAL`.',
              'Use `SIGNAL SQLSTATE \'45000\'` to raise custom business-rule errors (such as rejecting cancellation of an already delivered order) cleanly back to the application.',
            ],
            codeBlocks: [
              {
                title: 'Cancel Order Procedure with OUT Parameter & Handler',
                language: 'sql',
                code: `DELIMITER //

CREATE PROCEDURE sp_cancel_order(
  IN  p_order_id      INT,
  OUT p_refund_amount DECIMAL(10,2),
  OUT p_result_msg    VARCHAR(100)
)
BEGIN
  DECLARE v_status VARCHAR(20);
  DECLARE v_total  DECIMAL(10,2);

  DECLARE EXIT HANDLER FOR SQLEXCEPTION
  BEGIN
    ROLLBACK;
    SET p_refund_amount = 0.00;
    SET p_result_msg = 'ERROR: Transaction rolled back';
  END;

  START TRANSACTION;
  SELECT status, total_amount INTO v_status, v_total
  FROM orders WHERE order_id = p_order_id FOR UPDATE;

  IF v_status IN ('pending', 'preparing') THEN
    UPDATE orders SET status = 'cancelled' WHERE order_id = p_order_id;
    SET p_refund_amount = v_total;
    SET p_result_msg = 'OK: Order cancelled';
    COMMIT;
  ELSE
    SET p_refund_amount = 0.00;
    SET p_result_msg = CONCAT('DENIED: Status is ', COALESCE(v_status, 'missing'));
    ROLLBACK;
  END IF;
END //

DELIMITER ;

CALL sp_cancel_order(104, @refund, @msg);
SELECT @refund, @msg;`,
                expectedOutput: `+---------+---------------------+
| @refund | @msg                |
+---------+---------------------+
|   62.00 | OK: Order cancelled |
+---------+---------------------+`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Inside a MySQL `CREATE PROCEDURE` block, which declaration order is required to avoid syntax errors?',
          options: [
            'Local variables first, then cursors, then handlers',
            'Handlers first, then local variables, then cursors',
            'Cursors first, then SELECT statements, then variables',
            'MySQL allows DECLARE statements anywhere inside BEGIN ... END',
          ],
          answer: 'Local variables first, then cursors, then handlers',
          explanation: 'MySQL strictly requires `DECLARE` variables, then conditions/cursors, then handlers before executable SQL statements.',
        },
        toolbox: ['DELIMITER //', 'IN / OUT / INOUT', 'EXIT HANDLER', 'SIGNAL SQLSTATE', 'CALL'],
      },
      {
        id: 'mysql-functions-cursors',
        title: 'Stored Functions (DETERMINISTIC) & Cursor Pitfalls',
        subtitle: 'Write binary-log-safe scalar functions and know when to avoid row-by-row cursors',
        readTimeMinutes: 8,
        storyHook:
          'ByteBite calculates a tiered delivery fee based on order subtotal in dozens of SQL queries. Putting that math inside a **Stored Function** (`fn_delivery_fee(total)`) makes queries crisp — until you hit MySQL’s `DETERMINISTIC` error or accidentally build a slow cursor loop.',
        sections: [
          {
            heading: '1. Stored Functions vs Stored Procedures',
            body: [
              'A **Stored Function** must return a single scalar value (`RETURNS DECIMAL(10,2)`) and can be called directly inside `SELECT`, `WHERE`, and `ORDER BY` expressions. A stored procedure is invoked with `CALL`, cannot be embedded inside a `SELECT`, and can return multiple result sets or `OUT` parameters.',
              'By default, MySQL forbids transactions (`COMMIT`/`ROLLBACK`) and table modifications inside functions called from queries that read the same table. Keep functions pure, fast, and side-effect free.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Error 1418: Binary Logging Requires Characteristics',
              text: 'When binary logging is enabled (default in MySQL 8), `CREATE FUNCTION` fails unless you explicitly declare `DETERMINISTIC`, `NO SQL`, or `READS SQL DATA`. Never falsely mark a function that reads `NOW()`, `RAND()`, or mutable tables as `DETERMINISTIC` — it can cause replica drift under statement-based replication.',
            },
          },
          {
            heading: '2. How Cursors Work — And Why They Hurt Performance',
            body: [
              'A **cursor** iterates over a result set one row at a time inside a `LOOP` using `DECLARE ... CURSOR FOR`, `OPEN`, `FETCH`, and `CLOSE`, controlled by a `CONTINUE HANDLER FOR NOT FOUND SET done = 1;`.',
              'Cursors are **procedural RBAR** (Row-By-Agonizing-Row). Iterating over 500,000 ByteBite orders with a cursor runs 500,000 individual context switches and updates, taking minutes instead of the milliseconds a single set-based `UPDATE` or `INSERT ... SELECT` needs.',
            ],
            tablePreview: {
              title: 'Set-Based SQL vs Cursor Loop',
              columns: ['Dimension', 'Set-Based SQL', 'MySQL Cursor Loop'],
              rows: [
                ['Execution Style', 'Bulk engine pipeline', '1 row fetched per loop iteration'],
                ['500K-Row Runtime', 'Sub-second to a few seconds', 'Minutes (CPU & lock contention)'],
                ['Lock Duration', 'Short atomic statement', 'Often holds locks much longer'],
                ['When Acceptable', '99% of workloads', 'Calling another procedure per small config row (<1K rows)'],
              ],
            },
          },
          {
            heading: '3. Pure DETERMINISTIC Function + Minimal Cursor Pattern',
            body: [
              'Below is a safe `DETERMINISTIC` function for ByteBite’s delivery fee calculation. Note that if you need to recalculate fees across existing orders, a single set-based `UPDATE` is vastly preferred over wrapping the logic in a cursor.',
            ],
            codeBlocks: [
              {
                title: 'DETERMINISTIC Scalar Function in MySQL 8',
                language: 'sql',
                code: `DELIMITER //

CREATE FUNCTION fn_delivery_fee(p_subtotal DECIMAL(10,2))
RETURNS DECIMAL(6,2)
DETERMINISTIC
NO SQL
BEGIN
  IF p_subtotal >= 50.00 THEN
    RETURN 0.00;
  ELSEIF p_subtotal >= 25.00 THEN
    RETURN 2.99;
  ELSE
    RETURN 5.99;
  END IF;
END //

DELIMITER ;

SELECT order_id, total_amount, fn_delivery_fee(total_amount) AS fee
FROM orders
LIMIT 3;`,
                expectedOutput: `+----------+--------------+------+
| order_id | total_amount | fee  |
+----------+--------------+------+
|      101 |        19.50 | 5.99 |
|      102 |        34.00 | 2.99 |
|      104 |        62.00 | 0.00 |
+----------+--------------+------+`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why does MySQL 8 reject a `CREATE FUNCTION` statement that omits `DETERMINISTIC`, `NO SQL`, or `READS SQL DATA` when binary logging is enabled?',
          options: [
            'To guarantee deterministic replication safety in the binary log',
            'Because functions cannot contain IF/ELSE statements without it',
            'Because InnoDB requires every function to be indexed',
            'To allow the function to run COMMIT inside a SELECT',
          ],
          answer: 'To guarantee deterministic replication safety in the binary log',
          explanation: 'MySQL enforces explicit routine characteristics so the server knows whether a function is safe to log and replay on replicas.',
        },
        toolbox: ['CREATE FUNCTION', 'DETERMINISTIC', 'NO SQL', 'Cursors', 'NOT FOUND Handler'],
      },
      {
        id: 'mysql-triggers-events',
        title: 'Triggers (BEFORE/AFTER, OLD/NEW) & Event Scheduler',
        subtitle: 'Enforce automatic audit trails and schedule recurring database jobs',
        readTimeMinutes: 8,
        storyHook:
          'A price bug once changed a ByteBite steak bowl from `$18.99` to `$0.18` and nobody could tell who updated it. An **`AFTER UPDATE` trigger** logs every price change automatically, while the **Event Scheduler** purges expired carts every night at 03:00.',
        sections: [
          {
            heading: '1. BEFORE vs AFTER Triggers and OLD / NEW Pseudorecords',
            body: [
              'A **trigger** fires automatically on `INSERT`, `UPDATE`, or `DELETE` for every affected row (`FOR EACH ROW`). **`BEFORE`** triggers run prior to writing the row — ideal for normalizing input (like trimming emails or rejecting invalid prices with `SIGNAL`). **`AFTER`** triggers run once the row change succeeds — ideal for writing immutable audit logs.',
              'Inside a trigger, `OLD.column` holds the value before the change and `NEW.column` holds the value after. `INSERT` triggers have only `NEW`; `DELETE` triggers have only `OLD`; `UPDATE` triggers have both.',
            ],
            tablePreview: {
              title: 'Availability of OLD and NEW in Triggers',
              columns: ['Trigger Event', 'OLD Available?', 'NEW Available?', 'Modify NEW.col Allowed?'],
              rows: [
                ['BEFORE INSERT', 'No', 'Yes', 'Yes'],
                ['AFTER INSERT', 'No', 'Yes', 'No (read-only)'],
                ['BEFORE UPDATE', 'Yes', 'Yes', 'Yes'],
                ['AFTER UPDATE', 'Yes', 'Yes', 'No (read-only)'],
                ['BEFORE / AFTER DELETE', 'Yes', 'No', 'No'],
              ],
            },
          },
          {
            heading: '2. Automating Cleanup with the MySQL Event Scheduler',
            body: [
              'Unlike triggers (which react to data changes), a **MySQL Event** runs on a wall-clock schedule — essentially a built-in cron job inside the database engine. Common tasks include deleting stale sessions, refreshing `daily_restaurant_summary`, and archiving old audit rows.',
              'Verify the scheduler is running with `SHOW VARIABLES LIKE \'event_scheduler\';` (it defaults to `ON` in MySQL 8.0). Always use `ON COMPLETION PRESERVE` if you want one-time events retained for inspection after they execute.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Watch Out: Hidden Trigger Side Effects',
              text: 'Triggers are invisible to developers reading application code. Never run slow cross-table aggregations or recursive updates inside a hot-table trigger — MySQL also forbids a trigger from modifying the same table that fired it (`Error 1442`). Keep triggers tiny and auditable.',
            },
          },
          {
            heading: '3. Audit Trigger & Nightly Event Example',
            body: [
              'The trigger below records every menu price change in `menu_price_audit` only when the price actually changes (`OLD.price <> NEW.price`). The nightly event trims audit rows older than 90 days automatically.',
            ],
            codeBlocks: [
              {
                title: 'Price Audit Trigger + Nightly Retention Event',
                language: 'sql',
                code: `DELIMITER //

CREATE TRIGGER trg_menu_price_audit
AFTER UPDATE ON menu_items
FOR EACH ROW
BEGIN
  IF OLD.price <> NEW.price THEN
    INSERT INTO menu_price_audit (item_id, old_price, new_price, changed_at)
    VALUES (OLD.item_id, OLD.price, NEW.price, NOW());
  END IF;
END //

CREATE EVENT evt_purge_old_audits
ON SCHEDULE EVERY 1 DAY
STARTS TIMESTAMP(CURRENT_DATE + INTERVAL 1 DAY, '03:00:00')
DO
  DELETE FROM menu_price_audit
  WHERE changed_at < NOW() - INTERVAL 90 DAY
  LIMIT 50000; //

DELIMITER ;`,
                expectedOutput: `Query OK, 0 rows affected (0.03 sec)
Query OK, 0 rows affected (0.02 sec)`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which trigger timing is allowed to normalize `NEW.email = LOWER(TRIM(NEW.email))` before the row is stored?',
          options: ['BEFORE INSERT', 'AFTER INSERT', 'AFTER UPDATE', 'BEFORE DELETE'],
          answer: 'BEFORE INSERT',
          explanation: 'Only `BEFORE` triggers (on `INSERT` or `UPDATE`) can modify `NEW.column` values before InnoDB writes the row.',
        },
        toolbox: ['BEFORE / AFTER', 'OLD / NEW', 'FOR EACH ROW', 'CREATE EVENT', 'event_scheduler'],
      },
    ],
  },
  {
    id: 'mysql-ch9-innodb-indexes',
    track: 'mysql',
    numberLabel: 'Phase 3 · Lesson 9',
    title: 'InnoDB Storage Engine & Indexing',
    tagline: 'Look inside InnoDB B+Trees to understand clustered keys, covering indexes, and modern MySQL 8 index types.',
    summary:
      'Learn how InnoDB stores tables inside the clustered primary key, why random UUIDv4 keys fragment pages, how leftmost-prefix and covering indexes eliminate lookups, and how to use FULLTEXT, invisible, and functional indexes.',
    topics: [
      {
        id: 'mysql-clustered-secondary',
        title: 'Clustered Primary Key vs Secondary Index Double Lookup',
        subtitle: 'How InnoDB stores rows and why random UUIDv4 primary keys hurt writes',
        readTimeMinutes: 10,
        visualId: 'mysql-innodb',
        storyHook:
          'ByteBite switched `orders.order_id` from `BIGINT AUTO_INCREMENT` to random **UUIDv4 strings** so IDs wouldn’t be guessable. Within a week, write throughput dropped by 4× and disk usage ballooned by 50%. The culprit lives inside **InnoDB’s clustered B+Tree**.',
        sections: [
          {
            heading: '1. The Clustered Index IS the Table',
            body: [
              'In InnoDB, every table is physically organized as a B+Tree keyed by its **Primary Key** — called the **Clustered Index**. The leaf pages of this B+Tree store the *entire* row data (`customer_id`, `restaurant_id`, `total_amount`, `status`, timestamps), not just pointers.',
              'Every **Secondary Index** (such as `idx_orders_customer`) is a separate B+Tree whose leaf nodes store `(indexed_columns, primary_key_value)`. That means a query using a secondary index performs a **double lookup** (bookmark lookup): first descend the secondary B+Tree to find `order_id`, then descend the clustered B+Tree to fetch the rest of the row.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Library Shelves vs Card Catalog',
              text: 'The clustered PK is the books physically shelved by ISBN. A secondary index is the author card catalog: it does not hold the book text — it gives you the ISBN so you can walk back to the main shelf for a second lookup.',
            },
          },
          {
            heading: '2. Why Random UUIDv4 Destroys InnoDB Insert Speed',
            body: [
              'Sequential `BIGINT AUTO_INCREMENT` keys always append to the rightmost leaf page of the clustered B+Tree — pages fill cleanly to ~93% and rarely split. Random **UUIDv4** keys (`3f8a...`, `c91d...`, `04b2...`) land in arbitrary pages across the entire table.',
              'Every insert triggers random disk I/O, **page splits** that leave pages only 50% full, and bloated secondary indexes because every secondary leaf node copies the full Primary Key! If you need UUIDs for distributed generation, store **UUIDv7** (time-ordered) or `UUID_TO_BIN(UUID(), 1)` in `BINARY(16)`.',
            ],
            tablePreview: {
              title: 'Primary Key Choice Impact in InnoDB (10M Orders)',
              columns: ['PK Strategy', 'Key Size', 'Insert Pattern', 'Secondary Index Overhead'],
              rows: [
                ['BIGINT AUTO_INCREMENT', '8 bytes', 'Sequential append (fastest)', 'Low (8 B per secondary leaf)'],
                ['UUIDv4 as CHAR(36)', '36 bytes', 'Random splits & fragmentation', 'Very High (36 B per secondary leaf)'],
                ['Ordered UUID as BINARY(16)', '16 bytes', 'Mostly sequential (time prefix)', 'Moderate (16 B per secondary leaf)'],
              ],
            },
          },
          {
            heading: '3. Inspecting Key Size & Choosing Ordered Binary UUIDs',
            body: [
              'MySQL 8 provides `UUID_TO_BIN(uuid, swap_flag)`. Passing `1` swaps the time-low and time-high bits of UUIDv1 so keys sort chronologically, eliminating random page splits while halving storage from 36 bytes to 16 bytes.',
            ],
            codeBlocks: [
              {
                title: 'Using Ordered BINARY(16) UUID vs AUTO_INCREMENT',
                language: 'sql',
                code: `CREATE TABLE order_events (
  event_id   BINARY(16) NOT NULL PRIMARY KEY,
  order_id   BIGINT NOT NULL,
  event_type VARCHAR(30) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_order_id (order_id)
) ENGINE = InnoDB;

-- swap_flag = 1 puts timestamp bits first for sequential InnoDB inserts
INSERT INTO order_events (event_id, order_id, event_type)
VALUES (UUID_TO_BIN(UUID(), 1), 104, 'dispatched');

SELECT BIN_TO_UUID(event_id, 1) AS event_uuid, order_id, event_type
FROM order_events
WHERE order_id = 104;`,
                expectedOutput: `+--------------------------------------+----------+------------+
| event_uuid                           | order_id | event_type |
+--------------------------------------+----------+------------+
| 6e2b4c10-3f1d-11f1-8a9b-0242ac120002 |      104 | dispatched |
+--------------------------------------+----------+------------+`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why does a large random `CHAR(36)` UUIDv4 primary key also inflate the size of *every* secondary index on an InnoDB table?',
          options: [
            'Every secondary index leaf stores a copy of the primary key as its row pointer',
            'InnoDB duplicates the entire table inside every secondary index',
            'Secondary indexes automatically convert integers to CHAR(36)',
            'MySQL disables the buffer pool when UUIDs are used',
          ],
          answer: 'Every secondary index leaf stores a copy of the primary key as its row pointer',
          explanation: 'InnoDB secondary indexes point to the clustered index via the PK value, so a wider PK bloats every single secondary index.',
        },
        toolbox: ['Clustered Index', 'Secondary Lookup', 'Page Split', 'UUID_TO_BIN(..., 1)', 'BINARY(16)'],
      },
      {
        id: 'mysql-composite-covering',
        title: 'Composite Indexes, Leftmost Prefix & Covering Indexes',
        subtitle: 'Design multi-column B+Trees that eliminate bookmark lookups entirely',
        readTimeMinutes: 9,
        storyHook:
          'ByteBite added a composite index `(restaurant_id, status, created_at)` — yet a query filtering only `WHERE status = \'pending\'` still did a full table scan. Understanding the **leftmost prefix rule** and **covering indexes** turns guesswork into predictable speed.',
        sections: [
          {
            heading: '1. The Leftmost Prefix Rule (Equality First, Range Last)',
            body: [
              'A composite index on `(A, B, C)` sorts rows first by `A`, then by `B` within equal `A`, then by `C` within equal `(A, B)`. MySQL can use the index for `WHERE A = ?`, `WHERE A = ? AND B = ?`, or `WHERE A = ? AND B = ? AND C = ?` — but **not** for `WHERE B = ?` alone.',
              'Remember the golden ordering rule: place **equality columns (`=`, `IN`) first** and **range columns (`>`, `<`, `BETWEEN`) last**. Once MySQL evaluates a range predicate on column `B`, it stops using column `C` for index lookups (though `C` may still avoid sorting or remain useful as a covering column).',
            ],
            tablePreview: {
              title: 'Index Usage for idx (restaurant_id, status, created_at)',
              columns: ['WHERE Clause', 'Uses Index?', 'Columns Used for Lookup'],
              rows: [
                ['restaurant_id = 10 AND status = "delivered" AND created_at > "2026-04-01"', 'Yes (Best)', 'All 3 columns'],
                ['restaurant_id = 10 AND created_at > "2026-04-01"', 'Partial', 'restaurant_id only (status skipped)'],
                ['status = "pending"', 'No (Scan)', 'None — skips leftmost column'],
                ['restaurant_id = 10 AND status = "delivered"', 'Yes', 'First 2 columns'],
              ],
            },
          },
          {
            heading: '2. Prefix Indexes for Long Text Columns',
            body: [
              'Indexing a full `VARCHAR(500)` delivery address or URL wastes memory and slows writes. A **prefix index** such as `INDEX idx_email_prefix (email(20))` indexes only the first 20 characters. Choose the shortest prefix length that keeps high selectivity (`COUNT(DISTINCT LEFT(col, N)) / COUNT(*)`).',
              'Note one trade-off: MySQL cannot use a prefix index to satisfy a **covering index** scan or `ORDER BY` because the index does not hold the full column value.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: The Phone Book',
              text: 'A phone book is indexed by `(last_name, first_name)`. Finding everyone named `Smith, Alex` is instant (leftmost prefix). Finding everyone whose *first* name is `Alex` regardless of last name forces you to read the entire book.',
            },
          },
          {
            heading: '3. Covering Indexes: Eliminating the Clustered Lookup',
            body: [
              'If every column referenced by `SELECT`, `WHERE`, and `ORDER BY` lives inside the secondary index (remember, InnoDB implicitly includes the Primary Key in every secondary index leaf!), MySQL answers the entire query straight from the index without touching the main table. `EXPLAIN` rewards you with **`Using index`** in the `Extra` column.',
            ],
            codeBlocks: [
              {
                title: 'Creating and Verifying a Covering Index',
                language: 'sql',
                code: `-- Equality cols first, range/sort col next, projected col included
CREATE INDEX idx_orders_rest_status_dt_amt
ON orders (restaurant_id, status, created_at, total_amount);

-- Query reads 100% from the secondary index (no bookmark lookup!)
EXPLAIN
SELECT order_id, created_at, total_amount
FROM orders
WHERE restaurant_id = 10
  AND status = 'delivered'
  AND created_at >= '2026-04-01'
ORDER BY created_at DESC;`,
                expectedOutput: `+----+-------+--------------------------------+------+--------------------------+
| id | type  | key                            | rows | Extra                    |
+----+-------+--------------------------------+------+--------------------------+
|  1 | range | idx_orders_rest_status_dt_amt  |   48 | Using where; Using index |
+----+-------+--------------------------------+------+--------------------------+`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Given index `idx_orders (restaurant_id, status, created_at)`, which `WHERE` clause cannot use this B+Tree for range/equality lookup?',
          options: [
            'WHERE status = \'pending\' AND created_at >= \'2026-04-01\'',
            'WHERE restaurant_id = 10',
            'WHERE restaurant_id = 10 AND status = \'delivered\'',
            'WHERE restaurant_id = 10 AND status = \'delivered\' AND created_at >= \'2026-04-01\'',
          ],
          answer: 'WHERE status = \'pending\' AND created_at >= \'2026-04-01\'',
          explanation: 'Omitting `restaurant_id` violates the leftmost prefix rule, so MySQL cannot seek directly into the B+Tree.',
        },
        toolbox: ['Leftmost Prefix', 'Equality Before Range', 'Prefix Index', 'Covering Index', 'Using index'],
      },
      {
        id: 'mysql-fulltext-invisible',
        title: 'FULLTEXT Search, Invisible Indexes & Functional Indexes',
        subtitle: 'Modern MySQL 8 indexing tools for search, safe drops, and computed expressions',
        readTimeMinutes: 8,
        storyHook:
          'Users searching ByteBite for `"spicy garlic ramen"` triggered `LIKE \'%spicy%\'` full-table scans that melted CPU. Meanwhile, DBAs were afraid to drop suspect unused indexes in production. MySQL 8 solves both problems cleanly with **FULLTEXT**, **Invisible**, and **Functional** indexes.',
        sections: [
          {
            heading: '1. FULLTEXT Indexes with MATCH ... AGAINST',
            body: [
              'Leading-wildcard `LIKE \'%ramen%\'` cannot use a standard B+Tree index. An InnoDB **`FULLTEXT`** index tokenizes words in columns like `menu_items(name, description)` and builds an inverted index for fast relevance-ranked searches.',
              'MySQL supports two popular modes: **`IN NATURAL LANGUAGE MODE`** (ranks matches by relevance score) and **`IN BOOLEAN MODE`** (supports `+required`, `-excluded`, and `prefix*` operators for power-user search bars).',
            ],
            callout: {
              type: 'watch-out',
              title: 'Minimum Word Length Gotcha',
              text: 'InnoDB FULLTEXT ignores words shorter than `innodb_ft_min_token_size` (default **3** characters) and common stopwords. Searching for `"BBQ"` works, while `"go"` or `"tv"` returns zero rows unless you tune the token size and rebuild the index.',
            },
          },
          {
            heading: '2. Invisible Indexes for Zero-Downtime Index Drops',
            body: [
              'Before running `DROP INDEX` on a busy 50M-row table, make it **`INVISIBLE`** first. MySQL continues maintaining the index on writes, but the optimizer ignores it completely. If dashboards stay fast for a week, drop it safely; if a rare monthly report suddenly slows down, flip it back to `VISIBLE` in **milliseconds** instead of rebuilding for hours.',
            ],
            tablePreview: {
              title: 'MySQL 8 Specialized Index Types',
              columns: ['Index Type', 'Syntax Highlight', 'Problem Solved'],
              rows: [
                ['FULLTEXT', 'MATCH(col) AGAINST(...)', 'Replaces slow LIKE \'%word%\' text search'],
                ['Invisible', 'ALTER INDEX ... INVISIBLE', 'Test dropping unused indexes with instant rollback'],
                ['Functional', 'INDEX ((LOWER(email)))', 'Avoids full scan when WHERE wraps a column in a function'],
              ],
            },
          },
          {
            heading: '3. Functional Indexes (Expressions in Double Parentheses)',
            body: [
              'Wrapping an indexed column in a function — like `WHERE LOWER(email) = \'ana@bytebite.io\'` or `WHERE MONTH(created_at) = 4` — normally **disables** a standard B+Tree index (making it non-sargable). MySQL 8.0.13+ lets you index expressions directly using double parentheses: `((LOWER(email)))`.',
            ],
            codeBlocks: [
              {
                title: 'FULLTEXT, Invisible & Functional Index DDL',
                language: 'sql',
                code: `-- 1) FULLTEXT search on menu items
CREATE FULLTEXT INDEX ft_menu_search ON menu_items (name, description);

SELECT item_id, name,
       MATCH(name, description) AGAINST('+spicy +ramen -pork' IN BOOLEAN MODE) AS score
FROM menu_items
WHERE MATCH(name, description) AGAINST('+spicy +ramen -pork' IN BOOLEAN MODE);

-- 2) Safe index deprecation workflow
ALTER TABLE orders ALTER INDEX idx_legacy_status INVISIBLE;
-- If a report breaks, instant rollback:
-- ALTER TABLE orders ALTER INDEX idx_legacy_status VISIBLE;

-- 3) Functional index (note the double parentheses!)
CREATE INDEX idx_customers_lower_email ON customers ((LOWER(email)));`,
                expectedOutput: `+---------+-------------------------+-------+
| item_id | name                    | score |
+---------+-------------------------+-------+
|      42 | Spicy Miso Ramen        |  2.41 |
|      57 | Spicy Garlic Veg Ramen  |  1.98 |
+---------+-------------------------+-------+`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'You suspect an index on a 40M-row table is unused, but want an instant rollback if a weekly batch job still relies on it. What should you do first?',
          options: [
            'Mark the index INVISIBLE and monitor query performance before dropping it',
            'Immediately run DROP INDEX and recreate it during business hours if needed',
            'Convert the index to a FULLTEXT index',
            'Wrap the column in a functional index',
          ],
          answer: 'Mark the index INVISIBLE and monitor query performance before dropping it',
          explanation: 'An invisible index is still maintained on writes, so making it `VISIBLE` again is an instant metadata flip with no rebuild.',
        },
        toolbox: ['FULLTEXT', 'MATCH ... AGAINST', 'BOOLEAN MODE', 'INVISIBLE INDEX', 'Functional Index'],
      },
    ],
  },
  {
    id: 'mysql-ch10-tuning',
    track: 'mysql',
    numberLabel: 'Phase 4 · Lesson 10',
    title: 'Query Tuning & EXPLAIN',
    tagline: 'Read MySQL execution plans, measure actual timings with EXPLAIN ANALYZE, and crush filesorts.',
    summary:
      'Learn to interpret EXPLAIN columns (type, possible_keys, key, rows, Extra), profile production workloads with EXPLAIN ANALYZE, the Slow Query Log, and performance_schema, and eliminate Using filesort and Using temporary.',
    topics: [
      {
        id: 'mysql-explain-columns',
        title: 'Reading EXPLAIN: type, possible_keys, key, rows & Extra',
        subtitle: 'Spot full table scans and missing indexes in five seconds',
        readTimeMinutes: 9,
        visualId: 'mysql-explain',
        storyHook:
          'When ByteBite’s checkout endpoint spikes from `15 ms` to `4 seconds`, senior engineers do not guess — they paste the query into **`EXPLAIN`**. Five key columns reveal immediately whether MySQL is taking an express highway (`const`/`ref`) or walking every single house (`ALL`).',
        sections: [
          {
            heading: '1. Decoding the Access Type Ladder (`type`)',
            body: [
              'The `type` column is your #1 health indicator. It shows how MySQL accesses rows in each table, ordered from fastest to worst:',
            ],
            tablePreview: {
              title: 'EXPLAIN `type` Ranked Best to Worst',
              columns: ['type', 'Meaning', 'Action Needed'],
              rows: [
                ['system / const', 'At most 1 matching row (PK or UNIQUE equality)', 'Ideal — nothing to fix'],
                ['eq_ref', '1 row joined per outer row via PK/UNIQUE', 'Ideal for JOINs'],
                ['ref', 'Multiple rows matched via non-unique index equality', 'Very good'],
                ['range', 'Bounded scan (`<`, `>`, `BETWEEN`, `IN`)', 'Good when selective'],
                ['index', 'Full scan of the *entire* secondary index tree', 'Often needs better WHERE'],
                ['ALL', 'Full table scan of every clustered row', 'Red flag on large tables!'],
              ],
            },
          },
          {
            heading: '2. Comparing possible_keys, key, rows & Extra',
            body: [
              '`possible_keys` lists the indexes MySQL *considered*; `key` is the one it actually *picked* (if `NULL`, no index was used). `key_len` tells you how many **bytes** of a composite index were utilized — invaluable for checking whether all columns of a composite index are active.',
              '`rows` is only the optimizer’s **estimate** based on statistics (run `ANALYZE TABLE` if wildly wrong). `Extra` reveals hidden work: `Using index` is great (covering index), while `Using filesort` and `Using temporary` warn of sorting or temp-table overhead.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Quick 3-Second EXPLAIN Triage',
              text: '1) Check `type` for `ALL` or `index`. 2) Check `key` is not `NULL` and `rows` is tiny compared to table size. 3) Check `Extra` for `Using filesort` or `Using temporary` on high-QPS endpoints.',
            },
          },
          {
            heading: '3. Spotting a Bad Plan vs a Fixed Plan',
            body: [
              'Notice below how wrapping `created_at` in `DATE(created_at)` forces `type = ALL` and `key = NULL`. Rewriting the filter as a half-open range (`>=` and `<`) immediately restores `type = range` on the index.',
            ],
            codeBlocks: [
              {
                title: 'Making a Predicate Sargable in EXPLAIN',
                language: 'sql',
                code: `-- BAD: function on column blocks index (type = ALL)
EXPLAIN SELECT order_id, total_amount
FROM orders
WHERE DATE(created_at) = '2026-04-15';

-- GOOD: sargable range predicate (type = range)
EXPLAIN SELECT order_id, total_amount
FROM orders
WHERE created_at >= '2026-04-15 00:00:00'
  AND created_at <  '2026-04-16 00:00:00';`,
                expectedOutput: `-- BAD:
| type | possible_keys   | key  | rows   | Extra       |
| ALL  | NULL            | NULL | 842100 | Using where |

-- GOOD:
| type  | possible_keys      | key                | rows | Extra                 |
| range | idx_orders_created | idx_orders_created | 1420 | Using index condition |`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which `EXPLAIN` result for a 5M-row table indicates the query is reading straight from a secondary index without touching the main table rows?',
          options: [
            'Extra: Using index',
            'type: ALL',
            'Extra: Using temporary',
            'key: NULL',
          ],
          answer: 'Extra: Using index',
          explanation: '`Using index` confirms a covering index scan, avoiding clustered PK bookmark lookups.',
        },
        toolbox: ['EXPLAIN', 'type: const/ref/range/ALL', 'key_len', 'possible_keys', 'Extra'],
      },
      {
        id: 'mysql-explain-analyze-slowlog',
        title: 'EXPLAIN ANALYZE, Slow Query Log & performance_schema',
        subtitle: 'Move from optimizer guesses to real wall-clock execution timings',
        readTimeMinutes: 9,
        storyHook:
          '`EXPLAIN` told us the ByteBite reporting query would scan 500 rows. In production it took 8 seconds! **Estimates lie when stats go stale.** `EXPLAIN ANALYZE` actually runs the query and prints real loop counts and milliseconds per step.',
        sections: [
          {
            heading: '1. EXPLAIN ANALYZE in MySQL 8.0.18+',
            body: [
              'Unlike plain `EXPLAIN` (which only estimates), **`EXPLAIN ANALYZE`** executes the query using the tree iterator format and prints both **estimated** (`cost=... rows=...`) and **actual** (`actual time=first..last rows=... loops=...`) numbers.',
              'Whenever `estimated rows` and `actual rows` differ by 10× or more, run `ANALYZE TABLE orders;` to refresh InnoDB statistics or look for correlated columns where a MySQL 8 histogram (`ANALYZE TABLE ... UPDATE HISTOGRAM`) helps.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Safety Warning: It Actually Executes!',
              text: '`EXPLAIN ANALYZE` really runs the query and discards the rows. Never run it blindly on a runaway 10-minute production `SELECT` or a write statement without a tight timeout (`MAX_EXECUTION_TIME`) or a read replica.',
            },
          },
          {
            heading: '2. Finding Top Offenders via Slow Query Log & performance_schema',
            body: [
              'You cannot tune queries you never find. Enable the **Slow Query Log** (`slow_query_log = ON`, `long_query_time = 0.5`) and inspect it with `pt-query-digest` or `mysqldumpslow` to group identical query fingerprints by total latency.',
              'For live, zero-disk-overhead diagnostics, query `performance_schema.events_statements_summary_by_digest` (or the friendlier `sys.statement_analysis` view) to rank normalized queries by total time, rows examined, and temp tables created.',
            ],
            tablePreview: {
              title: 'MySQL Diagnostic Tools Compared',
              columns: ['Tool', 'Best For', 'Overhead'],
              rows: [
                ['EXPLAIN', 'Fast syntax/plan check (no execution)', 'Zero'],
                ['EXPLAIN ANALYZE', 'Actual time, rows & loops per operator', 'Runs the query'],
                ['Slow Query Log', 'Historical capture of slow queries > N sec', 'Low (tuned threshold)'],
                ['performance_schema / sys', 'Live aggregate digest stats in memory', 'Very Low'],
              ],
            },
          },
          {
            heading: '3. Practical EXPLAIN ANALYZE & Digest Commands',
            body: [
              'Combine `EXPLAIN ANALYZE` for deep single-query profiling with `sys.statements_with_runtimes_in_95th_percentile` to spot systemic bottlenecks automatically.',
            ],
            codeBlocks: [
              {
                title: 'Profiling Actual Timings & Slow Digests',
                language: 'sql',
                code: `-- 1) Actual vs estimated execution tree (MySQL 8.0.18+)
EXPLAIN ANALYZE
SELECT r.name, COUNT(*) AS cnt
FROM orders o
JOIN restaurants r ON r.restaurant_id = o.restaurant_id
WHERE o.status = 'delivered'
  AND o.created_at >= '2026-04-01'
GROUP BY r.name;

-- 2) Top 5 slowest normalized queries right now (via sys schema)
SELECT query, exec_count, avg_latency, rows_examined_avg
FROM sys.statement_analysis
ORDER BY total_latency DESC
LIMIT 5;

-- 3) Refresh stale table stats
ANALYZE TABLE orders;`,
                expectedOutput: `-> Table scan on <temporary>  (actual time=18.4..18.5 rows=42 loops=1)
    -> Aggregate using temporary table  (actual time=18.4..18.4 rows=42 loops=1)
        -> Nested loop inner join  (cost=620 rows=1180) (actual time=0.05..14.1 rows=1204 loops=1)
            -> Index range scan on o using idx_orders_status_dt  (actual time=0.03..6.2 rows=1204 loops=1)
            -> Single-row index lookup on r using PRIMARY  (actual time=0.005..0.006 rows=1 loops=1204)`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which MySQL 8 command prints *both* optimizer-estimated rows and *actual* wall-clock time and loop counts per plan step?',
          options: ['EXPLAIN ANALYZE', 'EXPLAIN FORMAT=TRADITIONAL', 'SHOW INDEXES', 'CHECK TABLE'],
          answer: 'EXPLAIN ANALYZE',
          explanation: '`EXPLAIN ANALYZE` executes the query iterator tree and reports real `actual time`, `rows`, and `loops` alongside estimates.',
        },
        toolbox: ['EXPLAIN ANALYZE', 'Slow Query Log', 'long_query_time', 'performance_schema', 'sys.statement_analysis'],
      },
      {
        id: 'mysql-filesort-temp',
        title: 'Fixing Using filesort, Using temporary & Using index condition',
        subtitle: 'Turn expensive sort buffers and temp tables back into clean index reads',
        readTimeMinutes: 8,
        storyHook:
          'New engineers panic when they see **`Using filesort`** — assuming MySQL is writing huge files to disk. Often it sorts in RAM (`sort_buffer_size`), yet on high-QPS endpoints it still burns CPU and spills to disk when large enough. Here is how to read and fix all three classic `Extra` flags.',
        sections: [
          {
            heading: '1. What Each Extra Flag Actually Means',
            body: [
              '**`Using filesort`** means MySQL could not return rows in the requested `ORDER BY` order straight from an index, so it performed an extra sort pass (in memory first, spilling to disk only if it exceeds `sort_buffer_size`).',
              '**`Using temporary`** means MySQL created an internal temporary table (usually for `GROUP BY`, `DISTINCT`, or `UNION` with mismatched index ordering). **`Using index condition`** (**ICP — Index Condition Pushdown**) is actually **GOOD news**: the storage engine filters extra `WHERE` columns right inside the secondary index before doing the clustered PK lookup.',
            ],
            tablePreview: {
              title: 'Diagnosing Classic EXPLAIN Extra Flags',
              columns: ['Extra Flag', 'Good or Bad?', 'Root Cause / Meaning'],
              rows: [
                ['Using index condition', 'Good!', 'ICP pushes extra WHERE filters down to InnoDB index scan'],
                ['Using filesort', 'Watch / Fix on hot paths', 'ORDER BY does not match index order after WHERE'],
                ['Using temporary', 'Watch / Fix on hot paths', 'GROUP BY / DISTINCT requires internal temp table'],
                ['Using index', 'Great!', 'Covering index satisfied query without table lookup'],
              ],
            },
          },
          {
            heading: '2. Eliminating Filesort with Composite Index Design',
            body: [
              'If your query filters `WHERE restaurant_id = 10` and sorts `ORDER BY created_at DESC`, create `INDEX (restaurant_id, created_at)`. Because `restaurant_id` is pinned to a single constant, the matching rows are *already sorted* by `created_at` inside the B+Tree — MySQL simply reads the index backward and skips sorting altogether.',
              'Remember: if you mix `ASC` and `DESC` across two columns (e.g. `ORDER BY status ASC, created_at DESC`), MySQL 8 supports **descending indexes** (`INDEX (status ASC, created_at DESC)`) so it no longer falls back to filesort.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Avoid `SELECT *` with Filesort',
              text: 'If MySQL must filesort wide `TEXT` or `JSON` columns, the sort buffer fills rapidly and spills to temporary disk files. Select only the columns you need — or sort just the IDs first and join back (deferred join).',
            },
          },
          {
            heading: '3. Before & After: Removing Filesort and Temp Table',
            body: [
              'For ByteBite’s recent delivered orders per restaurant, matching the index order to `(equality_cols, order_by_col)` eliminates `Using filesort` completely.',
            ],
            codeBlocks: [
              {
                title: 'Eliminating Using filesort with a Matching Index',
                language: 'sql',
                code: `-- Query that previously showed "Using filesort"
SELECT order_id, created_at, total_amount
FROM orders
WHERE restaurant_id = 10 AND status = 'delivered'
ORDER BY created_at DESC
LIMIT 20;

-- Fix: equality cols first, ORDER BY col last (MySQL 8 descending index)
CREATE INDEX idx_rest_status_created_desc
ON orders (restaurant_id, status, created_at DESC);

EXPLAIN SELECT order_id, created_at, total_amount
FROM orders
WHERE restaurant_id = 10 AND status = 'delivered'
ORDER BY created_at DESC
LIMIT 20;`,
                expectedOutput: `+----+------+------------------------------+------+-----------------------+
| id | type | key                          | rows | Extra                 |
+----+------+------------------------------+------+-----------------------+
|  1 | ref  | idx_rest_status_created_desc |   20 | Using index condition |
+----+------+------------------------------+------+-----------------------+`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which `EXPLAIN Extra` message is actually a *positive* optimization showing MySQL pushed extra `WHERE` predicates into the InnoDB index scan to skip unnecessary table lookups?',
          options: [
            'Using index condition',
            'Using filesort',
            'Using temporary',
            'Using join buffer (hash join)',
          ],
          answer: 'Using index condition',
          explanation: 'Index Condition Pushdown (ICP) filters secondary-index columns inside the storage engine before fetching full clustered rows.',
        },
        toolbox: ['Using filesort', 'Using temporary', 'Using index condition (ICP)', 'Descending Index', 'sort_buffer_size'],
      },
    ],
  },
  {
    id: 'mysql-ch11-transactions',
    track: 'mysql',
    numberLabel: 'Phase 4 · Lesson 11',
    title: 'Transactions, Locking & MVCC',
    tagline: 'Guarantee financial correctness and conquer phantom reads and deadlocks in InnoDB.',
    summary:
      'Master AUTOCOMMIT, SAVEPOINT, and the implicit DDL commit trap; understand all 4 isolation levels, MVCC Undo Logs, and Record/Gap/Next-Key locks; and debug real deadlocks with SHOW ENGINE INNODB STATUS.',
    topics: [
      {
        id: 'mysql-acid-autocommit',
        title: 'ACID, AUTOCOMMIT, SAVEPOINT & The Implicit Commit Trap',
        subtitle: 'Keep multi-step ByteBite payments atomic — and know what secretly commits',
        readTimeMinutes: 8,
        storyHook:
          'A developer wrapped an order `INSERT` and an `ALTER TABLE` cleanup inside `START TRANSACTION ... ROLLBACK`. When the script failed and rolled back, the order was **still committed**! In MySQL, DDL statements silently force a `COMMIT` before running.',
        sections: [
          {
            heading: '1. AUTOCOMMIT and Explicit Transactions',
            body: [
              'By default, MySQL runs with `AUTOCOMMIT = 1`: every single standalone `INSERT`, `UPDATE`, or `DELETE` immediately commits to disk. To bundle multiple steps atomically (create order + decrement menu stock + debit wallet), open an explicit block with `START TRANSACTION;` and finish with `COMMIT;` or `ROLLBACK;`.',
              'Inside a long transaction, **`SAVEPOINT sp_name;`** drops a checkpoint so `ROLLBACK TO sp_name;` undoes only the failed sub-step (like an optional coupon redemption) without throwing away the entire order.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Real-Life Analogy: Video Game Checkpoints',
              text: '`START TRANSACTION` starts a level. `SAVEPOINT` drops a mid-level checkpoint so you can retry one boss room (`ROLLBACK TO`) without losing earlier progress. `COMMIT` saves permanently to the memory card.',
            },
          },
          {
            heading: '2. The Implicit Commit Trap in MySQL',
            body: [
              'Unlike PostgreSQL (which supports transactional DDL), **MySQL does NOT allow rolling back DDL**. Running `CREATE TABLE`, `ALTER TABLE`, `DROP TABLE`, `TRUNCATE TABLE`, or `CREATE INDEX` automatically triggers an **implicit `COMMIT`** of any currently open transaction before executing the DDL statement.',
              'Also remember `TRUNCATE TABLE` is DDL (fast, non-transactional, resets `AUTO_INCREMENT`), whereas `DELETE FROM table` is DML (transactional and rollback-safe).',
            ],
            tablePreview: {
              title: 'Statements That Trigger Implicit COMMIT in MySQL',
              columns: ['Category', 'Examples', 'Safe Inside Transaction?'],
              rows: [
                ['DDL', 'CREATE, ALTER, DROP, TRUNCATE, RENAME', 'No — forces COMMIT first'],
                ['User/Privilege', 'CREATE USER, GRANT, REVOKE', 'No — forces COMMIT first'],
                ['Locking / Nested', 'LOCK TABLES, nested START TRANSACTION', 'No — forces COMMIT first'],
                ['Standard DML', 'INSERT, UPDATE, DELETE, SELECT ... FOR UPDATE', 'Yes — fully atomic & rollback-safe'],
              ],
            },
          },
          {
            heading: '3. Atomic Checkout with SAVEPOINT Example',
            body: [
              'This workflow inserts a ByteBite order, tries applying a promo code after a `SAVEPOINT`, rolls back just the promo update if expired, and commits the valid order safely.',
            ],
            codeBlocks: [
              {
                title: 'Using START TRANSACTION, SAVEPOINT & ROLLBACK TO',
                language: 'sql',
                code: `START TRANSACTION;

INSERT INTO orders (customer_id, restaurant_id, total_amount, status)
VALUES (7, 10, 42.00, 'pending');
SET @new_order_id = LAST_INSERT_ID();

SAVEPOINT before_coupon;

UPDATE coupons SET used_count = used_count + 1
WHERE code = 'SAVE10' AND expires_at > NOW();

-- Suppose ROW_COUNT() = 0 (coupon expired): undo only the coupon step
ROLLBACK TO SAVEPOINT before_coupon;

UPDATE orders SET status = 'confirmed' WHERE order_id = @new_order_id;
COMMIT;`,
                expectedOutput: `Query OK, 1 row affected (0.01 sec)
Query OK, 0 rows affected (0.00 sec)
Query OK, 0 rows affected (0.00 sec)
Query OK, 1 row affected (0.01 sec)
Query OK, 0 rows affected (0.01 sec)`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'You run `START TRANSACTION; INSERT INTO orders ...; CREATE TABLE temp_log (...); ROLLBACK;`. What happens to the inserted row in `orders`?',
          options: [
            'It remains committed because CREATE TABLE triggered an implicit COMMIT',
            'It is rolled back along with temp_log',
            'MySQL throws a syntax error before running INSERT',
            'It moves to the Undo Log until the next server restart',
          ],
          answer: 'It remains committed because CREATE TABLE triggered an implicit COMMIT',
          explanation: 'DDL statements like `CREATE TABLE`, `ALTER TABLE`, and `TRUNCATE` implicitly commit any active transaction in MySQL.',
        },
        toolbox: ['AUTOCOMMIT', 'START TRANSACTION', 'SAVEPOINT', 'ROLLBACK TO', 'Implicit DDL Commit'],
      },
      {
        id: 'mysql-isolation-gap-locks',
        title: 'Isolation Levels, MVCC Undo Log & Next-Key Locks',
        subtitle: 'How InnoDB prevents phantom reads under default REPEATABLE READ',
        readTimeMinutes: 10,
        storyHook:
          'How can one customer read a ByteBite order history consistently while 500 couriers update order statuses every second — **without readers blocking writers**? InnoDB combines **MVCC Undo Logs** for reads with **Record, Gap, and Next-Key Locks** for writes.',
        sections: [
          {
            heading: '1. The 4 SQL Isolation Levels in MySQL InnoDB',
            body: [
              'MySQL supports all four ANSI isolation levels, defaulting to **`REPEATABLE READ`** (unlike PostgreSQL and Oracle, which default to `READ COMMITTED`). Changing levels per session (`SET TRANSACTION ISOLATION LEVEL ...`) trades strictness for concurrency.',
            ],
            tablePreview: {
              title: 'MySQL InnoDB Isolation Levels & Anomalies',
              columns: ['Isolation Level', 'Dirty Read', 'Non-Repeatable Read', 'Phantom Read (InnoDB)'],
              rows: [
                ['READ UNCOMMITTED', 'Possible', 'Possible', 'Possible'],
                ['READ COMMITTED', 'Prevented', 'Possible', 'Possible'],
                ['REPEATABLE READ (Default)', 'Prevented', 'Prevented (MVCC)', 'Prevented (MVCC / Next-Key Locks)'],
                ['SERIALIZABLE', 'Prevented', 'Prevented', 'Prevented (Shared locks on reads)'],
              ],
            },
          },
          {
            heading: '2. MVCC Undo Log: Non-Blocking Snapshot Reads',
            body: [
              'Every InnoDB row carries hidden metadata columns including `DB_TRX_ID` (last modifying transaction ID) and `DB_ROLL_PTR` (pointer to older row versions stored in the **Undo Log**). When a `REPEATABLE READ` transaction runs its first plain `SELECT`, InnoDB creates a **Read View** snapshot.',
              'If another transaction updates that row and commits, your transaction walks the Undo Log chain until it finds the version visible at its Read View timestamp — **zero read locks required**.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Consistent Reads vs Locking Reads',
              text: 'Plain `SELECT` uses MVCC snapshots and never blocks writers. `SELECT ... FOR UPDATE`, `UPDATE`, and `DELETE` are **locking reads/writes** that always read the latest committed data and acquire InnoDB locks.',
            },
          },
          {
            heading: '3. Record Locks, Gap Locks & Next-Key Locks',
            body: [
              'To prevent **phantom reads** during locking reads (`SELECT ... FOR UPDATE`) under `REPEATABLE READ`, InnoDB locks not just existing rows, but the **spaces between index values**:',
              '• **Record Lock**: locks a single existing index record (e.g., `order_id = 104`).\n• **Gap Lock**: locks the open interval *between* two index records so no new row can be inserted into that gap.\n• **Next-Key Lock**: Record Lock + Gap Lock combined — locks the index record and the gap immediately before it (default lock unit in `REPEATABLE READ`).',
            ],
            codeBlocks: [
              {
                title: 'Checking Isolation Level & Locking Reads',
                language: 'sql',
                code: `SELECT @@transaction_isolation;

START TRANSACTION;
-- Acquires Next-Key Locks on the index range (100..200] preventing phantom inserts
SELECT order_id, status
FROM orders
WHERE order_id BETWEEN 100 AND 200
FOR UPDATE;
-- Another session attempting INSERT with order_id = 150 waits until COMMIT!
COMMIT;`,
                expectedOutput: `+-------------------------+
| @@transaction_isolation |
+-------------------------+
| REPEATABLE-READ         |
+-------------------------+`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which InnoDB locking mechanism combines locking an existing index record *and* the gap before it to prevent phantom inserts under `REPEATABLE READ`?',
          options: ['Next-Key Lock', 'Record Lock', 'Table-level Intention Lock', 'Metadata Lock (MDL)'],
          answer: 'Next-Key Lock',
          explanation: 'A Next-Key Lock is a Record Lock plus a Gap Lock on the preceding interval, blocking concurrent phantom inserts into locked ranges.',
        },
        toolbox: ['REPEATABLE READ', 'MVCC Undo Log', 'Read View', 'Gap Lock', 'Next-Key Lock'],
      },
      {
        id: 'mysql-deadlocks-innodb-status',
        title: 'Deadlocks, SHOW ENGINE INNODB STATUS & Lock Ordering',
        subtitle: 'Diagnose circular lock waits and design deadlock-resistant transactions',
        readTimeMinutes: 9,
        storyHook:
          'Session A locks Order `104` then waits for Order `105`. Session B locks Order `105` then waits for Order `104`. Neither can ever finish! InnoDB detects the cycle automatically, rolls back one victim with **`ERROR 1213 (40001): Deadlock found`**, and logs the full crime scene.',
        sections: [
          {
            heading: '1. Deadlock Detection vs innodb_lock_wait_timeout',
            body: [
              'A **lock wait timeout** (`ERROR 1205`) happens when one transaction simply waits longer than `innodb_lock_wait_timeout` (default **50 seconds**) for a row held by a slow or stuck session. A **deadlock** (`ERROR 1213`) is a circular wait cycle where two or more transactions block each other.',
              'With `innodb_deadlock_detect = ON` (default), InnoDB immediately rolls back the transaction that modified the **fewest rows** (cheapest undo cost) so the other session succeeds cleanly.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Retry Deadlocks in Application Code',
              text: 'In high-concurrency systems, occasional deadlocks are normal — even with good indexes. Wrap idempotent checkout transactions in a short retry loop (e.g., up to 3 attempts with jittered backoff) when catching MySQL error `1213`.',
            },
          },
          {
            heading: '2. Reading SHOW ENGINE INNODB STATUS',
            body: [
              'Run `SHOW ENGINE INNODB STATUS\\G` and jump straight to the **`LATEST DETECTED DEADLOCK`** section. It prints Transaction 1 and Transaction 2, the exact SQL statements they ran, which lock each session **holds**, which lock each is **waiting for**, and which one InnoDB rolled back.',
              'For live lock waits happening *right now*, query `performance_schema.data_locks` and `performance_schema.data_lock_waits` (replaces the old `INFORMATION_SCHEMA.INNODB_LOCKS` removed in MySQL 8).',
            ],
            tablePreview: {
              title: 'Proven Strategies to Prevent Deadlocks',
              columns: ['Strategy', 'How It Works'],
              rows: [
                ['Consistent Lock Ordering', 'Always update/lock rows in ascending PK order (`ORDER BY id`)'],
                ['Keep Transactions Short', 'Never call external payment/HTTP APIs inside an open transaction'],
                ['Proper Indexing', 'Missing indexes force broad scans that lock far more rows and gaps'],
                ['READ COMMITTED (when safe)', 'Disables most Gap Locks, drastically reducing lock conflicts'],
              ],
            },
          },
          {
            heading: '3. Inspecting Deadlocks & Active Lock Waits',
            body: [
              'Use these two queries during an incident to immediately identify the blocking transaction and its SQL.',
            ],
            codeBlocks: [
              {
                title: 'Inspecting Deadlocks and Live Waits in MySQL 8',
                language: 'sql',
                code: `-- 1) Print the last detected deadlock report
SHOW ENGINE INNODB STATUS\\G

-- 2) See live blocking vs waiting queries (MySQL 8+)
SELECT
  w.blocking_thread_id,
  w.requesting_thread_id,
  bl.lock_mode AS blocking_mode,
  bl.lock_data AS locked_key,
  wl.object_name AS table_name
FROM performance_schema.data_lock_waits w
JOIN performance_schema.data_locks bl
  ON bl.engine_lock_id = w.blocking_engine_lock_id
JOIN performance_schema.data_locks wl
  ON wl.engine_lock_id = w.requesting_engine_lock_id;

-- 3) Deterministic lock order avoids cross-row cycles
SELECT order_id FROM orders
WHERE order_id IN (104, 105)
ORDER BY order_id ASC
FOR UPDATE;`,
                expectedOutput: `------------------------
LATEST DETECTED DEADLOCK
------------------------
*** (1) TRANSACTION: UPDATE orders SET status = 'packed' WHERE order_id = 105
*** (1) HOLDS THE LOCK(S): lock_mode X locks rec but not gap on PRIMARY (104)
*** (2) TRANSACTION: UPDATE orders SET status = 'packed' WHERE order_id = 104
*** (2) WAITING FOR THIS LOCK TO BE GRANTED: lock_mode X on PRIMARY (104)
*** WE ROLL BACK TRANSACTION (2)`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'When a deadlock occurs between two transactions, which transaction does InnoDB normally choose to roll back?',
          options: [
            'The transaction that is smallest (fewest inserted/updated/deleted rows)',
            'The transaction that started earliest',
            'Both transactions are always rolled back together',
            'Whichever transaction uses the primary key index',
          ],
          answer: 'The transaction that is smallest (fewest inserted/updated/deleted rows)',
          explanation: 'InnoDB rolls back the victim with the smallest undo cost to minimize work lost and release locks quickly.',
        },
        toolbox: ['ERROR 1213', 'SHOW ENGINE INNODB STATUS', 'data_lock_waits', 'innodb_lock_wait_timeout', 'Lock Ordering'],
      },
    ],
  },
  {
    id: 'mysql-ch12-admin-ha',
    track: 'mysql',
    numberLabel: 'Phase 4 · Lesson 12',
    title: 'Administration, Security & HA',
    tagline: 'Lock down MySQL access, perform zero-downtime backups with PITR, and scale with GTID replication.',
    summary:
      'Configure least-privilege users with caching_sha2_password and TLS, execute consistent mysqldump and XtraBackup backups with binlog Point-in-Time Recovery, and architect High Availability using GTID Replication, ProxySQL, and InnoDB Cluster.',
    topics: [
      {
        id: 'mysql-users-security',
        title: 'Users, caching_sha2_password, Least Privilege & TLS',
        subtitle: 'Harden ByteBite MySQL accounts against credential leaks and over-privileged apps',
        readTimeMinutes: 8,
        storyHook:
          'When a junior script accidentally connected to ByteBite production with `root@\'%\'`, a bad `DROP TABLE` wiped out staging *and* production. Proper MySQL security isolates every app, service, and analyst with **least privilege**, **`caching_sha2_password`**, and **TLS encryption**.',
        sections: [
          {
            heading: '1. User Identities (`user@host`) & caching_sha2_password',
            body: [
              'In MySQL, an account is uniquely identified by **both** username and host pattern: `\'app_api\'@\'10.0.%\'` is a completely different account from `\'app_api\'@\'localhost\'`. Always restrict hosts to private VPC subnets instead of wildcard `\'%\'`.',
              'MySQL 8 replaced legacy `mysql_native_password` with **`caching_sha2_password`** as the default authentication plugin — providing stronger SHA-256 hashing while caching authenticated credentials in memory for fast reconnects.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Use MySQL 8 Roles for Team Access',
              text: 'Instead of granting 20 table privileges individually to every new analyst, create a role (`CREATE ROLE \'bi_readonly\'`), grant `SELECT` privileges to the role, and assign users with `GRANT \'bi_readonly\' TO \'ana\'@\'10.0.%\'`.',
            },
          },
          {
            heading: '2. Least Privilege & Enforcing TLS/SSL',
            body: [
              'Application accounts should almost never hold `SUPER`, `FILE`, `DROP`, or `GRANT OPTION`. Give the ByteBite API only `SELECT, INSERT, UPDATE, DELETE` on `bytebite.*`, give BI tools read-only `SELECT` on a replica, and append **`REQUIRE SSL`** so plaintext connections are rejected automatically.',
            ],
            tablePreview: {
              title: 'ByteBite Least-Privilege Account Matrix',
              columns: ['Account', 'Allowed Host', 'Key Privileges', 'Transport'],
              rows: [
                ['bytebite_api', '10.0.2.%', 'SELECT, INSERT, UPDATE, DELETE on bytebite.*', 'REQUIRE SSL'],
                ['bytebite_migrator', '10.0.1.50', 'CREATE, ALTER, INDEX, REFERENCES on bytebite.*', 'REQUIRE SSL'],
                ['bi_reader', '10.0.3.%', 'SELECT on bytebite.daily_restaurant_summary', 'REQUIRE SSL'],
                ['repl_user', '10.0.4.%', 'REPLICATION SLAVE', 'REQUIRE SSL'],
              ],
            },
          },
          {
            heading: '3. Creating Hardened Accounts and Verifying TLS',
            body: [
              'Always audit effective grants with `SHOW GRANTS FOR ...` and verify the active session cipher via `SHOW STATUS LIKE \'Ssl_cipher\'`.',
            ],
            codeBlocks: [
              {
                title: 'Least-Privilege User, Role & TLS Enforcement',
                language: 'sql',
                code: `-- Create a reusable read-only role
CREATE ROLE 'bi_readonly';
GRANT SELECT ON bytebite.daily_restaurant_summary TO 'bi_readonly';

-- Create app account using caching_sha2_password + TLS required
CREATE USER 'bytebite_api'@'10.0.2.%'
  IDENTIFIED WITH caching_sha2_password BY 'Str0ng!Rand0m#Pass'
  REQUIRE SSL;

GRANT SELECT, INSERT, UPDATE, DELETE ON bytebite.* TO 'bytebite_api'@'10.0.2.%';

-- Verify grants and revoke if overly broad
SHOW GRANTS FOR 'bytebite_api'@'10.0.2.%';
REVOKE DELETE ON bytebite.menu_price_audit FROM 'bytebite_api'@'10.0.2.%';`,
                expectedOutput: `+--------------------------------------------------------------------------------+
| Grants for bytebite_api@10.0.2.%                                               |
+--------------------------------------------------------------------------------+
| GRANT USAGE ON *.* TO \`bytebite_api\`@\`10.0.2.%\` REQUIRE SSL                    |
| GRANT SELECT, INSERT, UPDATE, DELETE ON \`bytebite\`.* TO \`bytebite_api\`@\`10.0.2.%\` |
+--------------------------------------------------------------------------------+`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which option on `CREATE USER` forces MySQL to reject any unencrypted TCP connection for that account?',
          options: ['REQUIRE SSL', 'FORCE TLS', 'WITH GRANT OPTION', 'caching_sha2_password'],
          answer: 'REQUIRE SSL',
          explanation: '`REQUIRE SSL` enforces encrypted TLS connections at authentication time and rejects plaintext attempts.',
        },
        toolbox: ['CREATE USER', 'caching_sha2_password', 'GRANT / REVOKE', 'REQUIRE SSL', 'MySQL Roles'],
      },
      {
        id: 'mysql-backups-pitr',
        title: 'Backups & Point-in-Time Recovery (mysqldump, XtraBackup, Binlog)',
        subtitle: 'Take consistent hot backups and replay binary logs to the second before a disaster',
        readTimeMinutes: 9,
        storyHook:
          'At 14:32 on Friday, someone accidentally ran `DELETE FROM orders;` without a `WHERE` clause! Your last full backup was at 02:00 AM. Combining a **consistent base backup** with **MySQL Binary Log replay** restores ByteBite to **14:31:59** with near-zero data loss.',
        sections: [
          {
            heading: '1. Logical vs Physical Backups',
            body: [
              '**`mysqldump`** creates a **logical** SQL text backup. Always pass **`--single-transaction`** for InnoDB tables so it takes a consistent MVCC snapshot without locking writers, plus `--source-data=2` (or `--master-data=2` on older versions) to record the exact binary log file and position inside the dump header.',
              'For large databases (100 GB+), logical restore via SQL replay takes hours. **Percona XtraBackup** performs a **physical** hot backup by copying InnoDB data files directly while capturing redo log changes — restoring terabytes much faster.',
            ],
            tablePreview: {
              title: 'MySQL Backup Strategies Compared',
              columns: ['Tool', 'Type', 'Locking on InnoDB', 'Best Database Size'],
              rows: [
                ['mysqldump --single-transaction', 'Logical (SQL text)', 'Non-blocking snapshot', '< 20–50 GB'],
                ['MySQL Shell dumpInstance()', 'Logical (parallel)', 'Non-blocking snapshot', '50 GB – 500 GB'],
                ['Percona XtraBackup', 'Physical (hot files)', 'Minimal / near-zero', '100 GB – multi-TB'],
              ],
            },
          },
          {
            heading: '2. Point-in-Time Recovery (PITR) Workflow',
            body: [
              'A full backup only saves state at 02:00 AM. **PITR** recovers everything between 02:00 AM and 14:31:59 by replaying the **Binary Log (binlog)** using `mysqlbinlog` with `--start-position` (or `--start-datetime`) and `--stop-datetime` right before the accidental `DELETE`.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Untested Backups Are Not Backups',
              text: 'Schedule automated restore drills into a disposable instance every month. A backup is only valid once you verify it loads cleanly, matches row counts, and can replay binlogs past the backup timestamp.',
            },
          },
          {
            heading: '3. Hot mysqldump + Binlog Replay Commands',
            body: [
              'The shell commands below take a consistent InnoDB dump with binlog coordinates and replay transactions strictly up to the second before the accidental delete.',
            ],
            codeBlocks: [
              {
                title: 'Consistent Dump & Point-in-Time Recovery (Bash)',
                language: 'bash',
                code: `# 1) Take non-blocking InnoDB backup with binlog coordinates
mysqldump -u backup_user -p \\
  --single-transaction \\
  --routines --triggers --events \\
  --source-data=2 \\
  bytebite > bytebite_0200.sql

# 2) Restore base backup into clean recovery instance
mysql -u root -p bytebite < bytebite_0200.sql

# 3) Replay binary log up to 1 second BEFORE the bad DELETE at 14:32:00
mysqlbinlog \\
  --start-datetime="2026-04-15 02:00:00" \\
  --stop-datetime="2026-04-15 14:31:59" \\
  /var/lib/mysql/binlog.000142 | mysql -u root -p bytebite`,
                expectedOutput: `-- Dump completed on 2026-04-15  2:01:14
# Replaying binlog events from 02:00:00 to 14:31:59...
# Recovery complete: 0 rows lost before accidental DELETE.`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which flag must you pass to `mysqldump` for InnoDB tables to get a consistent snapshot without blocking concurrent writers?',
          options: ['--single-transaction', '--lock-all-tables', '--skip-innodb', '--force'],
          answer: '--single-transaction',
          explanation: '`--single-transaction` starts an MVCC snapshot transaction so InnoDB dumps consistently without global write locks.',
        },
        toolbox: ['mysqldump', '--single-transaction', '--source-data=2', 'Percona XtraBackup', 'mysqlbinlog PITR'],
      },
      {
        id: 'mysql-replication-ha',
        title: 'GTID Replication, Read Replicas & High Availability',
        subtitle: 'Scale ByteBite reads and survive primary node crashes automatically',
        readTimeMinutes: 9,
        storyHook:
          'When ByteBite runs a Super Bowl promo, 90% of database traffic is **read-only menu and order-status lookups**. Offloading those reads to **GTID Read Replicas** behind **ProxySQL** keeps the primary healthy — and **InnoDB Cluster** promotes a new primary automatically if the hardware dies.',
        sections: [
          {
            heading: '1. Binary Log & GTID Replication',
            body: [
              'Every committed write on the **Source (Primary)** is recorded in the **Binary Log** (using `binlog_format = ROW` by default in MySQL 8). Each **Replica** runs two threads: the **I/O thread** copies events into its local Relay Log, and the **SQL thread** applies them to InnoDB.',
              '**GTID (Global Transaction Identifier)** assigns every transaction a globally unique ID (`server_uuid:transaction_number`). Unlike fragile file/offset coordinates, GTID lets replicas auto-position seamlessly during failover (`MASTER_AUTO_POSITION = 1` / `SOURCE_AUTO_POSITION = 1`).',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Watch Out for Replication Lag',
              text: 'Asynchronous replication returns `COMMIT` to the app before replicas finish applying the write. Never read a brand-new checkout order immediately from a replica unless you tolerate stale reads — route read-after-write queries to the primary.',
            },
          },
          {
            heading: '2. Scaling Reads & Surviving Outages (HA Stack)',
            body: [
              'Standard async replication protects performance, not automatic failover. Production MySQL High Availability layers routing and consensus on top of GTID:',
            ],
            tablePreview: {
              title: 'MySQL High Availability Building Blocks',
              columns: ['Component', 'Role in Architecture', 'Data Loss Risk'],
              rows: [
                ['Async Read Replicas', 'Offload SELECT dashboards & search traffic', 'Small lag possible on crash'],
                ['Semi-Sync Replication', 'Primary waits for ≥1 replica ACK before COMMIT', 'Near-zero (RPO ≈ 0)'],
                ['ProxySQL', 'Connection pooling + automatic read/write splitting', 'Routing layer only'],
                ['Group Replication / InnoDB Cluster', 'Paxos-based quorum (3+ nodes) with MySQL Router auto-failover', 'Zero on single-node failure'],
              ],
            },
          },
          {
            heading: '3. Checking Replica Health & GTID Status',
            body: [
              'In MySQL 8.0.22+, `SHOW REPLICA STATUS\\G` replaces legacy `SHOW SLAVE STATUS`. Monitor three fields constantly in alerting: `Replica_IO_Running`, `Replica_SQL_Running`, and `Seconds_Behind_Source`.',
            ],
            codeBlocks: [
              {
                title: 'Inspecting GTID Replication Health (MySQL 8)',
                language: 'sql',
                code: `-- Verify GTID mode is enabled
SELECT @@gtid_mode, @@enforce_gtid_consistency;

-- Check replica threads and replication lag
SHOW REPLICA STATUS\\G`,
                expectedOutput: `+-------------+----------------------------+
| @@gtid_mode | @@enforce_gtid_consistency |
+-------------+----------------------------+
| ON          | ON                         |
+-------------+----------------------------+

             Replica_IO_Running: Yes
            Replica_SQL_Running: Yes
         Seconds_Behind_Source: 0
             Auto_Position: 1`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which MySQL replication feature assigns a globally unique ID to every transaction so replicas can auto-reconnect to a newly promoted primary without manual log-file offsets?',
          options: [
            'GTID (Global Transaction Identifier)',
            'Query Cache',
            'Slow Query Log',
            'Invisible Index',
          ],
          answer: 'GTID (Global Transaction Identifier)',
          explanation: 'GTID tracks exact executed transaction sets (`server_uuid:seq`), enabling automatic failover positioning across replicas.',
        },
        toolbox: ['Binary Log (ROW)', 'GTID Replication', 'Read Replicas', 'ProxySQL', 'InnoDB Cluster'],
      },
    ],
  },
];
