import type { Chapter } from '../../types/curriculum';

export const mysqlPart1Chapters: Chapter[] = [
  {
    id: 'mysql-ch1-intro',
    track: 'mysql',
    numberLabel: 'Lesson 1',
    title: 'Intro to MySQL & Architecture',
    tagline: 'Meet the engine behind ByteBite—and see why MySQL powers millions of food apps.',
    summary:
      'Compare MySQL 8.x with PostgreSQL, connect via the CLI on port 3306, inspect schemas with SHOW and DESCRIBE, and understand how InnoDB beats legacy MyISAM.',
    topics: [
      {
        id: 'mysql-vs-postgres',
        title: 'MySQL vs. PostgreSQL in the Real World',
        subtitle: 'Choosing the right relational engine for ByteBite workloads',
        readTimeMinutes: 6,
        visualId: 'mysql-vs-pg',
        storyHook:
          'When ByteBite scaled from one neighborhood burger joint to 4,000 partner restaurants, the engineering team faced a classic debate: stick with MySQL 8.x or migrate to PostgreSQL? Before rewriting a single query, they mapped out how each engine actually thinks under the hood.',
        sections: [
          {
            heading: 'Architecture & Storage Philosophy',
            body: [
              'MySQL 8.x uses a pluggable storage engine architecture. The SQL layer parses, optimizes, and caches query plans, while the storage engine—almost always InnoDB—handles physical bytes on disk, locking, and crash recovery. PostgreSQL takes a unified approach where one built-in storage engine serves every table.',
              'At ByteBite, this separation explains why MySQL uses clustered primary-key indexes (InnoDB stores full row data inside the primary key B+Tree) whereas PostgreSQL stores rows in an unordered heap with secondary pointers.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Two Kitchen Layouts',
              text: 'Think of InnoDB as a recipe binder sorted strictly by order ID—looking up an order grabs the whole card in one hop. PostgreSQL is like a ticket rail with a separate index card box pointing to each ticket slot.',
            },
            tablePreview: {
              title: 'MySQL 8.x vs PostgreSQL at a Glance',
              columns: ['Dimension', 'MySQL 8.x (InnoDB)', 'PostgreSQL 16'],
              rows: [
                ['Primary Key Storage', 'Clustered index (row inside PK tree)', 'Heap table + separate PK index'],
                ['Default Collation', 'Case-insensitive (utf8mb4_0900_ai_ci)', 'Case-sensitive (depends on locale)'],
                ['DDL in Transactions', 'Implicit commit (not rollbackable)', 'Fully transactional DDL'],
                ['FULL OUTER JOIN', 'Emulate with LEFT + UNION + RIGHT', 'Native FULL OUTER JOIN'],
                ['JSON Support', 'Binary JSON with functional indexes', 'JSONB with GIN indexes'],
              ],
              caption: 'Key behavioral differences that trip up engineers switching between engines.',
            },
          },
          {
            heading: 'Where MySQL Shines for ByteBite',
            body: [
              'MySQL excels at high-concurrency primary-key lookups, simple OLTP writes, and battle-tested read replication. When a hungry customer taps "Track Order #84920", InnoDB reads the clustered index directly from RAM in microseconds without an extra heap hop.',
              'Its ecosystem—Managed RDS MySQL, Aurora MySQL, PlanetScale/Vitess—also makes horizontal sharding straightforward once ByteBite crosses billions of order rows.',
            ],
            codeBlocks: [
              {
                title: 'Check MySQL version and active storage engine',
                language: 'sql',
                code: `SELECT VERSION() AS mysql_version,
       @@default_storage_engine AS engine,
       @@transaction_isolation AS isolation_level;`,
                explanation: 'Confirms you are running MySQL 8.x with InnoDB and the default REPEATABLE-READ isolation level.',
                runnable: true,
                expectedOutput: `+---------------+--------+-----------------+
| mysql_version | engine | isolation_level |
+---------------+--------+-----------------+
| 8.0.36        | InnoDB | REPEATABLE-READ |
+---------------+--------+-----------------+
1 row in set (0.00 sec)`,
              },
            ],
          },
          {
            heading: 'Syntax Quirks to Remember Early',
            body: [
              'Identifiers in MySQL are wrapped in backticks (`order_id`) rather than double quotes. String concatenation uses CONCAT() instead of || (unless PIPES_AS_CONCAT is enabled), and booleans are aliases for TINYINT(1).',
              'Knowing these defaults on day one prevents subtle bugs when reading cross-database SQL snippets or migrating ByteBite analytics scripts from PostgreSQL.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Out for Double Quotes',
              text: 'In default MySQL mode, "pizza" is treated as a string literal, NOT a column name. Always wrap reserved column or table names like `order` in backticks.',
            },
          },
        ],
        exercise: {
          prompt: 'How does InnoDB physically store table rows compared to PostgreSQL?',
          options: [
            'In a separate unordered heap file with no primary key tree.',
            'Directly inside the leaf pages of the clustered primary key B+Tree index.',
            'In flat CSV files managed by the operating system.',
            'Inside the MySQL query cache in plain JSON.',
          ],
          answer: 'Directly inside the leaf pages of the clustered primary key B+Tree index.',
          explanation:
            'InnoDB clusters row data directly in the primary key B+Tree leaf nodes, making primary-key lookups extremely fast because they avoid an extra heap lookup.',
        },
        toolbox: [
          'InnoDB Clustered Index',
          'SELECT VERSION()',
          '@@transaction_isolation',
          'Backtick Identifiers',
        ],
      },
      {
        id: 'mysql-cli-workbench',
        title: 'MySQL CLI & Workbench Workflow',
        subtitle: 'Connecting on port 3306 and inspecting ByteBite schemas fast',
        readTimeMinutes: 5,
        storyHook:
          'When a late-night ByteBite checkout alert fires, you rarely have time to wait for a heavy GUI to load. The `mysql` CLI gets you into the database over port 3306 in seconds and gives you clean inspection commands.',
        sections: [
          {
            heading: 'Connecting on Default Port 3306',
            body: [
              'MySQL listens on TCP port 3306 by default (with X Protocol on 33060). In production, pass `-p` without typing your password inline so it never lingers in shell history, and target a specific schema like `bytebite`.',
              'MySQL Workbench is great for visual ER diagrams, query profiling, and browsing table previews during development, while the CLI shines for SSH jump hosts, migrations, and quick diagnostics.',
            ],
            codeBlocks: [
              {
                title: 'Connect to ByteBite over the MySQL CLI',
                language: 'bash',
                code: `mysql -h db.bytebite.internal -P 3306 -u app_reader -p bytebite`,
                explanation: 'Prompts securely for the password and drops you directly into the bytebite database.',
                expectedOutput: `Enter password:
Welcome to the MySQL monitor.  Commands end with ; or \\g.
Server version: 8.0.36 MySQL Community Server - GPL
mysql>`,
              },
            ],
          },
          {
            heading: 'Essential Schema Discovery Commands',
            body: [
              'Once connected, four shortcut commands orient you inside any unfamiliar MySQL server: `SHOW DATABASES;`, `USE bytebite;`, `SHOW TABLES;`, and `DESCRIBE orders;`.',
              'Unlike PostgreSQL psql backslash meta-commands (`\\dt`, `\\d`), MySQL relies on SQL-like `SHOW` statements that also work identically inside Workbench, DBeaver, and application drivers.',
            ],
            codeBlocks: [
              {
                title: 'Inspect databases, tables, and column structure',
                language: 'sql',
                code: `SHOW DATABASES;
USE bytebite;
SHOW TABLES;
DESCRIBE orders;`,
                explanation: 'Lists available schemas, selects bytebite, lists tables, and prints column types, nullability, keys, and defaults.',
                runnable: true,
                expectedOutput: `+-------------+--------------+------+-----+-------------------+
| Field       | Type         | Null | Key | Default           |
+-------------+--------------+------+-----+-------------------+
| order_id    | bigint       | NO   | PRI | NULL              |
| customer_id | bigint       | NO   | MUL | NULL              |
| status      | varchar(20)  | NO   |     | pending           |
| total_cents | int unsigned | NO   |     | 0                 |
| created_at  | datetime     | NO   |     | CURRENT_TIMESTAMP |
+-------------+--------------+------+-----+-------------------+`,
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'SHOW CREATE TABLE Is Your Best Friend',
              text: 'Whenever DESCRIBE feels too brief, run `SHOW CREATE TABLE orders\\G`. It reveals exact constraints, indexes, engine, charset, and collation in copy-pasteable SQL.',
            },
          },
          {
            heading: 'Vertical Output with \\G',
            body: [
              'Wide ByteBite tables like `restaurants` or `orders` wrap horribly in narrow terminal windows. Replacing the trailing semicolon `;` with `\\G` prints each row vertically as clean `column: value` pairs.',
              'You can combine `\\G` with `LIMIT 1` or `EXPLAIN` to read dense execution plans without horizontal scrolling.',
            ],
            codeBlocks: [
              {
                title: 'Display a wide order row vertically using \\G',
                language: 'sql',
                code: `SELECT order_id, customer_id, restaurant_id, status, total_amount
FROM orders
WHERE order_id = 1042\\G`,
                explanation: 'Eliminates horizontal table wrapping in terminal sessions.',
                expectedOutput: `*************************** 1. row ***************************
     order_id: 1042
  customer_id: 308
restaurant_id: 19
       status: delivered
 total_amount: 34.50
1 row in set (0.00 sec)`,
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'No Semicolon Needed After \\G',
              text: 'Using `\\G;` runs the query vertically and then throws a harmless empty-query message or syntax complaint in some clients. End with `\\G` alone.',
            },
          },
        ],
        exercise: {
          prompt: 'Which MySQL CLI terminator prints wide query results vertically as key-value pairs?',
          options: ['\\v', '\\G', '\\t', '--vertical;'],
          answer: '\\G',
          explanation:
            'Ending a MySQL CLI statement with \\G formats each returned row vertically so wide tables remain readable in a terminal.',
        },
        toolbox: ['Port 3306', 'SHOW DATABASES', 'DESCRIBE', 'SHOW CREATE TABLE', '\\G'],
      },
      {
        id: 'mysql-engines-innodb-myisam',
        title: 'Storage Engines: InnoDB vs. MyISAM',
        subtitle: 'Buffer Pool, Redo Logs, Undo Logs, and why MyISAM is retired',
        readTimeMinutes: 7,
        storyHook:
          'Years ago, legacy tutorials recommended MyISAM for "faster reads." Then a single restaurant table write locked out every customer browsing menus, and a sudden server crash corrupted the index. Here is why modern ByteBite uses InnoDB exclusively.',
        sections: [
          {
            heading: 'InnoDB vs. MyISAM Head-to-Head',
            body: [
              'InnoDB has been the default storage engine since MySQL 5.5 and is mandatory for MySQL 8.x data dictionary tables. It supports full ACID transactions, row-level locking, foreign keys, and automatic crash recovery.',
              'MyISAM offers only table-level locking, zero transaction rollback, no foreign key enforcement, and fragile crash recovery. A single INSERT into a MyISAM `orders` table blocks concurrent UPDATEs and SELECTs on the entire table.',
            ],
            tablePreview: {
              title: 'InnoDB vs. MyISAM Comparison',
              columns: ['Feature', 'InnoDB (Default)', 'MyISAM (Legacy)'],
              rows: [
                ['Transactions (ACID)', 'Yes (COMMIT / ROLLBACK)', 'No'],
                ['Locking Granularity', 'Row-level locking', 'Table-level locking'],
                ['Foreign Keys', 'Fully enforced', 'Parsed but ignored'],
                ['Crash Recovery', 'Automatic via Redo Log', 'Manual REPAIR TABLE risk'],
                ['MVCC Reads', 'Non-blocking consistent reads', 'No MVCC'],
                ['Primary Key Storage', 'Clustered index', 'Heap pointer file'],
              ],
              caption: 'Always specify or rely on ENGINE=InnoDB for transactional tables.',
            },
          },
          {
            heading: 'Buffer Pool, Redo Log & Undo Log',
            body: [
              'InnoDB stays fast by keeping hot data and index pages in RAM inside the **Buffer Pool** (typically sized to 60–75% of dedicated server memory). Reads hit memory instead of slow SSDs whenever the page is cached.',
              'To guarantee durability without flushing random data pages on every commit, InnoDB writes sequential changes to the **Redo Log** (write-ahead log for crash recovery). Meanwhile, the **Undo Log** stores previous row versions so rolled-back transactions can revert cleanly and concurrent readers get MVCC snapshots.',
            ],
            callout: {
              type: 'anatomy',
              title: 'Three Pillars of InnoDB Durability',
              text: 'Buffer Pool = fast RAM workspace. Redo Log = sequential black-box flight recorder for crash recovery. Undo Log = time machine powering ROLLBACK and MVCC snapshot reads.',
            },
          },
          {
            heading: 'Verifying Table Engines in ByteBite',
            body: [
              'After importing an older SQL dump, always confirm no table accidentally landed on MyISAM. One query against `INFORMATION_SCHEMA.TABLES` audits your entire schema immediately.',
            ],
            codeBlocks: [
              {
                title: 'Audit storage engines and Buffer Pool size',
                language: 'sql',
                code: `SELECT table_name, engine, table_rows
FROM information_schema.tables
WHERE table_schema = 'bytebite'
ORDER BY table_name;

SELECT @@innodb_buffer_pool_size / (1024 * 1024) AS buffer_pool_mb;`,
                explanation: 'Confirms every ByteBite table runs InnoDB and shows the allocated Buffer Pool in megabytes.',
                runnable: true,
                expectedOutput: `+-------------+--------+------------+
| table_name  | engine | table_rows |
+-------------+--------+------------+
| customers   | InnoDB |      14820 |
| menu_items  | InnoDB |       6200 |
| order_items | InnoDB |     184000 |
| orders      | InnoDB |      72500 |
| restaurants | InnoDB |        420 |
+-------------+--------+------------+`,
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'MySQL Silently Ignores Foreign Keys on MyISAM',
              text: 'If a table is created with `ENGINE=MyISAM`, MySQL accepts `FOREIGN KEY` syntax without throwing an error—and then never enforces referential integrity!',
            },
          },
        ],
        exercise: {
          prompt: 'Which InnoDB component enables automatic crash recovery by sequentially recording committed page changes before they hit the main tablespace?',
          options: ['Query Cache', 'Redo Log', 'Binary Sort Buffer', 'MyISAM Repair File'],
          answer: 'Redo Log',
          explanation:
            'The Redo Log acts as InnoDB’s write-ahead log. On crash recovery, InnoDB replays Redo Log entries to restore committed changes that had not yet been flushed from the Buffer Pool to disk.',
        },
        toolbox: ['InnoDB', 'Buffer Pool', 'Redo Log', 'Undo Log', 'INFORMATION_SCHEMA.TABLES'],
      },
    ],
  },
  {
    id: 'mysql-ch2-datatypes',
    track: 'mysql',
    numberLabel: 'Lesson 2',
    title: 'Data Types & Table Design',
    tagline: 'Pick exact bytes for ByteBite prices, emojis, timestamps, and IDs.',
    summary:
      'Avoid floating-point penny bugs with DECIMAL, store global emojis safely with utf8mb4, choose between ENUM and SET, and prevent 2038 timestamp overflows.',
    topics: [
      {
        id: 'mysql-numeric-decimal',
        title: 'Numeric Types: INT, BIGINT, DECIMAL vs. FLOAT',
        subtitle: 'Never lose a single penny on ByteBite order totals',
        readTimeMinutes: 6,
        storyHook:
          'A junior engineer stored menu prices as `FLOAT` because "prices have decimals." Two weeks later, ByteBite finance noticed `$19.99 * 3` summed to `$59.97000122` in one report and dropped pennies in another. Choosing exact numeric types saves accounting nightmares.',
        sections: [
          {
            heading: 'Integer Ranges & UNSIGNED',
            body: [
              'MySQL offers `TINYINT` (1 byte), `SMALLINT` (2 bytes), `MEDIUMINT` (3 bytes), `INT` (4 bytes, up to ~2.1B signed or ~4.2B `UNSIGNED`), and `BIGINT` (8 bytes). Because ByteBite `order_id` and `order_items` grow rapidly, `BIGINT UNSIGNED` guarantees you will never exhaust IDs.',
              'Use `UNSIGNED` only for quantities that can never be negative—like `quantity` or `prep_time_minutes`. Avoid it on calculated deltas such as `balance_diff`, where subtracting a larger number from a smaller one raises an out-of-range error in strict mode.',
            ],
            tablePreview: {
              title: 'Common MySQL Integer Types',
              columns: ['Type', 'Bytes', 'Signed Max', 'Unsigned Max', 'ByteBite Use'],
              rows: [
                ['TINYINT', '1', '127', '255', 'rating (1–5), boolean flag'],
                ['SMALLINT', '2', '32,767', '65,535', 'prep_time_minutes'],
                ['INT', '4', '2.1 billion', '4.2 billion', 'restaurant_id, quantity'],
                ['BIGINT', '8', '9.2e18', '1.8e19', 'order_id, order_item_id'],
              ],
              caption: 'Right-sizing integers keeps InnoDB clustered indexes compact in the Buffer Pool.',
            },
          },
          {
            heading: 'DECIMAL(10,2) vs. FLOAT / DOUBLE',
            body: [
              '`FLOAT` and `DOUBLE` are binary floating-point approximations. Values like `0.1` or `19.99` cannot be represented exactly in base 2, causing silent rounding drift across millions of orders.',
              '`DECIMAL(10,2)` stores exact base-10 digits—up to 10 total digits with 2 after the decimal point (max `99999999.99`). Always use `DECIMAL` (or integer cents) for money, tax rates, and delivery fees.',
            ],
            codeBlocks: [
              {
                title: 'Exact vs. approximate arithmetic in MySQL',
                language: 'sql',
                code: `SELECT CAST(0.1 AS FLOAT) + CAST(0.2 AS FLOAT) AS float_sum,
       CAST(0.1 AS DECIMAL(10,2)) + CAST(0.2 AS DECIMAL(10,2)) AS decimal_sum;

CREATE TABLE menu_items (
  item_id       INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  restaurant_id INT UNSIGNED NOT NULL,
  item_name     VARCHAR(120) NOT NULL,
  price         DECIMAL(10,2) UNSIGNED NOT NULL,
  is_available  TINYINT(1) NOT NULL DEFAULT 1
) ENGINE=InnoDB;`,
                explanation: 'DECIMAL returns exact 0.30 while FLOAT drifts in binary representation.',
                runnable: true,
                expectedOutput: `+--------------------+-------------+
| float_sum          | decimal_sum |
+--------------------+-------------+
| 0.3000000044703484 |        0.30 |
+--------------------+-------------+`,
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Display Widths Like INT(11) Are Deprecated',
              text: 'In MySQL 8.0.17+, `INT(11)` no longer limits storage size—it was only a legacy formatting hint. Write clean `INT` or `BIGINT` without parenthesized widths.',
            },
          },
          {
            heading: 'Choosing Precision Thoughtfully',
            body: [
              'For currency totals use `DECIMAL(10,2)` or `DECIMAL(12,2)`. For tax rates or discount percentages, give yourself extra fractional precision like `DECIMAL(5,4)` (e.g., `0.0825` for 8.25% sales tax) so intermediate calculations stay accurate.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Exact vs. Measured',
              text: 'Rule of thumb: if you count or owe it (money, inventory, points), use `INT` or `DECIMAL`. If you approximate it in physics (GPS latitude/longitude, sensor noise), use `DOUBLE`.',
            },
          },
        ],
        exercise: {
          prompt: 'Which data type should ByteBite use for `menu_items.price` to guarantee exact currency math without binary rounding errors?',
          options: ['FLOAT(10,2)', 'DOUBLE', 'DECIMAL(10,2)', 'MEDIUMINT'],
          answer: 'DECIMAL(10,2)',
          explanation:
            'DECIMAL stores exact base-10 digits, preventing the binary rounding drift inherent to FLOAT and DOUBLE.',
        },
        toolbox: ['BIGINT UNSIGNED', 'DECIMAL(10,2)', 'FLOAT Precision Trap', 'TINYINT(1)'],
      },
      {
        id: 'mysql-strings-enum-set',
        title: 'Strings, utf8mb4 Emojis, ENUM & SET',
        subtitle: 'Handling global restaurant names and status values cleanly',
        readTimeMinutes: 6,
        storyHook:
          'When a Tokyo ramen shop joined ByteBite and added "🍜 Spicy Miso Ramen" to its menu, inserts suddenly crashed with `Incorrect string value`. The culprit was MySQL’s infamous legacy 3-byte `utf8` charset.',
        sections: [
          {
            heading: 'CHAR, VARCHAR, TEXT & utf8mb4',
            body: [
              '`CHAR(n)` stores fixed-length strings (padded internally), ideal for uniform codes like ISO country codes (`CHAR(2)`). `VARCHAR(n)` stores variable-length strings plus 1–2 length bytes, perfect for names, emails, and addresses. `TEXT` stores up to 65 KB externally and cannot have a direct default value in older versions.',
              'Always configure `CHARACTER SET utf8mb4` (the default in MySQL 8.0). Legacy `utf8` (now renamed `utf8mb3`) only supports 3 bytes per character and rejects 4-byte emojis and rare CJK characters.',
            ],
            codeBlocks: [
              {
                title: 'Store emoji menu items safely with utf8mb4',
                language: 'sql',
                code: `CREATE TABLE restaurants (
  restaurant_id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  name          VARCHAR(100) NOT NULL,
  country_code  CHAR(2) NOT NULL DEFAULT 'US',
  description   TEXT
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_0900_ai_ci;`,
                explanation: 'utf8mb4 handles full Unicode including 4-byte emojis, accented letters, and international scripts.',
                expectedOutput: `Query OK, 0 rows affected (0.03 sec)`,
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'The Legacy utf8 Trap',
              text: 'If you ever inherit a table with `DEFAULT CHARSET=utf8`, remember it silently means `utf8mb3`. Convert it to `utf8mb4` before customers leave a ⭐⭐⭐⭐⭐ review!',
            },
          },
          {
            heading: 'ENUM vs. SET in MySQL',
            body: [
              '`ENUM` lets a column store **exactly one** value from a predefined list (stored internally as a compact 1–2 byte integer). `SET` lets a column store **zero, one, or multiple** comma-separated values from a list using a bitmask.',
              'For example, `orders.status` takes one state (`ENUM`), while `menu_items.dietary_tags` can hold multiple tags (`SET`).',
            ],
            codeBlocks: [
              {
                title: 'ENUM (single choice) vs. SET (multiple choices)',
                language: 'sql',
                code: `ALTER TABLE orders
  MODIFY status ENUM('pending','confirmed','preparing','delivered','cancelled')
  NOT NULL DEFAULT 'pending';

ALTER TABLE menu_items
  ADD COLUMN dietary_tags SET('vegan','vegetarian','gluten_free','spicy')
  DEFAULT NULL;

SELECT item_name, dietary_tags
FROM menu_items
WHERE FIND_IN_SET('vegan', dietary_tags) > 0;`,
                explanation: 'ENUM enforces a single status value; SET stores combinations like vegan,gluten_free queried with FIND_IN_SET().',
                runnable: true,
                expectedOutput: `+--------------------+-------------------+
| item_name          | dietary_tags      |
+--------------------+-------------------+
| Tofu Poke Bowl     | vegan,gluten_free |
| Spicy Veggie Ramen | vegan,spicy       |
+--------------------+-------------------+`,
              },
            ],
          },
          {
            heading: 'When to Prefer Lookup Tables',
            body: [
              'Although `ENUM` is compact, adding or reordering values on a huge table can require schema changes, and `ENUM` sorts by internal numeric index instead of alphabetically. For fast-changing categories, a normalized lookup table with a foreign key is often easier to evolve.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Never Sort ENUM Expecting Alphabetical Order',
              text: 'In MySQL, `ORDER BY status` sorts by the list position (`pending`=1, `confirmed`=2...), NOT A-to-Z. Cast with `CAST(status AS CHAR)` if you need alphabetical sorting.',
            },
          },
        ],
        exercise: {
          prompt: 'Why should new MySQL 8.x tables always use `utf8mb4` instead of legacy `utf8`?',
          options: [
            'utf8mb4 compresses integers to save disk space.',
            'Legacy utf8 (utf8mb3) only stores up to 3 bytes per character and rejects 4-byte emojis.',
            'utf8mb4 enables automatic foreign keys on MyISAM.',
            'Legacy utf8 does not support English ASCII characters.',
          ],
          answer: 'Legacy utf8 (utf8mb3) only stores up to 3 bytes per character and rejects 4-byte emojis.',
          explanation:
            'MySQL’s legacy utf8 alias is capped at 3 bytes per character (utf8mb3). utf8mb4 supports the full 4-byte Unicode range including emojis.',
        },
        toolbox: ['CHAR vs VARCHAR', 'utf8mb4', 'ENUM', 'SET', 'FIND_IN_SET()'],
      },
      {
        id: 'mysql-dates-autoincrement',
        title: 'DATETIME vs. TIMESTAMP & AUTO_INCREMENT',
        subtitle: 'Avoiding the 2038 cliff, time-zone drift, and ID gaps',
        readTimeMinutes: 6,
        storyHook:
          'ByteBite operates in New York, London, and Tokyo. When a customer complained their lunch order showed a timestamp from tomorrow, engineers realized they had mixed `DATETIME` and `TIMESTAMP` across services.',
        sections: [
          {
            heading: 'DATETIME vs. TIMESTAMP (2038 Limit & UTC)',
            body: [
              '`TIMESTAMP` stores seconds since the Unix epoch (`1970-01-01 00:00:01 UTC`) in 4 bytes. MySQL converts it to UTC on write and back to the session time zone on read. Its major flaw: it maxes out on **2038-01-19 03:14:07 UTC** (the Year 2038 problem).',
              '`DATETIME` stores literal calendar dates (`1000-01-01` to `9999-12-31`) in 5 bytes (plus optional fractional seconds like `DATETIME(3)`). It performs **no** time-zone conversion, so store UTC explicitly at the application or server layer.',
            ],
            tablePreview: {
              title: 'DATETIME vs. TIMESTAMP',
              columns: ['Property', 'DATETIME', 'TIMESTAMP'],
              rows: [
                ['Storage Size', '5 bytes (+ fractional)', '4 bytes (+ fractional)'],
                ['Valid Range', '1000-01-01 to 9999-12-31', '1970-01-01 to 2038-01-19'],
                ['Time Zone Handling', 'None (literal wall-clock)', 'Converts to/from UTC'],
                ['2038 Safe?', 'Yes', 'No (32-bit epoch)'],
                ['Best ByteBite Use', 'Birthdays, future schedules', 'Audit logs (with UTC care)'],
              ],
              caption: 'Modern MySQL 8.x apps usually standardize on DATETIME stored in UTC.',
            },
          },
          {
            heading: 'How AUTO_INCREMENT Really Behaves',
            body: [
              'Adding `AUTO_INCREMENT` to an integer primary key generates sequential IDs automatically. In MySQL 8.0, InnoDB persists the counter in the redo log so restarting the server no longer resets the sequence backward.',
              'However, gaps in IDs are completely normal: if an `INSERT` fails a unique constraint or rolls back, the allocated number is never reused. Never rely on `order_id` being gap-free for invoice numbering.',
            ],
            codeBlocks: [
              {
                title: 'Create orders with UTC DATETIME(3) and AUTO_INCREMENT',
                language: 'sql',
                code: `CREATE TABLE orders (
  order_id     BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  customer_id  BIGINT UNSIGNED NOT NULL,
  placed_at    DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
  updated_at   DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3)
                            ON UPDATE CURRENT_TIMESTAMP(3),
  PRIMARY KEY (order_id)
) ENGINE=InnoDB AUTO_INCREMENT=1000;`,
                explanation: 'Starts order IDs at 1000 and tracks millisecond-precision creation and update times automatically.',
                expectedOutput: `Query OK, 0 rows affected (0.04 sec)`,
              },
            ],
          },
          {
            heading: 'Working with Session Time Zones',
            body: [
              'Check `@@global.time_zone` and `@@session.time_zone` before debugging odd timestamps. Setting the server default to `+00:00` (UTC) keeps both `NOW()` and `TIMESTAMP` aligned across cloud regions.',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'RDS & Aurora Default to UTC',
              text: 'Managed AWS RDS MySQL and Google Cloud SQL default to UTC (`SYSTEM` -> UTC). Format dates into the customer’s local time zone in your API or frontend layer.',
            },
          },
        ],
        exercise: {
          prompt: 'What is a key limitation of MySQL’s `TIMESTAMP` data type compared to `DATETIME`?',
          options: [
            'TIMESTAMP cannot store hours or minutes.',
            'TIMESTAMP hits the Year 2038 upper limit (2038-01-19 03:14:07 UTC).',
            'TIMESTAMP uses 16 bytes per row.',
            'TIMESTAMP does not support DEFAULT CURRENT_TIMESTAMP.',
          ],
          answer: 'TIMESTAMP hits the Year 2038 upper limit (2038-01-19 03:14:07 UTC).',
          explanation:
            'Because TIMESTAMP is a 32-bit Unix epoch value, it cannot represent dates past January 19, 2038 UTC. DATETIME spans years 1000 through 9999.',
        },
        toolbox: ['DATETIME(3)', 'TIMESTAMP 2038 Limit', 'ON UPDATE CURRENT_TIMESTAMP', 'AUTO_INCREMENT'],
      },
    ],
  },
  {
    id: 'mysql-ch3-querying',
    track: 'mysql',
    numberLabel: 'Lesson 3',
    title: 'Core Querying & Filtering',
    tagline: 'Sort, filter, search, and paginate ByteBite catalogs like a pro.',
    summary:
      'Master MySQL’s NULL-first sorting rule, case-insensitive collations with LIKE and REGEXP, and high-performance keyset pagination.',
    topics: [
      {
        id: 'mysql-select-order-nulls',
        title: 'SELECT, DISTINCT & ORDER BY (NULLs Sort First!)',
        subtitle: 'Why missing ratings sneak to the top in MySQL',
        readTimeMinutes: 5,
        storyHook:
          'When ByteBite sorted restaurants by `rating ASC` to inspect the worst performers, brand-new restaurants with no reviews yet (`NULL`) jumped straight to row 1—ahead of 1.5-star spots!',
        sections: [
          {
            heading: 'SELECT & DISTINCT Basics',
            body: [
              'Always list explicit column names instead of `SELECT *` in production queries so network traffic stays slim and covering indexes can satisfy queries without touching full rows.',
              'Use `DISTINCT` to deduplicate result rows—for example, finding every unique city where ByteBite has active restaurants.',
            ],
            codeBlocks: [
              {
                title: 'Fetch unique restaurant cities cleanly',
                language: 'sql',
                code: `SELECT DISTINCT city
FROM restaurants
ORDER BY city ASC;`,
                explanation: 'Returns each city once in alphabetical order.',
                runnable: true,
                expectedOutput: `+-----------+
| city      |
+-----------+
| Austin    |
| Chicago   |
| New York  |
| Seattle   |
+-----------+`,
              },
            ],
          },
          {
            heading: 'The MySQL NULL Sorting Rule',
            body: [
              'In PostgreSQL and Oracle, `NULL` values sort **LAST** on `ASC`. In MySQL, `NULL` is considered **lower than any non-NULL value**, so `NULL`s sort **FIRST on `ASC`** and **LAST on `DESC`**.',
              'MySQL does **not** support PostgreSQL’s `NULLS FIRST` / `NULLS LAST` keywords. Instead, push NULLs to the end cleanly with `column IS NULL ASC, column ASC`.',
            ],
            codeBlocks: [
              {
                title: 'Push NULL ratings to the bottom on ASC sort',
                language: 'sql',
                code: `SELECT name, rating
FROM restaurants
ORDER BY rating IS NULL ASC, rating ASC;`,
                explanation: '`rating IS NULL` evaluates to 0 for non-NULL rows and 1 for NULL rows, sorting real ratings first and unrated restaurants last.',
                runnable: true,
                expectedOutput: `+-------------------+--------+
| name              | rating |
+-------------------+--------+
| Late Night Tacos  |    2.8 |
| Burger Hub        |    4.2 |
| Ramen District    |    4.9 |
| Brand New Bistro  |   NULL |
+-------------------+--------+`,
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'No NULLS LAST Keyword in MySQL',
              text: 'Writing `ORDER BY rating ASC NULLS LAST` raises a syntax error in MySQL 8.x. Use `ORDER BY rating IS NULL, rating ASC` (or `-rating DESC` for numeric columns).',
            },
          },
          {
            heading: 'Sorting by Multiple Columns',
            body: [
              'Tie-break equal sort keys by listing secondary columns—for instance `ORDER BY city ASC, rating DESC, restaurant_id ASC`. Adding a unique tie-breaker guarantees deterministic ordering across pages.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Add a Tie-Breaker',
              text: 'If five restaurants share a 4.5 rating, MySQL may return them in any order unless you add `, restaurant_id ASC` at the end of `ORDER BY`.',
            },
          },
        ],
        exercise: {
          prompt: 'How does MySQL sort `NULL` values when executing `ORDER BY rating ASC`?',
          options: [
            'NULLs appear LAST.',
            'NULLs appear FIRST because MySQL treats NULL as smaller than any non-NULL value.',
            'NULLs are excluded from the result set automatically.',
            'MySQL throws an error unless NULLS FIRST is specified.',
          ],
          answer: 'NULLs appear FIRST because MySQL treats NULL as smaller than any non-NULL value.',
          explanation:
            'Unlike PostgreSQL, MySQL places NULLs first in ASC order and last in DESC order. Use `ORDER BY rating IS NULL, rating ASC` to push NULLs to the end.',
        },
        toolbox: ['SELECT DISTINCT', 'NULLs Sort First', 'IS NULL Sort Trick', 'Deterministic Tie-Breaker'],
      },
      {
        id: 'mysql-where-like-regexp',
        title: 'WHERE, Case-Insensitive Collation, LIKE & REGEXP',
        subtitle: 'Searching menu items accurately without surprises',
        readTimeMinutes: 6,
        storyHook:
          'A customer typed `"burger"` in lowercase and ByteBite matched `"BURGER"`, `"Burger"`, and `"bUrGeR"` automatically—no `LOWER()` needed. That magic comes from MySQL’s default collation, and it can surprise engineers expecting strict case sensitivity.',
        sections: [
          {
            heading: 'Default Case-Insensitive Collation',
            body: [
              'MySQL 8.0’s default collation is `utf8mb4_0900_ai_ci`: `ai` means accent-insensitive (`cafe` matches `café`) and `ci` means case-insensitive (`burger` matches `Burger`).',
              'If you need a strict case-sensitive match—say for a promo code like `BITE50`—use the `BINARY` operator or switch that column to a `_bin` collation.',
            ],
            codeBlocks: [
              {
                title: 'Compare default vs. case-sensitive matching',
                language: 'sql',
                code: `SELECT 'Café' = 'cafe' AS default_ci_ai,
       BINARY 'BITE50' = 'bite50' AS case_sensitive;`,
                explanation: 'The default collation treats accented and differently cased strings as equal; BINARY forces exact byte comparison.',
                runnable: true,
                expectedOutput: `+---------------+----------------+
| default_ci_ai | case_sensitive |
+---------------+----------------+
|             1 |              0 |
+---------------+----------------+`,
              },
            ],
          },
          {
            heading: 'Pattern Matching with LIKE',
            body: [
              '`LIKE` uses `%` to match zero or more characters and `_` to match a single character. Prefix searches (`LIKE \'Bur%\'`) can use a standard B+Tree index, whereas leading wildcards (`LIKE \'%burger%\'`) force a full table scan.',
            ],
            codeBlocks: [
              {
                title: 'Search ByteBite menus with LIKE wildcards',
                language: 'sql',
                code: `SELECT item_name, price
FROM menu_items
WHERE item_name LIKE 'Spicy%'
  AND price BETWEEN 8.00 AND 18.00;`,
                explanation: 'SARGable prefix match using BETWEEN (inclusive on both ends).',
                runnable: true,
                expectedOutput: `+--------------------+-------+
| item_name          | price |
+--------------------+-------+
| Spicy Miso Ramen   | 15.50 |
| Spicy Veggie Wrap  | 11.25 |
+--------------------+-------+`,
              },
            ],
          },
          {
            heading: 'Flexible Filtering with REGEXP',
            body: [
              'MySQL 8.x embeds the ICU regular expression engine via `REGEXP` (and `REGEXP_LIKE()`). Use it for complex rules like matching menu items starting with digits or containing whole words (`\\b`), keeping in mind that `REGEXP` cannot use standard B+Tree indexes.',
            ],
            codeBlocks: [
              {
                title: 'Match tacos or burritos with REGEXP',
                language: 'sql',
                code: `SELECT item_name
FROM menu_items
WHERE item_name REGEXP '\\\\b(taco|burrito)s?\\\\b';`,
                explanation: 'Matches whole words taco, tacos, burrito, or burritos (case-insensitive under default collation).',
                expectedOutput: `+----------------------+
| item_name            |
+----------------------+
| Crispy Fish Tacos    |
| Classic Beef Burrito |
+----------------------+`,
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Leading Wildcards Disable Indexes',
              text: 'Both `LIKE \'%pizza%\'` and `REGEXP` scan every row in InnoDB. For search boxes over large menus, add a `FULLTEXT` index instead.',
            },
          },
        ],
        exercise: {
          prompt: 'What do the `ai_ci` suffixes in MySQL 8.0’s default collation `utf8mb4_0900_ai_ci` stand for?',
          options: [
            'ASCII-only and case-independent',
            'Accent-insensitive and case-insensitive',
            'Auto-indexed and character-isolated',
            'Alphabet-insensitive and column-indexed',
          ],
          answer: 'Accent-insensitive and case-insensitive',
          explanation:
            '`ai` means accent-insensitive (cafe = café) and `ci` means case-insensitive (Burger = burger).',
        },
        toolbox: ['utf8mb4_0900_ai_ci', 'BINARY Comparison', 'LIKE Wildcards', 'REGEXP'],
      },
      {
        id: 'mysql-limit-pagination',
        title: 'LIMIT, OFFSET & Keyset Pagination',
        subtitle: 'Stop deep pages from melting your MySQL CPU',
        readTimeMinutes: 6,
        storyHook:
          'Page 1 of ByteBite’s order history loaded in 4 ms. Page 500 took 1.8 seconds—and the database CPU spiked every time an admin clicked "Next." Welcome to the OFFSET performance cliff.',
        sections: [
          {
            heading: 'Two LIMIT Syntaxes in MySQL',
            body: [
              'MySQL supports both the SQL-standard `LIMIT count OFFSET skip` and the shorthand `LIMIT skip, count`. Notice the argument order **reverses** in the comma form—a classic source of off-by-one bugs!',
              'Always prefer `LIMIT count OFFSET skip` because it is self-documenting and matches PostgreSQL and SQLite.',
            ],
            codeBlocks: [
              {
                title: 'Equivalent page-3 queries (20 rows per page)',
                language: 'sql',
                code: `-- Preferred readable syntax (skip 40, return 20)
SELECT order_id, total_amount
FROM orders
ORDER BY order_id DESC
LIMIT 20 OFFSET 40;

-- Legacy MySQL comma shorthand (OFFSET first, COUNT second!)
SELECT order_id, total_amount
FROM orders
ORDER BY order_id DESC
LIMIT 40, 20;`,
                explanation: 'Both return rows 41–60, but LIMIT count OFFSET skip eliminates argument-order confusion.',
                expectedOutput: `+----------+--------------+
| order_id | total_amount |
+----------+--------------+
|     9960 |        27.40 |
|     9959 |        18.90 |
+----------+--------------+
-- (20 rows returned)`,
              },
            ],
          },
          {
            heading: 'Why Deep OFFSET Gets Slow',
            body: [
              'When you run `LIMIT 20 OFFSET 50000`, MySQL does **not** jump straight to row 50,001. It reads and sorts **50,020** rows, throws away the first 50,000, and returns only 20. Plus, if a new order arrives between page loads, users see duplicate rows.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Bookmark vs. Counting Pages',
              text: 'OFFSET is like telling someone "skip the first 50,000 tickets, then hand me 20." Keyset pagination is placing a bookmark at the last order ID you read and saying "hand me the next 20 after this bookmark."',
            },
          },
          {
            heading: 'Fast Keyset (Cursor) Pagination',
            body: [
              'Keyset pagination uses a `WHERE` filter on the last seen indexed value (`order_id < :last_seen_id`) instead of `OFFSET`. InnoDB jumps directly to that key in the B+Tree in O(log n) time—page 500 is just as fast as page 1.',
            ],
            codeBlocks: [
              {
                title: 'Keyset pagination for infinite-scroll order feed',
                language: 'sql',
                code: `-- Client passes the lowest order_id from the previous page (e.g., 9941)
SELECT order_id, customer_id, status, total_amount
FROM orders
WHERE order_id < 9941
ORDER BY order_id DESC
LIMIT 20;`,
                explanation: 'Uses the primary key index directly—reads exactly 20 rows with zero wasted work.',
                runnable: true,
                expectedOutput: `+----------+-------------+-----------+--------------+
| order_id | customer_id | status    | total_amount |
+----------+-------------+-----------+--------------+
|     9940 |         412 | delivered |        42.10 |
|     9939 |         108 | preparing |        19.75 |
+----------+-------------+-----------+--------------+`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which query returns 10 rows starting after skipping the first 30 rows?',
          options: [
            'LIMIT 10, 30',
            'LIMIT 30 OFFSET 10',
            'LIMIT 10 OFFSET 30',
            'OFFSET 10 LIMIT 30',
          ],
          answer: 'LIMIT 10 OFFSET 30',
          explanation:
            '`LIMIT count OFFSET skip` skips 30 rows and returns 10. In the comma shorthand, the order reverses (`LIMIT 30, 10`).',
        },
        toolbox: ['LIMIT count OFFSET n', 'Comma Shorthand Trap', 'Keyset Pagination', 'Index Seek'],
      },
    ],
  },
  {
    id: 'mysql-ch4-dml',
    track: 'mysql',
    numberLabel: 'Lesson 4',
    title: 'DML & Upserts',
    tagline: 'Insert, update, delete, and upsert ByteBite records safely at scale.',
    summary:
      'Batch inserts with LAST_INSERT_ID(), guard against accidental table wipes using SQL_SAFE_UPDATES and batched deletes, and master MySQL 8.0.20+ alias upserts.',
    topics: [
      {
        id: 'mysql-insert-ignore',
        title: 'Multi-Row INSERT, LAST_INSERT_ID() & INSERT IGNORE',
        subtitle: 'Bulk loading order items cleanly without choking round-trips',
        readTimeMinutes: 5,
        storyHook:
          'When a corporate team placed a 40-item lunch order, ByteBite’s old loop fired 40 separate `INSERT` statements over the network. Switching to one multi-row `INSERT` cut checkout latency by 80%.',
        sections: [
          {
            heading: 'Multi-Row INSERT & LAST_INSERT_ID()',
            body: [
              'Passing multiple value tuples in one `INSERT` statement drastically reduces network round-trips and redo log flushes. After inserting a parent row into `orders`, call `LAST_INSERT_ID()` on the **same connection** to fetch its generated `order_id` safely—even when thousands of other customers insert simultaneously.',
            ],
            codeBlocks: [
              {
                title: 'Insert order and multiple items using LAST_INSERT_ID()',
                language: 'sql',
                code: `INSERT INTO orders (customer_id, restaurant_id, status, total_amount)
VALUES (308, 19, 'pending', 34.50);

SET @new_order_id = LAST_INSERT_ID();

INSERT INTO order_items (order_id, item_id, quantity, unit_price)
VALUES
  (@new_order_id, 101, 2, 12.00),
  (@new_order_id, 204, 1, 10.50);`,
                explanation: 'LAST_INSERT_ID() is strictly connection-scoped, so concurrent users never collide.',
                runnable: true,
                expectedOutput: `Query OK, 1 row affected (0.01 sec)
Query OK, 2 rows affected (0.01 sec)
Records: 2  Duplicates: 0  Warnings: 0`,
              },
            ],
          },
          {
            heading: 'Skipping Duplicates with INSERT IGNORE',
            body: [
              'Normally, inserting a row that violates a `UNIQUE` key aborts the entire batch. `INSERT IGNORE` downgrades duplicate-key errors into warnings and inserts all valid rows.',
            ],
            codeBlocks: [
              {
                title: 'Bulk-import promo subscribers while ignoring existing emails',
                language: 'sql',
                code: `INSERT IGNORE INTO customers (email, full_name)
VALUES
  ('maya@bytebite.app', 'Maya Lin'),
  ('existing@bytebite.app', 'Already Here');

SHOW WARNINGS;`,
                explanation: 'Inserts Maya and skips the duplicate email cleanly instead of failing the statement.',
                expectedOutput: `Query OK, 1 row affected, 1 warning (0.01 sec)
Records: 2  Duplicates: 0  Warnings: 1`,
              },
            ],
          },
          {
            heading: 'The Danger of Blind IGNORE',
            body: [
              '`INSERT IGNORE` does not only ignore duplicate keys—it also silently suppresses `NOT NULL` violations (inserting default values) and string truncation warnings! Use it carefully and inspect `SHOW WARNINGS`.',
            ],
            callout: {
              type: 'watch-out',
              title: 'INSERT IGNORE Hides Bad Data',
              text: 'If you only want to skip duplicate keys while still rejecting bad data types or NULLs, prefer `ON DUPLICATE KEY UPDATE id = id` or validate inputs beforehand.',
            },
          },
        ],
        exercise: {
          prompt: 'Is `LAST_INSERT_ID()` safe when hundreds of concurrent ByteBite users insert into `orders` at the same millisecond?',
          options: [
            'No, it returns the highest ID inserted across the entire server.',
            'Yes, it is maintained independently per client connection.',
            'Only if you lock the entire orders table first.',
            'Only on MyISAM tables.',
          ],
          answer: 'Yes, it is maintained independently per client connection.',
          explanation:
            'MySQL tracks LAST_INSERT_ID() per session/connection, so another user’s INSERT will never overwrite your session’s generated ID.',
        },
        toolbox: ['Multi-row INSERT', 'LAST_INSERT_ID()', 'INSERT IGNORE', 'SHOW WARNINGS'],
      },
      {
        id: 'mysql-update-delete-safe',
        title: 'Safe UPDATE/DELETE, Batched Purges & TRUNCATE',
        subtitle: 'Preventing resume-generating WHERE-less disasters',
        readTimeMinutes: 6,
        storyHook:
          'Every DBA remembers the cold sweat of hitting Enter on `UPDATE customers SET is_vip = 1` without a `WHERE` clause. MySQL ships with built-in guardrails so one typo cannot rewrite your entire ByteBite database.',
        sections: [
          {
            heading: 'SQL_SAFE_UPDATES Guardrail',
            body: [
              'Enabling `SET SQL_SAFE_UPDATES = 1;` (enabled by default in MySQL Workbench) blocks any `UPDATE` or `DELETE` that lacks a `WHERE` clause referencing a key column or a `LIMIT`. It turns catastrophic typos into harmless error code 1175.',
            ],
            codeBlocks: [
              {
                title: 'Safe mode catches a missing WHERE clause',
                language: 'sql',
                code: `SET SQL_SAFE_UPDATES = 1;

UPDATE orders SET status = 'cancelled';`,
                explanation: 'MySQL refuses to execute the blanket update immediately.',
                expectedOutput: `ERROR 1175 (HY000): You are using safe update mode and you tried to update a table without a WHERE that uses a KEY column.`,
              },
            ],
          },
          {
            heading: 'Chunked Deletes with ORDER BY ... LIMIT',
            body: [
              'Deleting 5 million old webhook logs in one giant `DELETE` locks rows, bloats the Undo Log, and spikes replication lag. MySQL uniquely allows `DELETE ... ORDER BY ... LIMIT` so you can purge rows in calm, small batches.',
            ],
            codeBlocks: [
              {
                title: 'Delete stale cancelled orders in safe chunks of 1,000',
                language: 'sql',
                code: `DELETE FROM orders
WHERE status = 'cancelled'
  AND placed_at < DATE_SUB(NOW(), INTERVAL 180 DAY)
ORDER BY order_id ASC
LIMIT 1000;`,
                explanation: 'Repeat in a loop with a short pause between batches until 0 rows are affected.',
                runnable: true,
                expectedOutput: `Query OK, 1000 rows affected (0.04 sec)`,
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Bite-Sized Purges Keep Replication Happy',
              text: 'Small 1,000–5,000 row deletes commit in milliseconds, letting replicas catch up and keeping customer checkout queries snappy.',
            },
          },
          {
            heading: 'DELETE vs. TRUNCATE',
            body: [
              '`DELETE FROM table` is DML: it removes rows one by one, logs each row to Undo/Redo logs, fires `DELETE` triggers, and can be rolled back. `TRUNCATE TABLE` is DDL: it drops and recreates the table instantaneously, resets `AUTO_INCREMENT`, and **cannot be rolled back** (implicit commit).',
            ],
            tablePreview: {
              title: 'DELETE vs. TRUNCATE in MySQL 8.x',
              columns: ['Behavior', 'DELETE', 'TRUNCATE'],
              rows: [
                ['SQL Category', 'DML', 'DDL (implicit commit)'],
                ['Rollbackable?', 'Yes', 'No'],
                ['Resets AUTO_INCREMENT?', 'No', 'Yes'],
                ['Supports WHERE?', 'Yes', 'No'],
                ['Speed on 10M rows', 'Slow (row-by-row)', 'Near-instant'],
              ],
              caption: 'Never run TRUNCATE inside a transaction expecting ROLLBACK to save you.',
            },
          },
        ],
        exercise: {
          prompt: 'Which statement accurately describes `TRUNCATE TABLE` in MySQL 8.x?',
          options: [
            'It is DML and can be rolled back inside a transaction.',
            'It is DDL, resets AUTO_INCREMENT, and triggers an implicit commit.',
            'It supports a WHERE clause to delete selective rows.',
            'It runs slower than DELETE without a WHERE clause.',
          ],
          answer: 'It is DDL, resets AUTO_INCREMENT, and triggers an implicit commit.',
          explanation:
            'TRUNCATE drops and recreates the table structure as DDL, resetting AUTO_INCREMENT and bypassing rollback.',
        },
        toolbox: ['SQL_SAFE_UPDATES', 'DELETE ORDER BY LIMIT', 'TRUNCATE vs DELETE', 'Implicit Commit'],
      },
      {
        id: 'mysql-on-duplicate-upsert',
        title: 'Upserts: ON DUPLICATE KEY UPDATE (MySQL 8.0.20+)',
        subtitle: 'Using modern row-alias syntax and avoiding REPLACE INTO',
        readTimeMinutes: 6,
        storyHook:
          'When ByteBite syncs menu updates from a restaurant POS, new items should be inserted while existing items update their price. MySQL’s upsert syntax handles both in one atomic statement—just make sure you use the modern 8.0.20+ alias!',
        sections: [
          {
            heading: 'Modern Alias Syntax (AS new)',
            body: [
              'Older MySQL tutorials use `VALUES(price)` inside `ON DUPLICATE KEY UPDATE`, which was **deprecated in MySQL 8.0.20**. The modern syntax assigns a row alias (`AS new`) so you can reference incoming values clearly as `new.price` and `new.item_name`.',
            ],
            codeBlocks: [
              {
                title: 'Atomic menu upsert using MySQL 8.0.20+ alias syntax',
                language: 'sql',
                code: `INSERT INTO menu_items (restaurant_id, sku, item_name, price)
VALUES
  (19, 'RAMEN-01', 'Spicy Miso Ramen', 16.50),
  (19, 'GYOZA-04', 'Crispy Pork Gyoza', 8.25)
AS new
ON DUPLICATE KEY UPDATE
  item_name = new.item_name,
  price     = new.price;`,
                explanation: 'Inserts new SKUs and updates existing ones in a single atomic round-trip with zero deprecation warnings.',
                runnable: true,
                expectedOutput: `Query OK, 3 rows affected (0.01 sec)
-- (1 row inserted = 1, 1 row updated = 2 -> total 3)`,
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why "3 Rows Affected" for 2 Rows?',
              text: 'MySQL reports 1 for each inserted row, 2 for each updated row whose values changed, and 0 for an existing row with identical values.',
            },
          },
          {
            heading: 'Why You Should Avoid REPLACE INTO',
            body: [
              '`REPLACE INTO` looks convenient, but under the hood it executes a **DELETE followed by an INSERT** whenever a duplicate key hits. That silently destroys your row, resets untouched columns to defaults, increments `AUTO_INCREMENT`, fires DELETE triggers, and can even cascade-delete child `order_items`!',
            ],
            callout: {
              type: 'watch-out',
              title: 'REPLACE INTO Triggers ON DELETE CASCADE',
              text: 'Running `REPLACE INTO customers` for an existing user can wipe out all of their linked orders if foreign keys use `ON DELETE CASCADE`. Always use `INSERT ... ON DUPLICATE KEY UPDATE` instead.',
            },
          },
          {
            heading: 'Conditional Updates Inside Upserts',
            body: [
              'You can even keep existing data when appropriate—for example, updating `price` only if the incoming `new.updated_at` is newer than the stored row’s `updated_at` using `IF()`.',
            ],
            codeBlocks: [
              {
                title: 'Only overwrite if incoming value is newer',
                language: 'sql',
                code: `INSERT INTO menu_items (restaurant_id, sku, price, updated_at)
VALUES (19, 'RAMEN-01', 15.99, '2026-04-01 10:00:00')
AS new
ON DUPLICATE KEY UPDATE
  price = IF(new.updated_at >= menu_items.updated_at, new.price, menu_items.price),
  updated_at = GREATEST(menu_items.updated_at, new.updated_at);`,
                explanation: 'Prevents stale out-of-order POS webhooks from reverting newer menu prices.',
                expectedOutput: `Query OK, 0 rows affected (0.01 sec)`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Why is `INSERT ... ON DUPLICATE KEY UPDATE` strongly preferred over `REPLACE INTO`?',
          options: [
            'REPLACE INTO only works with integers.',
            'REPLACE INTO performs a DELETE then INSERT, which can reset omitted columns, bump AUTO_INCREMENT, and trigger ON DELETE CASCADE.',
            'ON DUPLICATE KEY UPDATE bypasses unique constraints completely.',
            'REPLACE INTO is not supported in InnoDB.',
          ],
          answer: 'REPLACE INTO performs a DELETE then INSERT, which can reset omitted columns, bump AUTO_INCREMENT, and trigger ON DELETE CASCADE.',
          explanation:
            'Unlike an in-place UPDATE, REPLACE INTO deletes the existing row first and inserts a brand-new row, risking unintended cascades and lost column data.',
        },
        toolbox: ['ON DUPLICATE KEY UPDATE', 'AS new Alias (8.0.20+)', 'Avoid REPLACE INTO', 'Idempotent Upserts'],
      },
    ],
  },
  {
    id: 'mysql-ch5-joins-cte',
    track: 'mysql',
    numberLabel: 'Lesson 5',
    title: 'Joins, Grouping & Subqueries',
    tagline: 'Combine ByteBite tables, compute rollups, and write clean MySQL 8 CTEs.',
    summary:
      'Emulate FULL OUTER JOIN via UNION, navigate ONLY_FULL_GROUP_BY and WITH ROLLUP, choose EXISTS over NOT IN, and build recursive category trees.',
    topics: [
      {
        id: 'mysql-joins-full-outer',
        title: 'INNER, LEFT, RIGHT & Emulating FULL OUTER JOIN',
        subtitle: 'Filling the one missing join keyword in MySQL',
        readTimeMinutes: 6,
        storyHook:
          'Finance wanted one reconciliation report showing every ByteBite order **and** every payment gateway event—even unmatched orphans on either side. In MySQL, typing `FULL OUTER JOIN` throws an instant syntax error.',
        sections: [
          {
            heading: 'Core Join Types in ByteBite',
            body: [
              '`INNER JOIN` returns only matching pairs (orders with valid customers). `LEFT JOIN` keeps every row from the left table and fills unmatched right columns with `NULL` (find customers who have never ordered). `RIGHT JOIN` flips that direction—though most teams rewrite it as a `LEFT JOIN` for readability.',
            ],
            codeBlocks: [
              {
                title: 'Find customers who have never placed an order',
                language: 'sql',
                code: `SELECT c.customer_id, c.full_name
FROM customers c
LEFT JOIN orders o ON c.customer_id = o.customer_id
WHERE o.order_id IS NULL;`,
                explanation: 'The classic anti-join pattern: LEFT JOIN followed by WHERE right_key IS NULL.',
                runnable: true,
                expectedOutput: `+-------------+--------------+
| customer_id | full_name    |
+-------------+--------------+
|         415 | Priya Nair   |
|         422 | Sam Carter   |
+-------------+--------------+`,
              },
            ],
          },
          {
            heading: 'Emulating FULL OUTER JOIN via UNION',
            body: [
              'MySQL 8.x has no native `FULL OUTER JOIN`. Combine a `LEFT JOIN` with a `RIGHT JOIN` using `UNION` (which deduplicates matched rows). For better performance on large tables, use `UNION ALL` with `WHERE left.id IS NULL` on the second branch so MySQL skips the deduplication sort.',
            ],
            codeBlocks: [
              {
                title: 'Fast FULL OUTER JOIN emulation with UNION ALL',
                language: 'sql',
                code: `SELECT r.restaurant_id, r.name, o.order_id
FROM restaurants r
LEFT JOIN orders o ON r.restaurant_id = o.restaurant_id

UNION ALL

SELECT r.restaurant_id, r.name, o.order_id
FROM restaurants r
RIGHT JOIN orders o ON r.restaurant_id = o.restaurant_id
WHERE r.restaurant_id IS NULL;`,
                explanation: 'First query returns matched rows + restaurants without orders; second adds orphaned orders without restaurants.',
                runnable: true,
                expectedOutput: `+---------------+------------------+----------+
| restaurant_id | name             | order_id |
+---------------+------------------+----------+
|            19 | Ramen District   |     1042 |
|            24 | New Sushi Spot   |     NULL |
|          NULL | NULL             |     9999 |
+---------------+------------------+----------+`,
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'UNION ALL + WHERE IS NULL Beats Plain UNION',
              text: 'Plain `UNION` sorts the entire combined result set to remove duplicates. Filtering the second branch with `WHERE r.restaurant_id IS NULL` guarantees disjoint sets so `UNION ALL` runs faster.',
            },
          },
          {
            heading: 'Watch Your WHERE Clause on LEFT JOIN',
            body: [
              'Filtering a right-table column in the `WHERE` clause (e.g. `WHERE o.status = \'delivered\'`) accidentally converts your `LEFT JOIN` into an `INNER JOIN` because `NULL` rows fail the condition. Move that filter into the `ON` clause instead.',
            ],
            callout: {
              type: 'watch-out',
              title: 'ON vs. WHERE Changes LEFT JOIN Results',
              text: 'To keep restaurants with zero delivered orders, write `LEFT JOIN orders o ON r.restaurant_id = o.restaurant_id AND o.status = \'delivered\'`.',
            },
          },
        ],
        exercise: {
          prompt: 'How do you emulate a `FULL OUTER JOIN` in MySQL 8.x?',
          options: [
            'Use `OUTER JOIN` without specifying LEFT or RIGHT.',
            'Combine a `LEFT JOIN` and a `RIGHT JOIN` using `UNION` (or `UNION ALL` with `WHERE left_key IS NULL`).',
            'Use `CROSS JOIN` with `DISTINCT`.',
            'MySQL automatically converts `LEFT JOIN` into `FULL OUTER JOIN` when NULLs exist.',
          ],
          answer: 'Combine a `LEFT JOIN` and a `RIGHT JOIN` using `UNION` (or `UNION ALL` with `WHERE left_key IS NULL`).',
          explanation:
            'Because MySQL lacks native FULL OUTER JOIN syntax, engineers union a LEFT JOIN with a RIGHT JOIN to preserve unmatched rows from both sides.',
        },
        toolbox: ['LEFT Anti-Join', 'FULL OUTER JOIN Emulation', 'UNION ALL', 'ON vs WHERE Trap'],
      },
      {
        id: 'mysql-groupby-rollup',
        title: 'GROUP BY, ONLY_FULL_GROUP_BY, HAVING & WITH ROLLUP',
        subtitle: 'Clean revenue summaries with automatic grand totals',
        readTimeMinutes: 6,
        storyHook:
          'When upgrading from MySQL 5.6 to 8.0, ByteBite’s legacy analytics query suddenly threw Error 1055: *incompatible with sql_mode=only_full_group_by*. That strict mode actually saved the team from silent random-row bugs.',
        sections: [
          {
            heading: 'Why ONLY_FULL_GROUP_BY Exists',
            body: [
              'Without `ONLY_FULL_GROUP_BY`, MySQL used to pick an **arbitrary** ungrouped column value from each group—producing unpredictable totals. MySQL 8.0 enables this strict SQL mode by default, requiring every non-aggregated `SELECT` column to appear in `GROUP BY` (or be functionally dependent on a primary key in `GROUP BY`).',
            ],
            callout: {
              type: 'watch-out',
              title: 'Do NOT Disable ONLY_FULL_GROUP_BY',
              text: 'If a query breaks with Error 1055, fix the query by adding the column to `GROUP BY` or wrapping it in `ANY_VALUE()` / an aggregate—never turn off strict mode globally.',
            },
          },
          {
            heading: 'WHERE vs. HAVING',
            body: [
              '`WHERE` filters individual raw rows **before** grouping (great for narrowing by date range or status). `HAVING` filters grouped summary rows **after** aggregation (e.g., keeping only restaurants with more than 100 orders or over $5,000 in revenue).',
            ],
            codeBlocks: [
              {
                title: 'High-volume restaurants filtered with WHERE and HAVING',
                language: 'sql',
                code: `SELECT restaurant_id,
       COUNT(*) AS order_count,
       SUM(total_amount) AS revenue
FROM orders
WHERE status = 'delivered'
GROUP BY restaurant_id
HAVING revenue >= 5000
ORDER BY revenue DESC;`,
                explanation: 'MySQL allows referencing SELECT aliases like `revenue` directly inside HAVING (a handy MySQL extension).',
                runnable: true,
                expectedOutput: `+---------------+-------------+----------+
| restaurant_id | order_count | revenue  |
+---------------+-------------+----------+
|            19 |         312 | 10845.50 |
|            07 |         210 |  6420.00 |
+---------------+-------------+----------+`,
              },
            ],
          },
          {
            heading: 'Automatic Subtotals with WITH ROLLUP',
            body: [
              'Add `WITH ROLLUP` after `GROUP BY` to append subtotal and grand-total rows automatically—using `NULL` as the marker for rolled-up levels. Wrap those columns in `COALESCE()` or `GROUPING()` to label totals nicely.',
            ],
            codeBlocks: [
              {
                title: 'Revenue by city and status with grand total',
                language: 'sql',
                code: `SELECT IF(GROUPING(r.city), 'ALL CITIES', r.city) AS city,
       IF(GROUPING(o.status), 'Subtotal', o.status) AS status,
       SUM(o.total_amount) AS revenue
FROM orders o
JOIN restaurants r ON r.restaurant_id = o.restaurant_id
GROUP BY r.city, o.status WITH ROLLUP;`,
                explanation: 'GROUPING() distinguishes real NULL data from Rollup super-aggregate rows.',
                runnable: true,
                expectedOutput: `+------------+-----------+----------+
| city       | status    | revenue  |
+------------+-----------+----------+
| Austin     | delivered |  8400.00 |
| Austin     | Subtotal  |  8400.00 |
| Chicago    | delivered | 11200.00 |
| Chicago    | Subtotal  | 11200.00 |
| ALL CITIES | Subtotal  | 19600.00 |
+------------+-----------+----------+`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'In `GROUP BY city, status WITH ROLLUP`, which function cleanly distinguishes a real `NULL` value from a Rollup subtotal row?',
          options: ['ISROLLUP()', 'GROUPING()', 'IFNULL()', 'ROLLUP_ID()'],
          answer: 'GROUPING()',
          explanation:
            'GROUPING(col) returns 1 when the NULL in that row represents a Rollup super-aggregate total and 0 for regular data rows (including genuine NULLs).',
        },
        toolbox: ['ONLY_FULL_GROUP_BY', 'HAVING vs WHERE', 'WITH ROLLUP', 'GROUPING()'],
      },
      {
        id: 'mysql-subqueries-ctes',
        title: 'EXISTS vs. NOT IN & MySQL 8 CTEs',
        subtitle: 'Avoiding the NULL black hole and writing recursive SQL trees',
        readTimeMinutes: 7,
        storyHook:
          'A single `NULL` customer ID in a cancelled order caused a `NOT IN` query to return **zero rows**—silently hiding 14,000 active customers. Let’s fix that forever and unlock MySQL 8’s `WITH` CTEs.',
        sections: [
          {
            heading: 'EXISTS vs. NOT IN (The NULL Trap)',
            body: [
              'If the subquery inside `NOT IN (SELECT ...)` returns even **one `NULL`**, SQL three-valued logic evaluates `x NOT IN (1, 2, NULL)` to `UNKNOWN` for every row—returning an empty result set! Always prefer `NOT EXISTS`, which safely ignores NULLs and short-circuits on the first matching row.',
            ],
            codeBlocks: [
              {
                title: 'Safe NOT EXISTS instead of fragile NOT IN',
                language: 'sql',
                code: `-- SAFE even if orders.customer_id contains NULLs
SELECT c.customer_id, c.full_name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1
  FROM orders o
  WHERE o.customer_id = c.customer_id
);`,
                explanation: 'Returns customers with zero matching rows in orders without any NULL surprise.',
                runnable: true,
                expectedOutput: `+-------------+------------+
| customer_id | full_name  |
+-------------+------------+
|         415 | Priya Nair |
+-------------+------------+`,
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'One NULL Breaks Every NOT IN Query',
              text: 'In SQL, `5 != NULL` evaluates to `UNKNOWN`, not `TRUE`. Switch anti-membership checks to `NOT EXISTS` or a `LEFT JOIN ... WHERE key IS NULL`.',
            },
          },
          {
            heading: 'Readable Queries with MySQL 8 CTEs',
            body: [
              'Introduced in MySQL 8.0, Common Table Expressions (`WITH name AS (...)`) replace deeply nested derived subqueries with top-down, self-documenting building blocks.',
            ],
            codeBlocks: [
              {
                title: 'Find top-spending customers with a CTE',
                language: 'sql',
                code: `WITH customer_totals AS (
  SELECT customer_id,
         COUNT(*) AS orders_count,
         SUM(total_amount) AS lifetime_spend
  FROM orders
  WHERE status = 'delivered'
  GROUP BY customer_id
)
SELECT c.full_name, ct.orders_count, ct.lifetime_spend
FROM customer_totals ct
JOIN customers c ON c.customer_id = ct.customer_id
WHERE ct.lifetime_spend > 500
ORDER BY ct.lifetime_spend DESC;`,
                explanation: 'Reads sequentially like a data pipeline instead of inside-out nested SELECTs.',
                runnable: true,
                expectedOutput: `+--------------+--------------+----------------+
| full_name    | orders_count | lifetime_spend |
+--------------+--------------+----------------+
| Maya Lin     |           22 |         784.20 |
| Jordan Brooks|           16 |         540.00 |
+--------------+--------------+----------------+`,
              },
            ],
          },
          {
            heading: 'Generating Series & Trees with WITH RECURSIVE',
            body: [
              '`WITH RECURSIVE` lets MySQL walk parent-child hierarchies (like nested food categories) or generate a date spine on the fly so charts never skip days with zero orders.',
            ],
            codeBlocks: [
              {
                title: 'Generate a 5-day calendar spine using WITH RECURSIVE',
                language: 'sql',
                code: `WITH RECURSIVE days AS (
  SELECT DATE('2026-04-01') AS dt
  UNION ALL
  SELECT dt + INTERVAL 1 DAY
  FROM days
  WHERE dt < '2026-04-05'
)
SELECT dt FROM days;`,
                explanation: 'Starts with an anchor row, then recurses until the WHERE termination condition stops it (default cap: @@cte_max_recursion_depth = 1000).',
                runnable: true,
                expectedOutput: `+------------+
| dt         |
+------------+
| 2026-04-01 |
| 2026-04-02 |
| 2026-04-03 |
| 2026-04-04 |
| 2026-04-05 |
+------------+`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What happens when a subquery inside `NOT IN (SELECT ...)` returns at least one `NULL` value?',
          options: [
            'MySQL ignores the NULL and returns all other non-matching rows.',
            'The entire query returns zero rows because comparisons with NULL evaluate to UNKNOWN.',
            'MySQL converts NULL to 0 automatically.',
            'MySQL promotes NOT IN into a LEFT JOIN.',
          ],
          answer: 'The entire query returns zero rows because comparisons with NULL evaluate to UNKNOWN.',
          explanation:
            'Because `x != NULL` yields UNKNOWN, `NOT IN` fails to prove non-membership for every row. Use `NOT EXISTS` instead.',
        },
        toolbox: ['NOT EXISTS', 'NOT IN NULL Trap', 'WITH CTE (MySQL 8)', 'WITH RECURSIVE'],
      },
    ],
  },
  {
    id: 'mysql-ch6-functions-json',
    track: 'mysql',
    numberLabel: 'Lesson 6',
    title: 'Built-in Functions & JSON',
    tagline: 'Transform conditionals, strings, dates, and flexible JSON menus inside MySQL.',
    summary:
      'Use IF, IFNULL, NULLIF, COALESCE, and CASE WHEN; format strings and dates with GROUP_CONCAT and DATE_FORMAT; and query/index JSON documents cleanly.',
    topics: [
      {
        id: 'mysql-conditional-funcs',
        title: 'Conditional Functions: IF, IFNULL, NULLIF, COALESCE & CASE',
        subtitle: 'Handling nulls, defaults, and divide-by-zero safely in SQL',
        readTimeMinutes: 5,
        storyHook:
          'When a restaurant sold zero items during a soft launch, ByteBite’s average-order-value dashboard crashed with a divide-by-zero `NULL` or blank card. MySQL’s conditional helpers keep reports clean without messy application patches.',
        sections: [
          {
            heading: 'IFNULL vs. COALESCE vs. NULLIF',
            body: [
              '`IFNULL(expr, fallback)` is MySQL’s two-argument shorthand that returns `fallback` if `expr` is `NULL`. `COALESCE(a, b, c, ...)` is ANSI standard and returns the **first non-NULL** argument across any number of expressions.',
              '`NULLIF(a, b)` returns `NULL` if `a = b`, otherwise `a`—the cleanest weapon against divide-by-zero errors.',
            ],
            codeBlocks: [
              {
                title: 'Prevent divide-by-zero and handle fallback contact info',
                language: 'sql',
                code: `SELECT restaurant_id,
       COALESCE(phone, support_email, 'No contact') AS primary_contact,
       ROUND(total_revenue / NULLIF(order_count, 0), 2) AS avg_order_value
FROM restaurant_stats;`,
                explanation: 'If order_count is 0, NULLIF turns it into NULL so division returns NULL cleanly instead of an error.',
                runnable: true,
                expectedOutput: `+---------------+------------------+-----------------+
| restaurant_id | primary_contact  | avg_order_value |
+---------------+------------------+-----------------+
|            19 | +1-555-0192      |           34.76 |
|            24 | hi@newsushi.app  |            NULL |
+---------------+------------------+-----------------+`,
              },
            ],
          },
          {
            heading: 'IF() vs. CASE WHEN',
            body: [
              'MySQL’s `IF(cond, true_val, false_val)` is terse and great for binary labels. For three or more branches—like customer loyalty tiers—use ANSI-standard `CASE WHEN ... THEN ... ELSE ... END`.',
            ],
            codeBlocks: [
              {
                title: 'Classify ByteBite orders using IF() and CASE WHEN',
                language: 'sql',
                code: `SELECT order_id,
       total_amount,
       IF(total_amount >= 30, 'Free Delivery', '$4.99 Fee') AS delivery_tier,
       CASE
         WHEN total_amount >= 100 THEN 'Catering'
         WHEN total_amount >= 40  THEN 'Group Order'
         ELSE 'Solo Meal'
       END AS order_size
FROM orders
LIMIT 3;`,
                explanation: 'CASE evaluates conditions top-to-bottom and stops at the first matching branch.',
                runnable: true,
                expectedOutput: `+----------+--------------+---------------+-------------+
| order_id | total_amount | delivery_tier | order_size  |
+----------+--------------+---------------+-------------+
|     1041 |        18.50 | $4.99 Fee     | Solo Meal   |
|     1042 |        48.00 | Free Delivery | Group Order |
|     1043 |       142.75 | Free Delivery | Catering    |
+----------+--------------+---------------+-------------+`,
              },
            ],
          },
          {
            heading: 'Short-Circuiting & Type Safety',
            body: [
              'Remember that `IF()` returns `VARCHAR` or numeric types based on its two branches. Avoid mixing incompatible types like dates and strings inside one `IF()` expression when exporting to typed BI tools.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Prefer COALESCE for Portable SQL',
              text: 'While `IFNULL()` is convenient in MySQL, `COALESCE()` works identically across MySQL, PostgreSQL, SQL Server, BigQuery, and Snowflake.',
            },
          },
        ],
        exercise: {
          prompt: 'Which expression safely prevents a divide-by-zero error when dividing `revenue` by `order_count`?',
          options: [
            'revenue / IFNULL(order_count, 0)',
            'revenue / NULLIF(order_count, 0)',
            'COALESCE(revenue / order_count, 0)',
            'IF(revenue, 0, order_count)',
          ],
          answer: 'revenue / NULLIF(order_count, 0)',
          explanation:
            '`NULLIF(order_count, 0)` converts a zero denominator into NULL, causing the division to evaluate cleanly to NULL.',
        },
        toolbox: ['IF()', 'IFNULL()', 'NULLIF()', 'COALESCE()', 'CASE WHEN'],
      },
      {
        id: 'mysql-string-date-funcs',
        title: 'String & Date Functions: GROUP_CONCAT, DATE_FORMAT & More',
        subtitle: 'Building readable receipts and delivery SLAs right in SQL',
        readTimeMinutes: 6,
        storyHook:
          'Kitchen display screens needed one compact line per order: `"2x Ramen, 1x Gyoza"`. Instead of stitching arrays in backend code, MySQL’s `CONCAT_WS()` and `GROUP_CONCAT()` produced it in a single query.',
        sections: [
          {
            heading: 'CONCAT_WS() & GROUP_CONCAT()',
            body: [
              '`CONCAT()` returns `NULL` if **any** argument is `NULL`—dangerous for optional apartment numbers. `CONCAT_WS(sep, ...)` (**With Separator**) automatically skips `NULL` values.',
              '`GROUP_CONCAT()` aggregates multiple rows into one delimited string per group, complete with optional `ORDER BY` and `SEPARATOR` clauses.',
            ],
            codeBlocks: [
              {
                title: 'Format a kitchen ticket summary per order',
                language: 'sql',
                code: `SELECT o.order_id,
       CONCAT_WS(', ', c.full_name, c.apt_number, c.city) AS delivery_label,
       GROUP_CONCAT(
         CONCAT(oi.quantity, 'x ', m.item_name)
         ORDER BY m.item_name SEPARATOR ' | '
       ) AS ticket_items
FROM orders o
JOIN customers c ON c.customer_id = o.customer_id
JOIN order_items oi ON oi.order_id = o.order_id
JOIN menu_items m ON m.item_id = oi.item_id
GROUP BY o.order_id, c.full_name, c.apt_number, c.city;`,
                explanation: 'CONCAT_WS drops NULL apt_number gracefully; GROUP_CONCAT packs all items onto one kitchen line.',
                runnable: true,
                expectedOutput: `+----------+-----------------------+----------------------------------------+
| order_id | delivery_label        | ticket_items                           |
+----------+-----------------------+----------------------------------------+
|     1042 | Maya Lin, Austin      | 1x Crispy Pork Gyoza | 2x Miso Ramen   |
+----------+-----------------------+----------------------------------------+`,
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'group_concat_max_len Truncates at 1,024 Bytes!',
              text: 'By default, MySQL silently truncates `GROUP_CONCAT()` output beyond 1,024 bytes. Raise it per session with `SET SESSION group_concat_max_len = 100000;` when summarizing large orders.',
            },
          },
          {
            heading: 'DATE_FORMAT, DATEDIFF & DATE_ADD',
            body: [
              '`DATE_FORMAT(dt, fmt)` turns raw timestamps into readable strings (`%Y-%m-%d`, `%b %d`). `DATEDIFF(end, start)` returns the integer day difference (**end minus start**). `DATE_ADD()` computes SLAs or expiry windows cleanly.',
            ],
            codeBlocks: [
              {
                title: 'Format order dates and compute days since placement',
                language: 'sql',
                code: `SELECT order_id,
       DATE_FORMAT(placed_at, '%b %d, %Y %h:%i %p') AS formatted_date,
       DATEDIFF(CURDATE(), DATE(placed_at)) AS days_ago,
       DATE_ADD(placed_at, INTERVAL 45 MINUTE) AS sla_deadline
FROM orders
WHERE placed_at >= DATE_SUB(CURDATE(), INTERVAL 7 DAY);`,
                explanation: 'Keep the indexed `placed_at` column bare on the left side of WHERE so MySQL can use a range index scan.',
                runnable: true,
                expectedOutput: `+----------+----------------------+----------+---------------------+
| order_id | formatted_date       | days_ago | sla_deadline        |
+----------+----------------------+----------+---------------------+
|     1042 | Apr 12, 2026 06:15 PM|        1 | 2026-04-12 19:00:00 |
+----------+----------------------+----------+---------------------+`,
              },
            ],
          },
          {
            heading: 'Keep WHERE Dates SARGable',
            body: [
              'Never write `WHERE DATE_FORMAT(placed_at, \'%Y-%m\') = \'2026-04\'`—wrapping a column in a function prevents InnoDB from using its index. Always use a half-open range: `placed_at >= \'2026-04-01\' AND placed_at < \'2026-05-01\'`.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Bare Column on the Left',
              text: 'If you transform the indexed column in `WHERE`, MySQL has to compute that function on every row in the table. Transform the constant on the right instead.',
            },
          },
        ],
        exercise: {
          prompt: 'What is the default maximum byte length of `GROUP_CONCAT()` output before MySQL silently truncates it?',
          options: ['255 bytes', '1,024 bytes', '65,535 bytes', 'Unlimited'],
          answer: '1,024 bytes',
          explanation:
            'The `group_concat_max_len` system variable defaults to 1,024 bytes. Increase it at the session or global level if you concatenate long lists.',
        },
        toolbox: ['CONCAT_WS()', 'GROUP_CONCAT()', 'DATE_FORMAT()', 'DATEDIFF()', 'DATE_ADD()'],
      },
      {
        id: 'mysql-json-ops',
        title: 'MySQL JSON Data Type & Generated Column Indexing',
        subtitle: 'Querying flexible ByteBite dish customizations at index speed',
        readTimeMinutes: 7,
        storyHook:
          'A pizza has crust and toppings. A ramen bowl has broth richness and noodle firmness. Instead of adding 40 sparse nullable columns to `order_items`, ByteBite stores customizations in a validated MySQL `JSON` column—and indexes the hot keys!',
        sections: [
          {
            heading: '-> vs. ->> and JSON_EXTRACT',
            body: [
              'MySQL validates `JSON` columns on write and stores them in an optimized binary format. Use `JSON_EXTRACT(col, \'$.key\')` or the shorthand **`->`** operator to extract a **quoted JSON value**, and **`->>`** (`JSON_UNQUOTE(JSON_EXTRACT(...))`) to extract a clean **unquoted string**.',
            ],
            codeBlocks: [
              {
                title: 'Extract customizations with ->, ->> and JSON_CONTAINS',
                language: 'sql',
                code: `SELECT item_id,
       customizations->'$.spice' AS quoted_spice,
       customizations->>'$.spice' AS clean_spice
FROM order_items
WHERE JSON_CONTAINS(customizations->'$.extras', '"egg"');`,
                explanation: '`->` keeps JSON quotes ("hot"); `->>` unquotes it (hot). `JSON_CONTAINS` checks array or object membership.',
                runnable: true,
                expectedOutput: `+---------+--------------+-------------+
| item_id | quoted_spice | clean_spice |
+---------+--------------+-------------+
|     101 | "hot"        | hot         |
|     104 | "medium"     | medium      |
+---------+--------------+-------------+`,
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Think of -> vs. ->>',
              text: 'One arrow (`->`) stays inside the JSON world with quotes. Two arrows (`->>`) unwrap the quotes and hand you a plain SQL string.',
            },
          },
          {
            heading: 'Why You Cannot Index a Raw JSON Column Directly',
            body: [
              'Standard InnoDB B+Tree indexes cannot index an entire `JSON` document directly. If you filter on `WHERE customizations->>\'$.spice\' = \'hot\'`, MySQL performs a full table scan—unless you extract that field into a **generated column** and index it.',
            ],
            codeBlocks: [
              {
                title: 'Add a virtual generated column and index it',
                language: 'sql',
                code: `ALTER TABLE order_items
  ADD COLUMN spice_level VARCHAR(20)
    GENERATED ALWAYS AS (customizations->>'$.spice') VIRTUAL,
  ADD INDEX idx_spice_level (spice_level);

SELECT order_id, item_id, spice_level
FROM order_items
WHERE spice_level = 'hot';`,
                explanation: 'VIRTUAL generated columns consume zero extra table row storage; InnoDB builds the secondary index right on the extracted expression.',
                expectedOutput: `+----------+---------+-------------+
| order_id | item_id | spice_level |
+----------+---------+-------------+
|     1042 |     101 | hot         |
+----------+---------+-------------+`,
              },
            ],
          },
          {
            heading: 'Multi-Valued Indexes for JSON Arrays (MySQL 8.0.17+)',
            body: [
              'When querying arrays like `extras: ["egg", "nori"]`, MySQL 8.0.17+ also supports **multi-valued functional indexes** via `CAST(customizations->\'$.extras\' AS CHAR(30) ARRAY)` so `JSON_CONTAINS()` and `MEMBER OF()` hit an index instead of scanning every row.',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Hybrid Relational + JSON Design',
              text: 'Keep core transactional fields (`order_id`, `price`, `status`, `placed_at`) as typed relational columns, and reserve `JSON` for genuinely variable metadata like dish customizations or delivery instructions.',
            },
          },
        ],
        exercise: {
          prompt: 'What is the difference between `->` and `->>` in MySQL JSON queries?',
          options: [
            '`->` updates JSON while `->>` reads JSON.',
            '`->` returns a quoted JSON value, whereas `->>` unquotes it into a plain string.',
            '`->` works only on arrays, whereas `->>` works only on objects.',
            'There is no difference; both are identical aliases.',
          ],
          answer: '`->` returns a quoted JSON value, whereas `->>` unquotes it into a plain string.',
          explanation:
            '`->` is shorthand for `JSON_EXTRACT()`. `->>` is shorthand for `JSON_UNQUOTE(JSON_EXTRACT())`, stripping surrounding JSON quotes.',
        },
        toolbox: ['-> vs ->>', 'JSON_EXTRACT()', 'JSON_CONTAINS()', 'VIRTUAL Generated Column Index'],
      },
    ],
  },
];
