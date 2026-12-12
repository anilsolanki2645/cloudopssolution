import type { Chapter } from '../../types/curriculum';

export const oraclePart1Chapters: Chapter[] = [
  {
    id: 'oracle-ch1-intro',
    track: 'oracle',
    numberLabel: 'Lesson 1',
    title: 'Intro to Oracle & Architecture',
    tagline: 'Meet Oracle Database 19c/23ai—the enterprise engine behind high-stakes OLTP workloads.',
    summary:
      'Compare Oracle with PostgreSQL and MySQL, understand CDB/PDB Multitenant containers on port 1521, master SQL*Plus and SQLcl, and map SGA, PGA, and background processes.',
    topics: [
      {
        id: 'oracle-vs-pg-mysql',
        title: 'Oracle vs. PostgreSQL & MySQL (and Multitenant CDB/PDB)',
        subtitle: 'Port 1521, schemas as users, and the CDB/PDB container model',
        readTimeMinutes: 7,
        visualId: 'oracle-vs-all',
        storyHook:
          'When ByteBite expanded into enterprise corporate catering, major banks insisted on hosting the order ledger on Oracle Database 19c/23ai. Within ten minutes of connecting on port 1521, the team realized Oracle thinks about databases, users, and containers very differently than PostgreSQL or MySQL.',
        sections: [
          {
            heading: 'Database vs. Instance & the Schema=User Model',
            body: [
              'In PostgreSQL and MySQL, a "database" is a logical namespace you create with CREATE DATABASE inside one server process. In Oracle, the physical files on disk (datafiles, redo logs, control files) are the database, while the running memory structures and background processes are the instance.',
              'Inside Oracle, every schema is owned by and shares the exact name of a database user. When you create user BYTEBITE_APP, you automatically create the BYTEBITE_APP schema that holds customers, restaurants, menu_items, orders, and order_items.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'The Apartment Building Analogy',
              text: 'Think of the CDB (Container Database) as the apartment building sharing one foundation, lobby, and utilities (memory and redo logs). Each PDB (Pluggable Database) is an isolated apartment like BYTEBITE_PDB that can be plugged in, cloned, or moved without disturbing neighbors.',
            },
            tablePreview: {
              title: 'Oracle 19c/23ai vs. PostgreSQL vs. MySQL',
              columns: ['Dimension', 'Oracle 19c / 23ai', 'PostgreSQL 16', 'MySQL 8.x (InnoDB)'],
              rows: [
                ['Default Port', '1521 (TNS Listener)', '5432', '3306'],
                ['Multi-tenancy', 'CDB root + Pluggable DBs (PDB)', 'Separate DBs in cluster', 'Schemas = Databases'],
                ['Empty String ""', 'Treated as NULL (famous trap)', 'Distinct from NULL', 'Distinct from NULL'],
                ['DDL Transactions', 'Implicit COMMIT before & after', 'Fully transactional DDL', 'Implicit COMMIT'],
                ['Procedural Language', 'PL/SQL + Packages', 'PL/pgSQL', 'MySQL Stored Routines'],
              ],
              caption: 'Core architectural and behavioral differences across the three major RDBMS engines.',
            },
          },
          {
            heading: 'Multitenant Architecture: CDB$ROOT and PDBs',
            body: [
              'Starting with Oracle 12c and mandatory from 21c/23ai onward, Oracle runs as a Multitenant Container Database (CDB). You connect to CDB$ROOT only for cluster-wide administration, and switch into a Pluggable Database (such as FREEPDB1 or BYTEBITE_PDB) for application tables and queries.',
              'Because the Oracle Net Listener routes clients on TCP port 1521 by service name rather than port number, you can host dozens of isolated ByteBite environments—dev, staging, corporate-catering—inside a single CDB instance while saving massive amounts of RAM and patching overhead.',
            ],
            codeBlocks: [
              {
                title: 'Inspect active container and pluggable databases',
                language: 'sql',
                code: `SHOW CON_NAME;

SELECT con_id, name, open_mode
FROM v$pdbs
ORDER BY con_id;

ALTER SESSION SET CONTAINER = BYTEBITE_PDB;`,
                explanation: 'Verifies which container your session is inside, lists available PDBs, and switches into the ByteBite application container.',
                runnable: true,
                expectedOutput: `CON_NAME
------------------------------
CDB$ROOT

    CON_ID NAME            OPEN_MODE
---------- --------------- ----------
         2 PDB$SEED        READ ONLY
         3 BYTEBITE_PDB    READ WRITE

Session altered.`,
              },
            ],
          },
          {
            heading: 'Connecting via Easy Connect on Port 1521',
            body: [
              'Traditional Oracle deployments rely on a tnsnames.ora lookup file mapping aliases to host, port, and service name. Modern cloud and container teams prefer Easy Connect syntax—host:port/service_name—which works identically in SQL*Plus, SQLcl, JDBC, and Python python-oracledb.',
              'Always connect using the service name (with a forward slash /) rather than the legacy SID (with a colon :), because PDBs are only exposed as listener services.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Run App DDL in CDB$ROOT',
              text: 'If you forget ALTER SESSION SET CONTAINER or omit the PDB service name in your connection string, you might try to create ByteBite tables inside CDB$ROOT—where only common users starting with C## are allowed.',
            },
          },
        ],
        exercise: {
          prompt: 'In Oracle Multitenant architecture, what is the role of a PDB (Pluggable Database)?',
          options: [
            'A backup copy of the redo log files stored on tape.',
            'An isolated, portable tenant database that shares the CDB memory and background processes.',
            'A replacement for the TNS Listener on port 1521.',
            'A temporary sort table created inside each user PGA.',
          ],
          answer: 'An isolated, portable tenant database that shares the CDB memory and background processes.',
          explanation:
            'PDBs share the CDB instance structures (SGA and background processes) while keeping application schemas, users, and datafiles completely isolated and easy to clone or unplug.',
        },
        toolbox: ['Port 1521', 'CDB$ROOT / PDB', 'SHOW CON_NAME', 'v$pdbs', 'Service Name'],
      },
      {
        id: 'oracle-sqlplus-tools',
        title: 'SQL*Plus, SQLcl & SQL Developer',
        subtitle: 'Mastering CLI formatting, DESC, and the slash (/) buffer runner',
        readTimeMinutes: 6,
        storyHook:
          'A production catering alert fired on ByteBite’s Oracle server at 2 a.m. SSHing into the bastion host gave the on-call engineer only SQL*Plus—where raw table output wrapped horribly across 80 characters until a few classic SET commands made it crystal clear.',
        sections: [
          {
            heading: 'Choosing Between SQL*Plus, SQLcl, and SQL Developer',
            body: [
              'SQL*Plus is Oracle’s lightweight, zero-dependency CLI shipped with every database and Instant Client. It is the gold standard for automated deployment scripts and emergency DBA sessions where nothing else is installed.',
              'SQLcl (Oracle SQL Developer Command Line) is its modern Java-based successor adding tab completion, command history, CSV/JSON output formatting, and Liquibase migrations. SQL Developer (and the VS Code SQL Developer extension) provides a visual IDE with ER diagrams, PL/SQL debugging, and explain plan trees.',
            ],
            codeBlocks: [
              {
                title: 'Connect with Easy Connect and format SQL*Plus output',
                language: 'bash',
                code: `sqlplus bytebite_app@db.bytebite.internal:1521/BYTEBITE_PDB

# Modern alternative with tab-completion & JSON output:
sql bytebite_app@db.bytebite.internal:1521/BYTEBITE_PDB`,
                explanation: 'Connects directly to the BYTEBITE_PDB service on port 1521 without needing a local tnsnames.ora entry. Oracle prompts for the password securely.',
              },
            ],
          },
          {
            heading: 'Essential SQL*Plus Formatting & Buffer Commands',
            body: [
              'Out of the box, SQL*Plus assumes an ancient 80-character terminal width and repeats column headers every 14 rows. Setting LINESIZE, PAGESIZE, and explicit COLUMN widths turns unreadable wrapped text into crisp tabular reports.',
              'Remember that SQL*Plus commands (like DESC, SET, and SHOW) do NOT require a trailing semicolon, whereas SQL statements end with ; and PL/SQL blocks require a lone forward slash (/) on a new line to execute from the SQL buffer.',
            ],
            codeBlocks: [
              {
                title: 'Format output, describe a table, and re-run with /',
                language: 'sql',
                code: `SET LINESIZE 140
SET PAGESIZE 50
COLUMN customer_name FORMAT A24
COLUMN email FORMAT A28

DESC orders

SELECT order_id, customer_id, status, total_amount
FROM orders
FETCH FIRST 3 ROWS ONLY;

-- Re-executes the last statement stored in the SQL buffer:
/`,
                explanation: 'Adjusts terminal width and column formatting, inspects the orders table definition with DESC, runs a query, and re-executes it from the buffer using /.',
                runnable: true,
                expectedOutput: `Name                                      Null?    Type
----------------------------------------- -------- ----------------------------
ORDER_ID                                  NOT NULL NUMBER(12)
CUSTOMER_ID                               NOT NULL NUMBER(10)
RESTAURANT_ID                             NOT NULL NUMBER(10)
STATUS                                    NOT NULL VARCHAR2(20)
TOTAL_AMOUNT                              NOT NULL NUMBER(10,2)
CREATED_AT                                         DATE

  ORDER_ID CUSTOMER_ID STATUS               TOTAL_AMOUNT
---------- ----------- -------------------- ------------
      1001         101 DELIVERED                   42.50
      1002         102 PREPARING                   28.00
      1003         103 DELIVERED                   64.90`,
              },
            ],
          },
          {
            heading: 'Running Scripts & Capturing Logs with SPOOL',
            body: [
              'During release deployments, engineers run SQL scripts using @release_v4.sql (or @@child.sql for paths relative to the caller script). Wrapping deployments with SPOOL deploy.log ... SPOOL OFF records every statement, row count, and ORA- error for auditing.',
              'In SQLcl, you can also run SET SQLFORMAT ansiconsole or SET SQLFORMAT json-formatted to inspect wide ByteBite JSON payloads without manually sizing every column.',
            ],
            callout: {
              type: 'watch-out',
              title: 'The Missing Slash (/) Hang',
              text: 'If you paste a PL/SQL block (BEGIN ... END;) and press Enter without a trailing / on its own line, Oracle just keeps numbering lines (2, 3, 4...) waiting for more code. Type / on a fresh line to run it.',
            },
          },
        ],
        exercise: {
          prompt: 'Which command in SQL*Plus executes a PL/SQL block or re-runs the most recent SQL statement in the buffer?',
          options: ['RUNBUFFER', 'A forward slash (/) on its own line', 'EXEC;', 'FLUSH'],
          answer: 'A forward slash (/) on its own line',
          explanation:
            'In SQL*Plus and SQLcl, a single forward slash (/) on its own line sends the contents of the SQL buffer to the Oracle server for execution.',
        },
        toolbox: ['SQL*Plus', 'SQLcl', 'DESC', 'SET LINESIZE', 'Slash (/) Buffer', 'SPOOL'],
      },
      {
        id: 'oracle-sga-pga-processes',
        title: 'SGA, PGA & Core Background Processes',
        subtitle: 'Inside Oracle memory areas and DBWn, LGWR, CKPT, SMON, PMON, ARCn',
        readTimeMinutes: 8,
        visualId: 'oracle-arch',
        storyHook:
          'When ByteBite ran a Friday-night promo, disk I/O stayed surprisingly flat while thousands of orders committed per second. That magic comes from Oracle splitting work between shared SGA memory, private PGA memory, and specialized background daemons.',
        sections: [
          {
            heading: 'SGA (Shared Global Area) vs. PGA (Program Global Area)',
            body: [
              'The SGA is a single shared memory pool allocated at instance startup and accessed by every server process. Its big three components are the Database Buffer Cache (hot data blocks from orders and menu_items), the Shared Pool (parsed SQL cursors and data dictionary cache), and the Redo Log Buffer (tiny circular buffer of every change record before disk flush).',
              'The PGA is private memory dedicated to one server process or user session. It holds bind variables, cursor state, and the SQL Work Area used for sorting (ORDER BY), hash joins, and bitmap merges. If a sort exceeds PGA memory, Oracle spills temporary runs to the TEMP tablespace on disk.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Restaurant Kitchen Memory',
              text: 'The SGA is the shared walk-in fridge and prep counter every chef uses. Each chef’s PGA is their personal cutting board—great for sorting their own order ticket without bumping elbows.',
            },
          },
          {
            heading: 'The Six Essential Background Processes',
            body: [
              'Oracle delegates durability, recovery, and cleanup to focused background processes so foreground user sessions stay fast. During a COMMIT, your session only waits for LGWR to flush redo entries—never for DBWn to write bulky data blocks.',
              'Understanding these six processes helps you decode Oracle wait events immediately: high "log file sync" points at LGWR disk latency, while "free buffer waits" indicates DBWn cannot flush dirty blocks fast enough.',
            ],
            tablePreview: {
              title: 'Oracle Background Processes Cheat Sheet',
              columns: ['Process', 'Full Name', 'Primary Responsibility'],
              rows: [
                ['DBWn', 'Database Writer', 'Writes dirty modified blocks from Buffer Cache to datafiles asynchronously.'],
                ['LGWR', 'Log Writer', 'Flushes Redo Log Buffer to online redo logs sequentially on COMMIT.'],
                ['CKPT', 'Checkpoint', 'Updates datafile headers and control file with the latest SCN checkpoint.'],
                ['SMON', 'System Monitor', 'Performs instance crash recovery on startup and cleans up temp segments.'],
                ['PMON', 'Process Monitor', 'Cleans up crashed user processes, releases locks, and registers with listener.'],
                ['ARCn', 'Archiver', 'Copies filled online redo logs to archive destination in ARCHIVELOG mode.'],
              ],
              caption: 'Core background processes running inside every production Oracle instance.',
            },
          },
          {
            heading: 'Querying SGA & PGA Allocation Live',
            body: [
              'You can inspect live memory sizing and active background processes directly from dynamic performance views (v$ views). In production OLTP systems, DBAs tune SGA_TARGET and PGA_AGGREGATE_TARGET so hot ByteBite indexes remain cached in RAM and hash joins rarely spill to disk.',
              'Oracle’s read consistency also relies on Undo segments stored inside datafiles and cached in the Buffer Cache—allowing SELECT queries to read a snapshot as of their start SCN without ever blocking writers.',
            ],
            codeBlocks: [
              {
                title: 'Inspect SGA, PGA targets, and active background processes',
                language: 'sql',
                code: `SELECT name, ROUND(value / 1024 / 1024) AS size_mb
FROM v$parameter
WHERE name IN ('sga_target', 'pga_aggregate_target', 'db_cache_size');

SELECT pname, program
FROM v$process
WHERE background = 1
ORDER BY pname;`,
                explanation: 'Shows configured memory targets in megabytes and confirms core background processes such as DBW0, LGWR, CKPT, SMON, PMON, and ARC0 are running.',
                runnable: true,
                expectedOutput: `NAME                   SIZE_MB
---------------------- -------
sga_target                4096
pga_aggregate_target      1024
db_cache_size                0

PNAME PROGRAM
----- ----------------------------------
ARC0  oracle@bytebite-db (ARC0)
CKPT  oracle@bytebite-db (CKPT)
DBW0  oracle@bytebite-db (DBW0)
LGWR  oracle@bytebite-db (LGWR)
PMON  oracle@bytebite-db (PMON)
SMON  oracle@bytebite-db (SMON)`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which background process MUST flush changes to disk before Oracle confirms a COMMIT to your application?',
          options: ['DBWn (Database Writer)', 'SMON (System Monitor)', 'LGWR (Log Writer)', 'ARCn (Archiver)'],
          answer: 'LGWR (Log Writer)',
          explanation:
            'Oracle uses write-ahead logging (WAL): LGWR writes redo records sequentially to the online redo log files on COMMIT, guaranteeing durability while allowing DBWn to write random datafile blocks later.',
        },
        toolbox: ['SGA vs PGA', 'DBWn / LGWR', 'CKPT / SMON / PMON', 'ARCn', 'v$parameter'],
      },
    ],
  },
  {
    id: 'oracle-ch2-datatypes',
    track: 'oracle',
    numberLabel: 'Lesson 2',
    title: 'Oracle Data Types & Sequences',
    tagline: 'Dodge Oracle’s most famous data-type traps before creating a single table.',
    summary:
      'Choose precisely between NUMBER, BINARY_DOUBLE, and PLS_INTEGER, survive the empty-string-is-NULL rule, handle DATE with time components, and generate keys with Sequences or IDENTITY columns.',
    topics: [
      {
        id: 'oracle-number-pls',
        title: 'NUMBER(p,s), BINARY_DOUBLE & PLS_INTEGER',
        subtitle: 'Exact financial decimals vs. IEEE floating point and fast PL/SQL math',
        readTimeMinutes: 6,
        storyHook:
          'When ByteBite reconciled weekly restaurant payouts, a rounding discrepancy of $142.19 appeared out of nowhere. Someone had stored menu item prices in BINARY_DOUBLE instead of NUMBER(10,2)—and binary floating-point drift quietly ate fractions of a cent on every order.',
        sections: [
          {
            heading: 'Exact Precision with NUMBER(p, s)',
            body: [
              'Oracle’s workhorse numeric type is NUMBER(p, s), where p is total significant digits (precision, 1 to 38) and s is digits to the right of the decimal point (scale, -84 to 127). Because it stores values in base-10 decimal format, 0.1 + 0.2 equals exactly 0.3 with zero rounding surprises.',
              'For ByteBite financial columns like total_amount or delivery_fee, always specify explicit bounds such as NUMBER(10,2). Using bare NUMBER without precision allows any float up to 38 digits, which can mask upstream validation bugs.',
            ],
            tablePreview: {
              title: 'Oracle Numeric Types Compared',
              columns: ['Type', 'Storage', 'Best For', 'ByteBite Example'],
              rows: [
                ['NUMBER(10,2)', 'Variable base-10 (exact)', 'Money, totals, tax rates', 'orders.total_amount'],
                ['NUMBER(12)', 'Variable base-10 integer', 'IDs, quantities, counts', 'orders.order_id'],
                ['BINARY_DOUBLE', '8-byte IEEE 754 float', 'GPS coordinates, ML scores', 'restaurants.latitude'],
                ['PLS_INTEGER', '4-byte machine int (PL/SQL only)', 'Loop counters, array indexes', 'PL/SQL batch loop'],
              ],
              caption: 'Pick exact NUMBER for money and BINARY_DOUBLE only for scientific/spatial approximations.',
            },
          },
          {
            heading: 'BINARY_DOUBLE for High-Speed Scientific & Geo Math',
            body: [
              'BINARY_FLOAT (32-bit) and BINARY_DOUBLE (64-bit) use hardware IEEE 754 floating-point arithmetic, making them dramatically faster and more compact for haversine distance calculations between drivers and customers.',
              'They also support special values like BINARY_DOUBLE_INFINITY and BINARY_DOUBLE_NAN, but never use them for equality comparisons on currency or invoices.',
            ],
            codeBlocks: [
              {
                title: 'Compare exact NUMBER vs. BINARY_DOUBLE rounding behavior',
                language: 'sql',
                code: `CREATE TABLE menu_items_demo (
  item_id    NUMBER(10)     PRIMARY KEY,
  price      NUMBER(10,2)   NOT NULL,
  latitude   BINARY_DOUBLE  NOT NULL,
  longitude  BINARY_DOUBLE  NOT NULL
);

SELECT CAST(0.1 AS NUMBER(5,2)) + CAST(0.2 AS NUMBER(5,2)) AS exact_sum,
       0.1d + 0.2d AS binary_double_sum
FROM dual;`,
                explanation: 'Shows how NUMBER preserves exact decimal arithmetic for ByteBite prices while the d literal produces an IEEE 754 BINARY_DOUBLE result.',
                runnable: true,
                expectedOutput: ` EXACT_SUM BINARY_DOUBLE_SUM
---------- -----------------
        .3  3.0000000000000004E-001`,
              },
            ],
          },
          {
            heading: 'PLS_INTEGER in PL/SQL Loops',
            body: [
              'Inside PL/SQL procedural blocks (not table columns), PLS_INTEGER uses native CPU 32-bit signed integer math rather than Oracle’s software-emulated NUMBER library. In tight loops processing millions of order items, switching counters from NUMBER to PLS_INTEGER cuts CPU time noticeably.',
              'PLS_INTEGER also raises an exception on integer overflow (-2,147,483,648 to 2,147,483,647) rather than silently wrapping around, protecting batch jobs from corrupt counters.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Why There Is No Native INT Storage Type',
              text: 'If you write INT or INTEGER in an Oracle CREATE TABLE statement, Oracle quietly aliases it to NUMBER(38). Using NUMBER(10) or NUMBER(12) documents your true storage intent clearly.',
            },
          },
        ],
        exercise: {
          prompt: 'Which data type should ByteBite use for a delivery_fee column storing currency values?',
          options: ['BINARY_DOUBLE', 'PLS_INTEGER', 'NUMBER(8,2)', 'BINARY_FLOAT'],
          answer: 'NUMBER(8,2)',
          explanation:
            'NUMBER(8,2) stores base-10 decimals exactly without IEEE 754 rounding drift. BINARY_DOUBLE is approximate floating-point, and PLS_INTEGER is only valid inside PL/SQL.',
        },
        toolbox: ['NUMBER(p,s)', 'BINARY_DOUBLE', 'PLS_INTEGER', 'Exact Decimal Math'],
      },
      {
        id: 'oracle-varchar2-null-trap',
        title: 'VARCHAR2, CHAR, CLOB & the Empty-String NULL Trap',
        subtitle: 'Why "" IS NULL breaks queries migrated from PostgreSQL or MySQL',
        readTimeMinutes: 7,
        storyHook:
          'A junior engineer migrated a ByteBite promo-code filter from MySQL to Oracle: WHERE coupon_code = \'\'. The table had 8,000 blank coupon rows, yet the query returned zero rows. Welcome to Oracle’s single most famous quirk.',
        sections: [
          {
            heading: 'Choosing VARCHAR2, NVARCHAR2, CHAR, and CLOB',
            body: [
              'Always use VARCHAR2 (not VARCHAR) for variable-length strings. Oracle reserves VARCHAR for possible future ANSI changes and recommends VARCHAR2 everywhere. Specify character semantics—VARCHAR2(100 CHAR)—so multi-byte UTF-8 emojis or accented restaurant names fit cleanly without throwing ORA-12899.',
              'Use CHAR(n) only for truly fixed-length codes like ISO country codes (CHAR(2)), because Oracle right-pads CHAR values with spaces. Use NVARCHAR2 for Unicode-guaranteed strings when the database character set is non-UTF-8, and CLOB for large payloads like delivery instructions or full JSON documents exceeding 4,000 bytes (or 32,767 with MAX_STRING_SIZE=EXTENDED).',
            ],
            tablePreview: {
              title: 'Oracle Character Data Types',
              columns: ['Type', 'Padding / Max Size', 'When to Use at ByteBite'],
              rows: [
                ['VARCHAR2(n CHAR)', 'Variable, 4,000 bytes (32K ext.)', 'Customer names, emails, status codes'],
                ['NVARCHAR2(n)', 'Variable, national charset', 'Guaranteed UTF-16/UTF-8 intl names'],
                ['CHAR(n)', 'Space-padded fixed length', 'ISO codes like country_code CHAR(2)'],
                ['CLOB', 'Up to 4 GB+ character LOB', 'Full receipts, terms, large text notes'],
              ],
              caption: 'Always specify CHAR semantics for VARCHAR2 so multi-byte characters never truncate unexpectedly.',
            },
          },
          {
            heading: 'The Famous Empty-String Equals NULL Trap',
            body: [
              'In PostgreSQL and MySQL, an empty string (\'\') is a real zero-length string distinct from NULL. In Oracle, an empty string \'\' is treated identically to NULL inside VARCHAR2 columns, comparisons, and functions.',
              'That means WHERE delivery_note = \'\' NEVER matches any row in Oracle—even rows you literally inserted with \'\'! Because NULL = NULL evaluates to UNKNOWN, you must always write IS NULL or IS NOT NULL.',
            ],
            codeBlocks: [
              {
                title: 'See the empty-string NULL trap live',
                language: 'sql',
                code: `-- Returns ZERO rows even if you inserted ''!
SELECT order_id
FROM orders
WHERE delivery_note = '';

-- Correct Oracle check:
SELECT order_id,
       NVL(delivery_note, '(none)') AS note_display
FROM orders
WHERE delivery_note IS NULL;

-- Bonus check: LENGTH('') is NULL, not 0!
SELECT CASE WHEN '' IS NULL THEN 'YES, IT IS NULL' ELSE 'NOT NULL' END AS oracle_rule,
       LENGTH('') AS empty_len
FROM dual;`,
                explanation: 'Demonstrates that Oracle converts empty string literals into NULL, making equality comparisons fail and LENGTH(\'\') return NULL.',
                runnable: true,
                expectedOutput: `no rows selected

  ORDER_ID NOTE_DISPLAY
---------- ------------
      1001 (none)

ORACLE_RULE      EMPTY_LEN
--------------- ----------
YES, IT IS NULL     (null)`,
              },
            ],
          },
          {
            heading: 'Byte vs. Character Length Semantics',
            body: [
              'By default, VARCHAR2(20) means 20 bytes—not 20 characters. A single Japanese ramen restaurant name or 4-byte emoji can consume 3–4 bytes per character, causing unexpected ORA-12899 "value too large for column" errors on seemingly short strings.',
              'Declaring VARCHAR2(20 CHAR) guarantees space for 20 logical characters regardless of UTF-8 byte width.',
            ],
            callout: {
              type: 'watch-out',
              title: 'CHAR Trailing Space Equality & NOT NULL Constraints',
              text: 'Because Oracle treats \'\' as NULL, inserting \'\' into a VARCHAR2 NOT NULL column immediately fails with ORA-01400 (cannot insert NULL). Validate or default blank strings before inserting.',
            },
          },
        ],
        exercise: {
          prompt: 'What does SELECT LENGTH(\'\') FROM dual; return in Oracle Database?',
          options: ['0', '1', 'NULL', 'ORA-01722 invalid number'],
          answer: 'NULL',
          explanation:
            'Because Oracle treats an empty string literal (\'\') as NULL, passing it to LENGTH() returns NULL instead of 0.',
        },
        toolbox: ['VARCHAR2(n CHAR)', 'CLOB', 'NVARCHAR2', 'Empty String = NULL', 'IS NULL'],
      },
      {
        id: 'oracle-date-sequence-identity',
        title: 'DATE, TIMESTAMP WITH TIME ZONE, Sequences & IDENTITY',
        subtitle: 'Oracle DATE includes hours/minutes/seconds—and modern key generation',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite expanded from New York to Tokyo, two subtle bugs hit on launch day: a daily revenue query missed every afternoon order because Oracle DATE includes time, and an old trigger-based ID generator contended under peak load.',
        sections: [
          {
            heading: 'Oracle DATE Always Includes Time!',
            body: [
              'Unlike PostgreSQL and MySQL where DATE stores only year-month-day, Oracle’s DATE stores century, year, month, day, hour, minute, AND second down to 1-second resolution. That means WHERE order_date = DATE \'2026-05-01\' only matches orders placed at exact midnight 00:00:00!',
              'Use half-open range predicates (>= start AND < next_day) so Oracle can still use indexes on order_date. When you need fractional seconds (microseconds) and global timezone awareness for cross-region delivery SLAs, use TIMESTAMP(6) WITH TIME ZONE.',
            ],
            codeBlocks: [
              {
                title: 'Filter Oracle DATE safely without losing afternoon orders',
                language: 'sql',
                code: `-- WRONG: misses orders after 00:00:00!
SELECT COUNT(*) FROM orders
WHERE created_at = DATE '2026-05-01';

-- RIGHT: index-friendly half-open range
SELECT COUNT(*) AS may_1_orders
FROM orders
WHERE created_at >= DATE '2026-05-01'
  AND created_at <  DATE '2026-05-02';

-- Timezone-aware delivery promise
SELECT SYSDATE AS server_date,
       CURRENT_TIMESTAMP AS tz_now
FROM dual;`,
                explanation: 'Avoids the classic midnight-only DATE trap while keeping any B-Tree index on created_at usable (unlike wrapping created_at in TRUNC()).',
                runnable: true,
                expectedOutput: `MAY_1_ORDERS
------------
        1842

SERVER_DATE         TZ_NOW
------------------- --------------------------------------
2026-05-01 14:22:08 01-MAY-26 02.22.08.481920 PM -04:00`,
              },
            ],
          },
          {
            heading: 'Sequences: NEXTVAL & CURRVAL',
            body: [
              'Historically, Oracle had no AUTO_INCREMENT keyword. Instead, you create an independent SEQUENCE object that caches batches of unique numbers in SGA memory for blazing concurrency. Calling seq.NEXTVAL grabs the next number atomically; seq.CURRVAL returns the last number generated in your own session.',
              'Remember that sequences are gap-tolerant by design: if a transaction rolls back or the instance restarts, cached numbers are skipped. Never rely on sequences for strictly gapless invoice numbers.',
            ],
            codeBlocks: [
              {
                title: 'Classic Oracle Sequence vs. Modern 12c+ IDENTITY Column',
                language: 'sql',
                code: `-- Classic standalone sequence
CREATE SEQUENCE orders_seq
  START WITH 10001
  INCREMENT BY 1
  CACHE 100
  NOCYCLE;

INSERT INTO orders (order_id, customer_id, restaurant_id, status, total_amount)
VALUES (orders_seq.NEXTVAL, 101, 5, 'PLACED', 29.50);

-- Modern 12c/19c/23ai IDENTITY column (no manual trigger needed!)
CREATE TABLE order_events (
  event_id    NUMBER(14) GENERATED BY DEFAULT AS IDENTITY PRIMARY KEY,
  order_id    NUMBER(12) NOT NULL,
  event_type  VARCHAR2(30) NOT NULL,
  event_ts    TIMESTAMP(6) WITH TIME ZONE DEFAULT SYSTIMESTAMP
);`,
                explanation: 'Compares explicit sequence usage with the modern IDENTITY syntax, which automatically manages an internal Oracle sequence behind the scenes.',
              },
            ],
          },
          {
            heading: 'Choosing GENERATED ALWAYS vs. BY DEFAULT',
            body: [
              'With GENERATED ALWAYS AS IDENTITY, Oracle forbids callers from supplying a custom ID manually (throwing ORA-32795), keeping strict surrogate-key integrity. With GENERATED BY DEFAULT AS IDENTITY, normal inserts omit the column while data migrations can still supply historical IDs explicitly.',
              'Add ON NULL (GENERATED BY DEFAULT ON NULL AS IDENTITY) if ORMs or ETL tools explicitly send NULL for the ID column during inserts.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Cache Big for High-Throughput Inserts',
              text: 'The default CACHE 20 on Oracle sequences can cause contention under heavy ByteBite order bursts. Raising it to CACHE 1000 eliminates unnecessary data-dictionary waits.',
            },
          },
        ],
        exercise: {
          prompt: 'Why can WHERE created_at = DATE \'2026-05-01\' miss orders placed at 2:30 PM in Oracle?',
          options: [
            'Oracle ignores DATE literals unless wrapped in quotes.',
            'Oracle DATE always includes hours, minutes, and seconds, so the literal defaults to 00:00:00.',
            'Oracle stores dates in UTC offset minus 12 hours.',
            'Equality operators cannot be used on DATE columns.',
          ],
          answer: 'Oracle DATE always includes hours, minutes, and seconds, so the literal defaults to 00:00:00.',
          explanation:
            'Because Oracle DATE stores time down to the second, comparing directly to a date-only literal matches only midnight (00:00:00). Use a half-open range (>= start AND < next_day).',
        },
        toolbox: ['DATE (has time)', 'TIMESTAMP WITH TIME ZONE', 'SEQUENCE.NEXTVAL', 'IDENTITY (12c+)', 'CACHE'],
      },
    ],
  },
  {
    id: 'oracle-ch3-querying',
    track: 'oracle',
    numberLabel: 'Lesson 3',
    title: 'Core Querying & Pagination',
    tagline: 'Write clean, index-friendly Oracle SELECTs and avoid the ROWNUM bug forever.',
    summary:
      'Use DUAL and NULLS FIRST/LAST ordering, replace fragile ROWNUM hacks with ANSI FETCH FIRST / OFFSET pagination, and filter strings cleanly with LIKE, ESCAPE, and REGEXP_LIKE.',
    topics: [
      {
        id: 'oracle-dual-select-order',
        title: 'DUAL, SELECT, DISTINCT & NULLS FIRST / LAST',
        subtitle: 'Oracle’s mandatory FROM clause and explicit NULL sorting control',
        readTimeMinutes: 5,
        storyHook:
          'When ByteBite analysts first ran SELECT 1 + 1; in Oracle 19c, it failed with ORA-00923: FROM keyword not found where expected. That introduction to the famous one-row DUAL table is a rite of passage for every Oracle developer.',
        sections: [
          {
            heading: 'The DUAL Table (and Oracle 23ai Relief)',
            body: [
              'Through Oracle 19c, every SELECT statement requires a FROM clause. Whenever you evaluate an expression, call SYSDATE, or read a sequence value, you query FROM dual—a special built-in one-row, one-column dummy table optimized in memory as "FAST DUAL" with zero disk I/O.',
              'In Oracle 23ai, Oracle finally added optional FROM-less SELECT support (SELECT 1 + 1;), bringing it in line with PostgreSQL and MySQL—though FROM dual remains universally supported across legacy scripts and 19c fleets.',
            ],
            codeBlocks: [
              {
                title: 'Expressions with DUAL and DISTINCT restaurant cities',
                language: 'sql',
                code: `SELECT 25 * 1.08 AS total_with_tax,
       USER AS current_schema
FROM dual;

SELECT DISTINCT city, cuisine_type
FROM restaurants
ORDER BY city ASC, cuisine_type ASC;`,
                explanation: 'Evaluates expressions via DUAL in 19c/23ai and deduplicates city/cuisine pairs using DISTINCT.',
                runnable: true,
                expectedOutput: `TOTAL_WITH_TAX CURRENT_SCHEMA
-------------- ---------------
            27 BYTEBITE_APP

CITY         CUISINE_TYPE
------------ ------------
Austin       BBQ
Austin       Tacos
Chicago      Pizza`,
              },
            ],
          },
          {
            heading: 'Controlling NULL Position with NULLS FIRST / LAST',
            body: [
              'By default, Oracle treats NULLs as larger than every non-NULL value: ASC puts NULLs last, and DESC puts NULLs first. That surprises teams sorting ByteBite orders by delivered_at DESC—because undelivered orders (NULL) suddenly float to the very top!',
              'Always state your intent explicitly with NULLS LAST or NULLS FIRST so the sort behavior stays crystal clear regardless of engine or reader.',
            ],
            codeBlocks: [
              {
                title: 'Keep undelivered orders at the bottom of a DESC sort',
                language: 'sql',
                code: `SELECT order_id, status, delivered_at
FROM orders
ORDER BY delivered_at DESC NULLS LAST,
         order_id DESC;`,
                explanation: 'Explicitly places NULL delivered_at rows at the end even though the primary sort order is DESC.',
                runnable: true,
                expectedOutput: `  ORDER_ID STATUS     DELIVERED_AT
---------- ---------- -------------------
      1048 DELIVERED  2026-05-01 14:18:05
      1042 DELIVERED  2026-05-01 13:55:22
      1051 PREPARING  (null)`,
              },
            ],
          },
          {
            heading: 'Remember the Logical Query Execution Order',
            body: [
              'Oracle evaluates clauses logically as FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY. That is why you can use a column alias created in SELECT inside ORDER BY, but never inside WHERE or HAVING.',
              'If you reuse an alias in WHERE, Oracle throws ORA-00904: invalid identifier.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'FAST DUAL Costs Almost Nothing',
              text: 'In Oracle 19c execution plans, DUAL shows up as TABLE ACCESS (FAST DUAL)—Oracle synthesizes the single row in memory without touching any data block.',
            },
          },
        ],
        exercise: {
          prompt: 'Where does Oracle place NULL values by default in ORDER BY delivered_at DESC?',
          options: [
            'At the bottom (last)',
            'At the top (first)',
            'It omits NULL rows automatically',
            'It throws ORA-01405',
          ],
          answer: 'At the top (first)',
          explanation:
            'Oracle considers NULL greater than all non-NULL values, so DESC sorts NULLs first unless you append NULLS LAST.',
        },
        toolbox: ['DUAL', 'Oracle 23ai FROM-less', 'DISTINCT', 'NULLS FIRST / LAST'],
      },
      {
        id: 'oracle-rownum-vs-fetch',
        title: 'The Classic ROWNUM Trap vs. FETCH FIRST / OFFSET',
        subtitle: 'Why WHERE ROWNUM > 10 returns zero rows and how 12c+ fixes pagination',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s top-5-orders leaderboard returned five completely random orders because someone slapped WHERE ROWNUM <= 5 onto a query with ORDER BY total_amount DESC. Then Page 2 (WHERE ROWNUM > 5) returned zero rows!',
        sections: [
          {
            heading: 'Why ROWNUM Breaks Both Sorting and Offsets',
            body: [
              'Oracle assigns the ROWNUM pseudocolumn BEFORE ORDER BY executes. So WHERE ROWNUM <= 5 grabs five arbitrary rows first and only THEN sorts them by total_amount!',
              'Even worse, WHERE ROWNUM > 5 always returns zero rows: the very first candidate row is tentatively numbered 1, fails the > 5 test, gets discarded, and the next row is also numbered 1—forever.',
            ],
            codeBlocks: [
              {
                title: 'Two classic ROWNUM bugs vs. the modern fix',
                language: 'sql',
                code: `-- BUG 1: Filters 5 random rows BEFORE sorting!
SELECT order_id, total_amount
FROM orders
WHERE ROWNUM <= 5
ORDER BY total_amount DESC;

-- BUG 2: Always returns 0 rows!
SELECT order_id, total_amount
FROM orders
WHERE ROWNUM > 5;`,
                explanation: 'Shows both classic traps caused by Oracle evaluating ROWNUM during the WHERE phase before ORDER BY.',
              },
            ],
          },
          {
            heading: 'Modern ANSI Pagination: OFFSET & FETCH FIRST (12c/19c/23ai)',
            body: [
              'Since Oracle 12c, you never need nested ROWNUM subqueries for pagination. The ANSI row-limiting clause sorts FIRST, skips OFFSET rows, and returns the exact page size cleanly.',
              'You can also choose ONLY (strict count), WITH TIES (includes rows tied on the last ORDER BY value), or PERCENT (e.g., top 10% of ByteBite orders).',
            ],
            codeBlocks: [
              {
                title: 'Clean top-N and Page 2 pagination with FETCH FIRST',
                language: 'sql',
                code: `-- Top 3 highest-value orders (strict)
SELECT order_id, customer_id, total_amount
FROM orders
ORDER BY total_amount DESC, order_id DESC
FETCH FIRST 3 ROWS ONLY;

-- Page 2: skip first 10, take next 5
SELECT order_id, customer_id, total_amount
FROM orders
ORDER BY order_id DESC
OFFSET 10 ROWS FETCH NEXT 5 ROWS ONLY;

-- Include ties for leaderboard accuracy
SELECT restaurant_id, rating
FROM restaurants
ORDER BY rating DESC
FETCH FIRST 3 ROWS WITH TIES;`,
                explanation: 'Under the hood, Oracle rewrites FETCH FIRST into a clean window analytic plan (ROW_NUMBER or RANK) with STOPKEY optimization.',
                runnable: true,
                expectedOutput: `  ORDER_ID CUSTOMER_ID TOTAL_AMOUNT
---------- ----------- ------------
      1088         204       189.40
      1074         119       154.00
      1061         102       142.75`,
              },
            ],
          },
          {
            heading: 'Deep Pagination Performance Note',
            body: [
              'OFFSET 100000 ROWS still forces Oracle to scan and discard 100,000 sorted rows before returning your page. For infinite-scroll feeds in the ByteBite app, prefer keyset (seek) pagination: WHERE order_id < :last_seen_id ORDER BY order_id DESC FETCH FIRST 20 ROWS ONLY.',
              'Keyset pagination stays O(log N) regardless of how deep a user scrolls.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Add a Tie-Breaker Column',
              text: 'If two orders share the exact same created_at timestamp, OFFSET/FETCH can show duplicates or skip rows across pages. Always append a unique column like order_id to ORDER BY.',
            },
          },
        ],
        exercise: {
          prompt: 'Why does SELECT * FROM orders WHERE ROWNUM > 5 always return zero rows?',
          options: [
            'ROWNUM starts at 0 instead of 1.',
            'Each candidate row gets ROWNUM = 1, fails > 5, is discarded, so the next row also gets ROWNUM = 1.',
            'Oracle forbids > comparisons on pseudocolumns.',
            'You must add COMMIT before reading ROWNUM.',
          ],
          answer: 'Each candidate row gets ROWNUM = 1, fails > 5, is discarded, so the next row also gets ROWNUM = 1.',
          explanation:
            'ROWNUM is incremented only when a row passes the WHERE clause. When the filter rejects row 1, the counter never advances to 2.',
        },
        toolbox: ['ROWNUM Trap', 'FETCH FIRST n ROWS ONLY', 'OFFSET ... ROWS', 'WITH TIES', 'Keyset Pagination'],
      },
      {
        id: 'oracle-where-regexp',
        title: 'WHERE Filtering, LIKE, ESCAPE & REGEXP_LIKE',
        subtitle: 'Case-sensitive defaults, wildcard escaping, and regex matching in Oracle',
        readTimeMinutes: 6,
        storyHook:
          'When ByteBite ran a promotion searching menu items for literal "50%" discounts, WHERE item_name LIKE \'%50%%\' matched EVERY item containing "50"—including "500-calorie Salad"! And searching for "pizza" missed "Pizza".',
        sections: [
          {
            heading: 'Case Sensitivity & Escaping Literal Wildcards',
            body: [
              'By default, Oracle string comparisons (=, LIKE, IN) are strictly case-sensitive—unlike MySQL’s default case-insensitive collation. Matching "pizza" against "Pepperoni Pizza" requires LOWER(), UPPER(), or Oracle’s 12.2+ collation clauses.',
              'To match literal % or _ characters inside LIKE, define an escape character with ESCAPE \'\\\'. Without it, % matches any sequence of zero or more characters and _ matches any single character.',
            ],
            codeBlocks: [
              {
                title: 'Search literal 50% discounts and case-insensitive items',
                language: 'sql',
                code: `-- Literal % sign using ESCAPE
SELECT item_id, item_name, price
FROM menu_items
WHERE item_name LIKE '%50\\%%' ESCAPE '\\';

-- Case-insensitive search (use a function-based index in prod!)
SELECT item_id, item_name
FROM menu_items
WHERE LOWER(item_name) LIKE '%pizza%';`,
                explanation: 'Escapes the literal percent character with backslash and normalizes case with LOWER() for predictable matching.',
                runnable: true,
                expectedOutput: `   ITEM_ID ITEM_NAME                 PRICE
---------- ------------------------- -----
       304 Wing Combo (50% Off)       9.99

   ITEM_ID ITEM_NAME
---------- -------------------------
       101 Margherita Pizza
       102 Pepperoni Pizza`,
              },
            ],
          },
          {
            heading: 'Powerful Pattern Matching with REGEXP_LIKE',
            body: [
              'When LIKE wildcards are not expressive enough—such as validating phone numbers, zip codes, or order tracking tags—reach for Oracle’s POSIX-style REGEXP_LIKE(column, pattern, match_param).',
              'Passing \'i\' as the third argument enables case-insensitive matching cleanly without wrapping the column in UPPER() or LOWER().',
            ],
            codeBlocks: [
              {
                title: 'Validate ByteBite emails and match multiple keywords',
                language: 'sql',
                code: `-- Find gmail/outlook customers with 3+ letters before @
SELECT customer_id, email
FROM customers
WHERE REGEXP_LIKE(email, '^[A-Za-z0-9._%+-]+@(gmail|outlook)\\.com$', 'i');

-- Match orders with promo tags like SAVE10 or BITE25
SELECT order_id, coupon_code
FROM orders
WHERE REGEXP_LIKE(coupon_code, '^(SAVE|BITE)[0-9]{2}$');`,
                explanation: 'Uses REGEXP_LIKE with case-insensitive flag \'i\' to validate email domains and exact coupon-code formats.',
                runnable: true,
                expectedOutput: `CUSTOMER_ID EMAIL
----------- ------------------------
        101 anil.dev@gmail.com
        104 maya.k@outlook.com

  ORDER_ID COUPON_CODE
---------- -----------
      1042 SAVE10
      1055 BITE25`,
              },
            ],
          },
          {
            heading: 'SARGability & Index Performance',
            body: [
              'Leading wildcards (LIKE \'%pizza\'), LOWER(col), and REGEXP_LIKE prevent Oracle from using a standard B-Tree index range scan, forcing a full table scan on millions of rows.',
              'For hot search patterns on ByteBite, either anchor the prefix (LIKE \'PIZ%\'), create a function-based index on LOWER(item_name), or use Oracle Text for full-text search.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Out for NOT IN with NULLs',
              text: 'If a subquery returns even ONE NULL value, WHERE id NOT IN (SELECT ...) returns zero rows in Oracle! Prefer NOT EXISTS, which handles NULLs safely and optimizes better.',
            },
          },
        ],
        exercise: {
          prompt: 'Which match parameter makes REGEXP_LIKE(col, pattern, param) case-insensitive in Oracle?',
          options: ["'c'", "'i'", "'ci'", "'m'"],
          answer: "'i'",
          explanation:
            "In Oracle REGEXP_LIKE, 'i' specifies case-insensitive matching, while 'c' forces case-sensitive matching and 'm' enables multi-line mode.",
        },
        toolbox: ['LIKE ... ESCAPE', 'REGEXP_LIKE', 'Case Sensitivity', 'Function-Based Index', 'NOT EXISTS vs NOT IN'],
      },
    ],
  },
  {
    id: 'oracle-ch4-dml',
    track: 'oracle',
    numberLabel: 'Lesson 4',
    title: 'DML, MERGE & Transactions',
    tagline: 'Move data atomically with multi-table INSERT ALL, RETURNING INTO, and MERGE upserts.',
    summary:
      'Route rows into multiple tables in one pass, capture modified values with RETURNING INTO, understand TRUNCATE vs DELETE, master MERGE INTO upserts, and avoid implicit DDL commits.',
    topics: [
      {
        id: 'oracle-insert-all',
        title: 'INSERT, Multi-Table INSERT ALL & INSERT FIRST',
        subtitle: 'Single-pass row routing for ETL pipelines and audit splits',
        readTimeMinutes: 6,
        storyHook:
          'Every night ByteBite’s ETL job had to read 2 million staging orders three separate times—once for high-value VIP orders, once for standard orders, and once for cancelled audits. Oracle’s multi-table INSERT ALL / INSERT FIRST collapsed all three passes into one scan.',
        sections: [
          {
            heading: 'Standard INSERT & INSERT ... SELECT',
            body: [
              'Classic single-row INSERT adds one record using explicit column lists so future ALTER TABLE ADD COLUMN changes never break your code. Oracle also supports multi-row VALUES clauses starting in Oracle 23ai (INSERT INTO t VALUES (...), (...);), finally removing the old workaround of chaining SELECT ... FROM dual UNION ALL.',
              'For bulk staging loads, INSERT INTO target SELECT ... FROM source runs set-based in a single SQL execution instead of slow row-by-row loops.',
            ],
            codeBlocks: [
              {
                title: 'Single-row INSERT (19c/23ai) and multi-row VALUES (23ai)',
                language: 'sql',
                code: `-- Works on all Oracle versions
INSERT INTO customers (customer_id, full_name, email)
VALUES (105, 'Rohan Verma', 'rohan@bytebite.io');

-- Oracle 23ai multi-row table value constructor
INSERT INTO customers (customer_id, full_name, email)
VALUES (106, 'Elena Park', 'elena@bytebite.io'),
       (107, 'Marcus Cole', 'marcus@bytebite.io');`,
                explanation: 'Explicitly lists target columns for schema safety. Multi-row VALUES syntax requires Oracle 23ai or later.',
              },
            ],
          },
          {
            heading: 'Conditional Routing: INSERT ALL vs. INSERT FIRST',
            body: [
              'Oracle’s multi-table INSERT lets you read a source table ONCE and fan rows out into multiple destination tables in the same statement. With INSERT ALL, every WHEN condition is evaluated independently—so a single row can be inserted into multiple tables if it matches more than one rule.',
              'With INSERT FIRST, Oracle stops checking conditions as soon as the first WHEN clause evaluates to TRUE for a row, making it ideal for mutually exclusive tiering like ByteBite order buckets.',
            ],
            codeBlocks: [
              {
                title: 'Route ByteBite orders into tier tables in one table scan',
                language: 'sql',
                code: `INSERT FIRST
  WHEN status = 'CANCELLED' THEN
    INTO cancelled_orders_audit (order_id, customer_id, total_amount)
    VALUES (order_id, customer_id, total_amount)
  WHEN total_amount >= 100 THEN
    INTO vip_orders (order_id, customer_id, total_amount)
    VALUES (order_id, customer_id, total_amount)
  ELSE
    INTO standard_orders (order_id, customer_id, total_amount)
    VALUES (order_id, customer_id, total_amount)
SELECT order_id, customer_id, status, total_amount
FROM staging_orders
WHERE order_date >= DATE '2026-05-01';`,
                explanation: 'Reads staging_orders exactly once. A cancelled $150 order goes ONLY into cancelled_orders_audit because INSERT FIRST stops on the first match.',
                runnable: true,
                expectedOutput: `4821 rows created.`,
              },
            ],
          },
          {
            heading: 'Limitations to Remember',
            body: [
              'Multi-table INSERT cannot reference sequence.NEXTVAL directly inside VALUES cleanly across branches without wrapping logic carefully, and cannot be used on views or remote tables over a DB link.',
              'In data warehouses, pairing /*+ APPEND */ direct-path hints with INSERT ... SELECT bypasses the Buffer Cache and writes straight above the high-water mark for dramatic bulk speedups.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'INSERT ALL Hack for Legacy 19c Seeding',
              text: 'Before Oracle 23ai added multi-row VALUES, developers seeded multiple rows in one shot using INSERT ALL INTO t VALUES (...) INTO t VALUES (...) SELECT 1 FROM dual;.',
            },
          },
        ],
        exercise: {
          prompt: 'If an order is CANCELLED and has total_amount = 150, where does INSERT FIRST send it when the CANCELLED rule is listed before the >= 100 rule?',
          options: [
            'Into both cancelled_orders_audit and vip_orders.',
            'Only into cancelled_orders_audit.',
            'Only into standard_orders.',
            'It raises ORA-00001 unique constraint violated.',
          ],
          answer: 'Only into cancelled_orders_audit.',
          explanation:
            'INSERT FIRST stops evaluating WHEN clauses for a row as soon as the first matching branch succeeds, unlike INSERT ALL which evaluates every branch.',
        },
        toolbox: ['INSERT ALL', 'INSERT FIRST', 'INSERT ... SELECT', '23ai Multi-row VALUES', '/*+ APPEND */'],
      },
      {
        id: 'oracle-update-delete-returning',
        title: 'UPDATE, DELETE, TRUNCATE & RETURNING INTO',
        subtitle: 'Safe mutations, instant table resets, and capturing values without a second SELECT',
        readTimeMinutes: 6,
        storyHook:
          'When ByteBite marked an order DELIVERED, the backend ran an UPDATE and immediately fired a second SELECT query just to read the new timestamp and total for the receipt email. Oracle’s RETURNING INTO clause eliminated the extra round-trip completely.',
        sections: [
          {
            heading: 'UPDATE & DELETE with Undo Protection',
            body: [
              'Both UPDATE and DELETE are fully transactional DML statements. Before changing a block, Oracle writes the "before image" into an Undo tablespace segment so other readers keep seeing the consistent pre-change snapshot and you can always ROLLBACK if your WHERE clause hits too many rows.',
              'Always preview your filter with a SELECT COUNT(*) before running a production UPDATE or DELETE—and keep transactions reasonably sized so you do not exhaust Undo space or hold row locks too long.',
            ],
            codeBlocks: [
              {
                title: 'Safe UPDATE and DELETE with RETURNING INTO in PL/SQL',
                language: 'sql',
                code: `DECLARE
  v_total   orders.total_amount%TYPE;
  v_status  orders.status%TYPE;
BEGIN
  UPDATE orders
  SET status = 'DELIVERED',
      delivered_at = SYSDATE
  WHERE order_id = 1042
  RETURNING total_amount, status INTO v_total, v_status;

  DBMS_OUTPUT.PUT_LINE('Order 1042 -> ' || v_status || ' ($' || v_total || ')');
  COMMIT;
END;
/`,
                explanation: 'Updates row 1042 and returns its total_amount and updated status in the same server round-trip—no follow-up SELECT required.',
                runnable: true,
                expectedOutput: `Order 1042 -> DELIVERED ($42.50)

PL/SQL procedure successfully completed.`,
              },
            ],
          },
          {
            heading: 'DELETE vs. TRUNCATE: Know the Huge Difference',
            body: [
              'DELETE is DML: it removes rows one by one, writes full Undo and Redo, fires row-level triggers, leaves the high-water mark (allocated space) high, and CAN be rolled back.',
              'TRUNCATE is DDL: it instantly resets the segment high-water mark, frees storage, writes almost no Undo, does NOT fire DELETE triggers, and executes an IMPLICIT COMMIT—meaning it CANNOT be rolled back!',
            ],
            tablePreview: {
              title: 'DELETE vs. TRUNCATE in Oracle',
              columns: ['Feature', 'DELETE FROM table', 'TRUNCATE TABLE table'],
              rows: [
                ['Statement Type', 'DML', 'DDL (implicit COMMIT!)'],
                ['WHERE Clause', 'Supported', 'Not supported (all rows)'],
                ['Rollbackable?', 'Yes (via Undo)', 'No'],
                ['Fires Triggers?', 'Yes', 'No'],
                ['High-Water Mark', 'Unchanged (space retained)', 'Reset (space released)'],
              ],
              caption: 'Use TRUNCATE for fast staging resets, never inside a reversible business transaction.',
            },
          },
          {
            heading: 'Bulk Capturing with RETURNING ... BULK COLLECT INTO',
            body: [
              'When deleting or updating multiple expired promo rows in PL/SQL, you can pair RETURNING with BULK COLLECT INTO a collection variable to capture every affected order_id for downstream webhook notifications without a cursor loop.',
              'Remember: RETURNING INTO works in PL/SQL, JDBC, and Python python-oracledb, but not as a standalone SQL*Plus SELECT result set.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Truncate Fails with Enabled Foreign Keys',
              text: 'Oracle blocks TRUNCATE on a parent table like customers if an enabled child foreign key (orders.customer_id) references it, even when the child table is empty. Use TRUNCATE ... CASCADE only with extreme caution.',
            },
          },
        ],
        exercise: {
          prompt: 'Which statement accurately describes TRUNCATE TABLE staging_orders in Oracle?',
          options: [
            'It can be rolled back with ROLLBACK if you notice a mistake.',
            'It fires BEFORE DELETE row triggers for every removed row.',
            'It is DDL, resets the high-water mark, and issues an implicit COMMIT.',
            'It accepts a WHERE clause to remove only old rows.',
          ],
          answer: 'It is DDL, resets the high-water mark, and issues an implicit COMMIT.',
          explanation:
            'TRUNCATE is a fast DDL operation that deallocates extents, resets the high-water mark, skips triggers, and implicitly commits so it cannot be rolled back.',
        },
        toolbox: ['RETURNING INTO', 'DELETE vs TRUNCATE', 'High-Water Mark', 'Undo Segments', 'BULK COLLECT'],
      },
      {
        id: 'oracle-merge-upsert',
        title: 'MERGE INTO Upsert & the Implicit DDL Commit Trap',
        subtitle: 'Synchronize ByteBite menus atomically and guard transaction boundaries',
        readTimeMinutes: 7,
        storyHook:
          'Partner restaurants send ByteBite a nightly CSV menu feed containing new dishes, price updates, and discontinued items. Running separate UPDATE, INSERT, and DELETE jobs left windows where prices flickered—until MERGE INTO synchronized everything atomically in one statement.',
        sections: [
          {
            heading: 'Anatomy of an Oracle MERGE INTO Statement',
            body: [
              'Oracle’s MERGE INTO combines INSERT, UPDATE, and optional DELETE into a single atomic pass. It joins a target table (menu_items) against a source table or subquery (menu_feed) on a key (item_id).',
              'When matched, Oracle updates existing rows—and can optionally DELETE specific matched rows using DELETE WHERE inside the WHEN MATCHED clause (note: Oracle only deletes rows that were touched by the UPDATE clause first!). When not matched, Oracle inserts new rows.',
            ],
            codeBlocks: [
              {
                title: 'Sync restaurant menu_items atomically with MERGE INTO',
                language: 'sql',
                code: `MERGE INTO menu_items target
USING (
  SELECT item_id, item_name, price, is_active
  FROM menu_feed_staging
) src
ON (target.item_id = src.item_id)
WHEN MATCHED THEN
  UPDATE SET
    target.item_name = src.item_name,
    target.price     = src.price,
    target.is_active = src.is_active
  DELETE WHERE src.is_active = 'N'
WHEN NOT MATCHED THEN
  INSERT (item_id, item_name, price, is_active)
  VALUES (src.item_id, src.item_name, src.price, src.is_active);`,
                explanation: 'Updates existing menu items, removes discontinued items marked \'N\', and inserts brand-new dishes in one atomic statement.',
                runnable: true,
                expectedOutput: `128 rows merged.`,
              },
            ],
          },
          {
            heading: 'Watch Out for ORA-30926 (Duplicate Source Keys)',
            body: [
              'If the source subquery in USING (...) contains two rows with the same item_id matching one target row, Oracle immediately aborts the merge with ORA-30926: unable to get a stable set of rows in the source tables.',
              'Always deduplicate your staging feed first (using ROW_NUMBER() or GROUP BY) so every join key is strictly unique before entering MERGE.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Cannot Update Columns in the ON Clause',
              text: 'Oracle forbids referencing any column listed inside ON (...) inside the UPDATE SET list—doing so throws ORA-38104. Only update non-key attribute columns.',
            },
          },
          {
            heading: 'The Implicit Commit on DDL Trap',
            body: [
              'Unlike PostgreSQL, Oracle does NOT support transactional DDL. Executing ANY DDL statement—CREATE, ALTER, DROP, TRUNCATE, GRANT, or REVOKE—silently runs an implicit COMMIT BEFORE the DDL executes AND another implicit COMMIT AFTER it succeeds.',
              'If your migration script inserts 500 ByteBite orders, runs ALTER TABLE to add a column, and then crashes before calling ROLLBACK, those 500 orders are permanently committed and cannot be undone!',
            ],
            codeBlocks: [
              {
                title: 'How DDL silently commits an open transaction',
                language: 'sql',
                code: `INSERT INTO orders (order_id, customer_id, restaurant_id, status, total_amount)
VALUES (9999, 101, 5, 'TEST', 1.00);

-- This DDL silently COMMITS order 9999 first!
CREATE TABLE temp_check (id NUMBER);

-- Too late! Order 9999 is already committed permanently.
ROLLBACK;`,
                explanation: 'Demonstrates that DDL breaks transactional atomicity in Oracle. Always isolate DDL migrations from DML data scripts.',
              },
            ],
          },
        ],
        exercise: {
          prompt: 'What happens if you INSERT a row, run CREATE TABLE temp_log (x NUMBER);, and then execute ROLLBACK; in Oracle?',
          options: [
            'Both the INSERT and CREATE TABLE are rolled back.',
            'The INSERT is rolled back, but temp_log remains.',
            'The CREATE TABLE implicitly committed the INSERT beforehand, so both remain.',
            'Oracle throws ORA-01002 and keeps both uncommitted.',
          ],
          answer: 'The CREATE TABLE implicitly committed the INSERT beforehand, so both remain.',
          explanation:
            'In Oracle, every DDL statement issues an implicit COMMIT before and after execution. ROLLBACK afterward cannot undo prior DML.',
        },
        toolbox: ['MERGE INTO', 'DELETE WHERE in MERGE', 'ORA-30926', 'Implicit DDL Commit', 'SAVEPOINT'],
      },
    ],
  },
  {
    id: 'oracle-ch5-joins-hier',
    track: 'oracle',
    numberLabel: 'Lesson 5',
    title: 'Joins, Grouping & Hierarchical Queries',
    tagline: 'Read legacy (+) outer joins fluently, build executive cubes, and walk org trees.',
    summary:
      'Compare ANSI JOINs with Oracle’s legacy (+) outer-join syntax, summarize multi-dimensional revenue with ROLLUP/CUBE/GROUPING SETS, and traverse hierarchies with CONNECT BY or recursive WITH.',
    topics: [
      {
        id: 'oracle-ansi-vs-legacy-joins',
        title: 'ANSI JOINs vs. Legacy Oracle (+) Outer Join Syntax',
        subtitle: 'Translating old enterprise SQL and avoiding silent outer-join-to-inner-join bugs',
        readTimeMinutes: 6,
        storyHook:
          'When ByteBite inherited a 15-year-old corporate billing query, the WHERE clause was littered with mysterious (+) symbols. One engineer added a filter on the optional table—and suddenly every customer without an order vanished from the report.',
        sections: [
          {
            heading: 'Reading Legacy (+) Syntax vs. Clean ANSI SQL',
            body: [
              'Before Oracle 9i adopted ANSI JOIN syntax, developers wrote joins inside the WHERE clause and appended (+) to the optional (NULL-padded) side of an outer join. So WHERE c.customer_id = o.customer_id(+) means "keep all customers even if orders has no match"—an ANSI LEFT JOIN.',
              'Oracle still supports (+) for backward compatibility, but ANSI JOIN syntax (INNER JOIN, LEFT JOIN, RIGHT JOIN, FULL OUTER JOIN) should be used for all new code because it separates join conditions from filter predicates and supports FULL OUTER JOIN directly.',
            ],
            codeBlocks: [
              {
                title: 'Side-by-side: Legacy (+) vs. ANSI LEFT JOIN',
                language: 'sql',
                code: `-- Legacy Oracle outer join syntax (avoid in new code)
SELECT c.full_name, o.order_id, o.total_amount
FROM customers c, orders o
WHERE c.customer_id = o.customer_id(+)
  AND o.status(+) = 'DELIVERED';

-- Modern ANSI equivalent (clear and portable!)
SELECT c.full_name, o.order_id, o.total_amount
FROM customers c
LEFT JOIN orders o
  ON c.customer_id = o.customer_id
 AND o.status = 'DELIVERED'
ORDER BY c.full_name;`,
                explanation: 'Shows that (+) must be placed on EVERY column condition of the optional table in legacy syntax—whereas ANSI cleanly puts optional filters in the ON clause.',
                runnable: true,
                expectedOutput: `FULL_NAME        ORDER_ID TOTAL_AMOUNT
---------------- -------- ------------
Anil Sharma          1001        42.50
Elena Park         (null)       (null)
Maya Kapoor          1003        64.90`,
              },
            ],
          },
          {
            heading: 'The Classic Outer-Join-Becomes-Inner-Join Bug',
            body: [
              'If you omit (+) from AND o.status = \'DELIVERED\' in legacy syntax—or accidentally move it from ON to WHERE in ANSI syntax—rows without a matching order have o.status = NULL. Since NULL = \'DELIVERED\' is UNKNOWN, Oracle silently drops them, turning your LEFT JOIN into an INNER JOIN!',
              'In addition, legacy (+) syntax cannot perform a FULL OUTER JOIN without a clumsy UNION, and cannot use OR or IN cleanly with outer-joined columns.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Rules of the (+) Operator',
              text: 'You can never put (+) on both sides of the same join predicate (ORA-01468). Always write ANSI FULL OUTER JOIN instead.',
            },
          },
          {
            heading: 'Semi-Joins & Anti-Joins with EXISTS / NOT EXISTS',
            body: [
              'When you only want to check whether a customer has placed at least one order—without duplicating customer rows for each order—use EXISTS instead of JOIN + DISTINCT. Oracle stops scanning as soon as it finds the first matching order.',
              'Similarly, NOT EXISTS safely finds ByteBite customers who have never ordered, even if nullable columns exist.',
            ],
            codeBlocks: [
              {
                title: 'Find customers with zero orders using NOT EXISTS',
                language: 'sql',
                code: `SELECT c.customer_id, c.full_name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1
  FROM orders o
  WHERE o.customer_id = c.customer_id
);`,
                explanation: 'Anti-join that avoids row duplication and handles NULLs safely.',
                runnable: true,
                expectedOutput: `CUSTOMER_ID FULL_NAME
----------- ----------------
        106 Elena Park`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which ANSI join is equivalent to WHERE c.customer_id = o.customer_id(+) in Oracle?',
          options: [
            'customers c RIGHT JOIN orders o ON c.customer_id = o.customer_id',
            'customers c LEFT JOIN orders o ON c.customer_id = o.customer_id',
            'customers c FULL OUTER JOIN orders o ON c.customer_id = o.customer_id',
            'customers c INNER JOIN orders o ON c.customer_id = o.customer_id',
          ],
          answer: 'customers c LEFT JOIN orders o ON c.customer_id = o.customer_id',
          explanation:
            'The (+) goes on the optional (NULL-padded) table. Since (+) is on orders (o), all customers (c) are preserved—making it a LEFT JOIN.',
        },
        toolbox: ['ANSI LEFT/FULL JOIN', 'Legacy (+) Syntax', 'ON vs WHERE Trap', 'EXISTS / NOT EXISTS'],
      },
      {
        id: 'oracle-groupby-rollup-cube',
        title: 'GROUP BY, HAVING, ROLLUP, CUBE & GROUPING SETS',
        subtitle: 'Generate executive subtotals and cross-tabs in a single SQL pass',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s CFO wanted one dashboard table showing revenue by city and cuisine, subtotals per city, subtotals per cuisine, and a grand total. Instead of chaining four UNION ALL queries, Oracle’s CUBE and GROUPING() functions computed everything in one scan.',
        sections: [
          {
            heading: 'GROUP BY & HAVING Fundamentals',
            body: [
              'Every non-aggregated column in SELECT must appear in GROUP BY—Oracle strictly enforces this and throws ORA-00979: not a GROUP BY expression if you forget. Use WHERE to filter individual rows before grouping, and HAVING to filter aggregated buckets afterward.',
              'Remember that COUNT(*) counts all rows including NULLs, while COUNT(coupon_code) counts only non-NULL coupon codes.',
            ],
            codeBlocks: [
              {
                title: 'City revenue summary with HAVING filter',
                language: 'sql',
                code: `SELECT r.city,
       COUNT(o.order_id) AS order_count,
       SUM(o.total_amount) AS revenue
FROM orders o
JOIN restaurants r ON r.restaurant_id = o.restaurant_id
WHERE o.status = 'DELIVERED'
GROUP BY r.city
HAVING SUM(o.total_amount) > 500
ORDER BY revenue DESC;`,
                explanation: 'Filters out cancelled orders early with WHERE, aggregates per city, then filters high-revenue cities with HAVING.',
              },
            ],
          },
          {
            heading: 'Subtotals & Grand Totals with ROLLUP and CUBE',
            body: [
              'ROLLUP(a, b) produces hierarchical subtotals from right to left: (a, b), (a), and () grand total—perfect for year → month → day revenue reports.',
              'CUBE(a, b) computes EVERY possible combination: (a, b), (a), (b), and () grand total. Use GROUPING(col) = 1 to distinguish a real subtotal NULL from an actual missing city value in your source table!',
            ],
            codeBlocks: [
              {
                title: 'Cross-tab revenue by city and cuisine with ROLLUP + GROUPING()',
                language: 'sql',
                code: `SELECT CASE WHEN GROUPING(r.city) = 1 THEN 'ALL CITIES' ELSE r.city END AS city,
       CASE WHEN GROUPING(r.cuisine_type) = 1 THEN 'SUBTOTAL' ELSE r.cuisine_type END AS cuisine,
       SUM(o.total_amount) AS total_revenue
FROM orders o
JOIN restaurants r ON r.restaurant_id = o.restaurant_id
GROUP BY ROLLUP(r.city, r.cuisine_type)
ORDER BY r.city, GROUPING(r.cuisine_type), r.cuisine_type;`,
                explanation: 'Computes detail rows, city subtotals, and a grand total in a single pass while labeling subtotal rows cleanly using GROUPING().',
                runnable: true,
                expectedOutput: `CITY        CUISINE    TOTAL_REVENUE
----------- ---------- -------------
Austin      BBQ               420.00
Austin      Tacos             310.50
Austin      SUBTOTAL          730.50
Chicago     Pizza             590.00
Chicago     SUBTOTAL          590.00
ALL CITIES  SUBTOTAL         1320.50`,
              },
            ],
          },
          {
            heading: 'Selective Combinations with GROUPING SETS',
            body: [
              'When CUBE generates too many combinations you do not need, GROUPING SETS lets you list the exact groupings you want—such as GROUPING SETS ((city), (cuisine_type), ()).',
              'Under the hood, Oracle optimizes GROUPING SETS using TEMP tables or SORT GROUP BY passes that scan the base fact table far fewer times than manual UNION ALL queries.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'GROUPING_ID() for Multi-Column Labels',
              text: 'If you roll up three or more columns, GROUPING_ID(a, b, c) returns a single integer bitmask identifying the exact subtotal level—much cleaner than nested CASE statements.',
            },
          },
        ],
        exercise: {
          prompt: 'Which grouping combinations does GROUP BY ROLLUP(city, cuisine) produce?',
          options: [
            '(city, cuisine), (city), and ()',
            '(city, cuisine), (city), (cuisine), and ()',
            'Only (city) and (cuisine)',
            'Only (city, cuisine) and ()',
          ],
          answer: '(city, cuisine), (city), and ()',
          explanation:
            'ROLLUP moves right-to-left hierarchically: (city, cuisine), then (city), then the grand total (). CUBE adds the missing (cuisine) combination.',
        },
        toolbox: ['GROUP BY / HAVING', 'ROLLUP', 'CUBE', 'GROUPING SETS', 'GROUPING()'],
      },
      {
        id: 'oracle-connect-by-recursive',
        title: 'Hierarchical Queries: CONNECT BY vs. Recursive WITH',
        subtitle: 'Walk restaurant category trees and org charts natively in Oracle SQL',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite stores menu categories as a self-referencing tree (Food → Italian → Pizza → Wood-Fired). To render breadcrumb menus and compute depth, Oracle engineers have two great tools: the classic CONNECT BY syntax and ANSI recursive WITH.',
        sections: [
          {
            heading: 'Classic Oracle Hierarchical Syntax: START WITH / CONNECT BY',
            body: [
              'Oracle pioneered native tree traversal decades before ANSI SQL added recursive CTEs. START WITH picks the root rows, CONNECT BY PRIOR defines the parent-to-child link, LEVEL gives the tree depth starting at 1, and SYS_CONNECT_BY_PATH builds instant breadcrumb strings.',
              'Remember the golden mnemonic for PRIOR: place PRIOR on the PARENT side when walking top-down (PRIOR category_id = parent_category_id).',
            ],
            codeBlocks: [
              {
                title: 'Walk the ByteBite category tree with CONNECT BY',
                language: 'sql',
                code: `SELECT category_id,
       LPAD(' ', (LEVEL - 1) * 2) || name AS indented_name,
       LEVEL AS depth,
       SYS_CONNECT_BY_PATH(name, ' > ') AS breadcrumb
FROM menu_categories
START WITH parent_category_id IS NULL
CONNECT BY NOCYCLE PRIOR category_id = parent_category_id
ORDER SIBLINGS BY name;`,
                explanation: 'Traverses from root categories downward, prevents infinite loops with NOCYCLE, and preserves parent-child grouping via ORDER SIBLINGS BY.',
                runnable: true,
                expectedOutput: `CATEGORY_ID INDENTED_NAME   DEPTH BREADCRUMB
----------- --------------- ----- ------------------------------
          1 Food                1  > Food
          2   Italian           2  > Food > Italian
          3     Pizza           3  > Food > Italian > Pizza
          4   Mexican           2  > Food > Mexican`,
              },
            ],
          },
          {
            heading: 'Modern Portable Alternative: Recursive WITH (CTE)',
            body: [
              'Since Oracle 11gR2+, ANSI recursive subquery factoring (WITH tree (...) AS (... UNION ALL ...)) provides portable tree traversal that runs identically on Oracle, PostgreSQL, and MySQL 8+.',
              'You explicitly name the anchor query (roots), UNION ALL the recursive join step, and compute depth or path strings with standard SQL expressions.',
            ],
            codeBlocks: [
              {
                title: 'Same category tree using ANSI recursive WITH',
                language: 'sql',
                code: `WITH category_tree (category_id, name, depth, breadcrumb) AS (
  SELECT category_id, name, 1, name
  FROM menu_categories
  WHERE parent_category_id IS NULL
  UNION ALL
  SELECT c.category_id,
         c.name,
         t.depth + 1,
         t.breadcrumb || ' > ' || c.name
  FROM menu_categories c
  JOIN category_tree t ON c.parent_category_id = t.category_id
)
SEARCH DEPTH FIRST BY name SET ord
SELECT category_id,
       LPAD(' ', (depth - 1) * 2) || name AS indented_name,
       depth,
       breadcrumb
FROM category_tree
ORDER BY ord;`,
                explanation: 'Produces the exact same depth-first tree using portable ANSI recursive WITH plus Oracle’s SEARCH DEPTH FIRST helper.',
              },
            ],
          },
          {
            heading: 'When to Pick Each Approach',
            body: [
              'CONNECT BY is ultra-concise and shines for quick ad-hoc DBA scripts or existing Oracle codebases using CONNECT_BY_ISLEAF, CONNECT_BY_ROOT, and ORDER SIBLINGS BY.',
              'Recursive WITH is better for cross-database teams, complex aggregations along a path, and cycle detection via Oracle’s CYCLE clause.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Use Plain ORDER BY on CONNECT BY',
              text: 'A normal ORDER BY destroys the parent-child tree order. Always use ORDER SIBLINGS BY to sort children within each parent branch.',
            },
          },
        ],
        exercise: {
          prompt: 'Which clause keeps children grouped under their parents while sorting alphabetically in a CONNECT BY query?',
          options: ['GROUP BY SIBLINGS', 'ORDER SIBLINGS BY', 'SORT BY LEVEL', 'PARTITION BY PARENT'],
          answer: 'ORDER SIBLINGS BY',
          explanation:
            'ORDER SIBLINGS BY sorts rows that share the same parent without breaking the hierarchical tree structure.',
        },
        toolbox: ['CONNECT BY PRIOR', 'START WITH', 'LEVEL', 'SYS_CONNECT_BY_PATH', 'Recursive WITH'],
      },
    ],
  },
  {
    id: 'oracle-ch6-functions-json',
    track: 'oracle',
    numberLabel: 'Lesson 6',
    title: 'Built-in Functions & JSON',
    tagline: 'Handle NULLs elegantly, aggregate strings with LISTAGG, and query JSON natively.',
    summary:
      'Master NVL/NVL2/NULLIF/COALESCE and DECODE vs CASE, format dates safely with TO_CHAR/TO_DATE/TRUNC/ADD_MONTHS, concatenate groups with LISTAGG, and query JSON with Oracle 19c/23ai SQL/JSON functions.',
    topics: [
      {
        id: 'oracle-nvl-decode-case',
        title: 'NVL, NVL2, NULLIF, COALESCE & DECODE vs. CASE',
        subtitle: 'Clean NULL handling and avoiding NVL’s hidden eager-evaluation trap',
        readTimeMinutes: 6,
        storyHook:
          'A ByteBite dashboard suddenly spiked in CPU whenever promo discounts were missing. The culprit? NVL(cached_discount, expensive_lookup(order_id))—which ran the slow lookup function even when cached_discount was NOT NULL!',
        sections: [
          {
            heading: 'NVL, NVL2, NULLIF & COALESCE Compared',
            body: [
              'NVL(expr1, expr2) replaces NULL with a fallback value, but it ALWAYS evaluates both arguments—even when expr1 is non-NULL! COALESCE(expr1, expr2, ...) is ANSI-standard, accepts any number of arguments, and short-circuits immediately on the first non-NULL value.',
              'NVL2(expr, if_not_null, if_null) acts like a compact 3-way NULL ternary, while NULLIF(a, b) returns NULL when a = b (perfect for preventing ORA-01476 divide-by-zero errors!).',
            ],
            tablePreview: {
              title: 'Oracle NULL-Handling Functions',
              columns: ['Function', 'Behavior', 'Short-Circuits?'],
              rows: [
                ['NVL(a, b)', 'Returns b if a IS NULL, else a', 'No (evaluates both)'],
                ['COALESCE(a, b, c)', 'Returns first non-NULL argument', 'Yes (ANSI standard)'],
                ['NVL2(a, x, y)', 'Returns x if a NOT NULL, else y', 'No'],
                ['NULLIF(a, b)', 'Returns NULL if a = b, else a', 'Yes (stops div/0)'],
              ],
              caption: 'Prefer COALESCE over NVL when the fallback expression is expensive or contains a subquery.',
            },
          },
          {
            heading: 'DECODE (Oracle Legacy) vs. CASE (Modern ANSI)',
            body: [
              'DECODE is Oracle’s classic equality-only switch statement (unique feature: it considers NULL equal to NULL!). However, it quickly becomes unreadable when nested and cannot express range checks like total_amount >= 100.',
              'Searched CASE expressions are self-documenting, portable across every database, and support arbitrary boolean logic cleanly.',
            ],
            codeBlocks: [
              {
                title: 'NULL safety and readable status labels with COALESCE & CASE',
                language: 'sql',
                code: `SELECT order_id,
       COALESCE(coupon_code, 'NONE') AS applied_coupon,
       NVL2(delivered_at, 'Completed', 'In Progress') AS progress,
       ROUND(discount_amount / NULLIF(total_amount, 0) * 100, 1) AS discount_pct,
       DECODE(status,
         'PLACED', 'New',
         'PREPARING', 'Kitchen',
         'DELIVERED', 'Done',
         'Other') AS short_status,
       CASE
         WHEN total_amount >= 100 THEN 'VIP'
         WHEN total_amount >= 40  THEN 'Standard'
         ELSE 'Small'
       END AS order_tier
FROM orders
FETCH FIRST 3 ROWS ONLY;`,
                explanation: 'Combines NULL-safe division (NULLIF), short-circuit fallback (COALESCE), legacy DECODE, and modern range-based CASE.',
                runnable: true,
                expectedOutput: `  ORDER_ID APPLIED_COUPON PROGRESS    DISCOUNT_PCT SHORT_STATUS ORDER_TIER
---------- -------------- ----------- ------------ ------------ ----------
      1001 NONE           Completed              0 Done         Standard
      1002 SAVE10         In Progress         15.5 Kitchen      Small
      1003 BITE25         Completed           20.0 Done         Standard`,
              },
            ],
          },
          {
            heading: 'Remember Data Type Consistency',
            body: [
              'All return branches of NVL, COALESCE, DECODE, and CASE must share compatible data types. Mixing a NUMBER branch with a VARCHAR2 branch throws ORA-00932: inconsistent datatypes.',
              'If you want COALESCE to return \'N/A\' for a missing numeric rating, wrap the number in TO_CHAR(rating) first.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'DECODE’s One Superpower',
              text: 'DECODE(a, b, 1, 0) treats NULL = NULL as a match—making it a super terse null-safe equality check in legacy Oracle SQL!',
            },
          },
        ],
        exercise: {
          prompt: 'Which function avoids calling an expensive fallback subquery when the first argument is NOT NULL?',
          options: ['NVL', 'COALESCE', 'NVL2', 'DECODE'],
          answer: 'COALESCE',
          explanation:
            'COALESCE uses short-circuit evaluation and stops as soon as it finds the first non-NULL expression, whereas NVL always evaluates both arguments.',
        },
        toolbox: ['NVL vs COALESCE', 'NVL2', 'NULLIF (div/0)', 'DECODE', 'CASE WHEN'],
      },
      {
        id: 'oracle-string-date-listagg',
        title: 'TO_CHAR, TO_DATE, TRUNC, ADD_MONTHS & LISTAGG',
        subtitle: 'Format dates accurately and roll row lists into comma-separated strings',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite’s dispatch UI needed one compact row per order showing "Margherita Pizza, Garlic Knots, Soda" instead of three separate rows, Oracle’s LISTAGG ... WITHIN GROUP solved it cleanly—without hitting ORA-01489 overflow.',
        sections: [
          {
            heading: 'TO_CHAR, TO_DATE & Calendar Arithmetic',
            body: [
              'Oracle’s TO_CHAR converts dates and numbers into formatted display strings, while TO_DATE parses text strictly into a DATE using an explicit format mask—never rely on the session’s NLS_DATE_FORMAT! Remember Oracle uses MI for minutes (not MM, which is month) and HH24 for 24-hour clocks.',
              'Use TRUNC(dt) to strip time down to midnight, TRUNC(dt, \'MM\') to snap to the first day of the month, and ADD_MONTHS(dt, n) for safe month arithmetic (automatically handling Feb 28/29 and 30/31-day months!).',
            ],
            codeBlocks: [
              {
                title: 'Format, parse, truncate, and shift Oracle dates safely',
                language: 'sql',
                code: `SELECT TO_CHAR(SYSDATE, 'YYYY-MM-DD HH24:MI:SS') AS iso_now,
       TO_DATE('2026-05-15 18:30', 'YYYY-MM-DD HH24:MI') AS parsed_dt,
       TRUNC(SYSDATE, 'MM') AS month_start,
       ADD_MONTHS(DATE '2026-01-31', 1) AS next_month_end
FROM dual;`,
                explanation: 'Notice HH24:MI (MI = minutes!) and how ADD_MONTHS cleanly clamps Jan 31 + 1 month to Feb 28, 2026.',
                runnable: true,
                expectedOutput: `ISO_NOW             PARSED_DT           MONTH_START         NEXT_MONTH_END
------------------- ------------------- ------------------- -------------------
2026-05-01 14:22:08 2026-05-15 18:30:00 2026-05-01 00:00:00 2026-02-28 00:00:00`,
              },
            ],
          },
          {
            heading: 'String Aggregation with LISTAGG ... WITHIN GROUP',
            body: [
              'LISTAGG turns multiple child rows into one ordered delimiter-separated string per group. In Oracle 19c+, you can add DISTINCT directly inside LISTAGG and guard against the 4,000-byte VARCHAR2 ceiling using ON OVERFLOW TRUNCATE.',
              'Without ON OVERFLOW TRUNCATE, a huge catering order with 300 menu items will crash the entire query with ORA-01489: result of string concatenation is too long.',
            ],
            codeBlocks: [
              {
                title: 'Summarize ByteBite order items safely with LISTAGG',
                language: 'sql',
                code: `SELECT oi.order_id,
       LISTAGG(DISTINCT m.item_name, ', ' ON OVERFLOW TRUNCATE '...')
         WITHIN GROUP (ORDER BY m.item_name) AS items_summary
FROM order_items oi
JOIN menu_items m ON m.item_id = oi.item_id
GROUP BY oi.order_id
FETCH FIRST 3 ROWS ONLY;`,
                explanation: 'Deduplicates items, sorts them alphabetically inside each order, and gracefully truncates if an order exceeds 4,000 bytes.',
                runnable: true,
                expectedOutput: `  ORDER_ID ITEMS_SUMMARY
---------- --------------------------------------------
      1001 Garlic Knots, Margherita Pizza, Soda
      1002 Spicy Ramen, Vegetarian Gyoza
      1003 Caesar Salad, Pepperoni Pizza`,
              },
            ],
          },
          {
            heading: 'Formatting Numbers for Invoices with TO_CHAR',
            body: [
              'For currency reports, TO_CHAR(total_amount, \'FM$999,990.00\') formats values with commas and two decimals while FM (fill mode) trims Oracle’s default leading alignment spaces.',
              'Also remember: always keep columns numeric in SQL calculations and apply TO_CHAR only at the final presentation layer.',
            ],
            callout: {
              type: 'watch-out',
              title: 'MM vs. MI Format Mask Bug',
              text: 'Writing TO_CHAR(created_at, \'HH24:MM\') prints the MONTH number where minutes belong! Always use MI for minutes.',
            },
          },
        ],
        exercise: {
          prompt: 'Which clause prevents ORA-01489 when LISTAGG exceeds 4,000 bytes in Oracle 19c/23ai?',
          options: [
            'LIMIT 4000',
            'ON OVERFLOW TRUNCATE',
            'WITH CLOB FALLBACK',
            'MAX_BYTES 4000',
          ],
          answer: 'ON OVERFLOW TRUNCATE',
          explanation:
            'Adding ON OVERFLOW TRUNCATE (optionally with a suffix like \'...\') prevents ORA-01489 by trimming oversized concatenated strings gracefully.',
        },
        toolbox: ['TO_CHAR / TO_DATE', 'HH24:MI vs MM', 'TRUNC(dt)', 'ADD_MONTHS', 'LISTAGG ... ON OVERFLOW TRUNCATE'],
      },
      {
        id: 'oracle-json-sql',
        title: 'SQL/JSON Functions & Oracle 23ai Native JSON Type',
        subtitle: 'Extract scalars, shred arrays into rows, and build JSON directly from tables',
        readTimeMinutes: 7,
        storyHook:
          'Modern ByteBite orders carry flexible delivery metadata—gate codes, allergen tags, contactless drop-off preferences—stored as JSON. Oracle 19c/23ai lets you query, index, and transform JSON right inside standard SQL with zero external ETL.',
        sections: [
          {
            heading: 'Oracle 23ai Native JSON Type vs. 19c Storage',
            body: [
              'In Oracle 19c, teams stored JSON inside VARCHAR2, CLOB, or BLOB columns protected by a CHECK (col IS JSON) constraint. Starting in 21c and supercharged in Oracle 23ai, the native JSON data type stores documents in OSON—an optimized binary format that supports fast partial updates and direct dot-notation navigation without re-parsing text.',
              'Oracle 23ai also offers JSON-Relational Duality Views, letting REST APIs read/write normalized tables (orders + order_items) as single JSON documents automatically.',
            ],
            codeBlocks: [
              {
                title: 'Store and extract JSON fields using JSON_VALUE and JSON_QUERY',
                language: 'sql',
                code: `-- JSON_VALUE extracts a single scalar (string, number, boolean)
-- JSON_QUERY extracts a JSON object or array fragment
SELECT o.order_id,
       JSON_VALUE(o.delivery_meta, '$.gate_code') AS gate_code,
       JSON_VALUE(o.delivery_meta, '$.tip_pct' RETURNING NUMBER) AS tip_pct,
       JSON_QUERY(o.delivery_meta, '$.allergens') AS allergens_json
FROM orders o
WHERE o.delivery_meta IS JSON;`,
                explanation: 'Pulls typed scalar fields with JSON_VALUE (using RETURNING NUMBER) and preserves nested arrays/objects with JSON_QUERY.',
                runnable: true,
                expectedOutput: `  ORDER_ID GATE_CODE    TIP_PCT ALLERGENS_JSON
---------- --------- ---------- --------------------
      1001 #4821             18 ["peanuts","dairy"]
      1002 (null)            15 []`,
              },
            ],
          },
          {
            heading: 'Shredding JSON Arrays into Rows with JSON_TABLE',
            body: [
              'When analytics teams need to aggregate allergen tags or nested line items stored inside a JSON array, JSON_TABLE projects the JSON document into a virtual relational table you can JOIN, GROUP BY, and filter like any normal table.',
              'Always include ERROR ON ERROR during testing or NULL ON ERROR (default) in resilient reporting pipelines.',
            ],
            codeBlocks: [
              {
                title: 'Flatten JSON arrays into rows with JSON_TABLE and build JSON with JSON_OBJECT',
                language: 'sql',
                code: `-- Shred allergens array into individual rows
SELECT o.order_id, jt.allergen
FROM orders o,
     JSON_TABLE(o.delivery_meta, '$.allergens[*]'
       COLUMNS (
         allergen VARCHAR2(40) PATH '$'
       )
     ) jt;

-- Build a JSON payload straight from relational columns
SELECT JSON_OBJECT(
         'orderId' VALUE o.order_id,
         'status'  VALUE o.status,
         'total'   VALUE o.total_amount
       ) AS order_payload
FROM orders o
FETCH FIRST 2 ROWS ONLY;`,
                explanation: 'Demonstrates bidirectional JSON-relational queries: shredding arrays via JSON_TABLE and emitting API-ready JSON via JSON_OBJECT.',
                runnable: true,
                expectedOutput: `  ORDER_ID ALLERGEN
---------- ----------
      1001 peanuts
      1001 dairy

ORDER_PAYLOAD
--------------------------------------------------
{"orderId":1001,"status":"DELIVERED","total":42.5}
{"orderId":1002,"status":"PREPARING","total":28}`,
              },
            ],
          },
          {
            heading: 'Indexing JSON Paths for Production Speed',
            body: [
              'Full-scanning millions of order payloads to inspect $.gate_code or $.city gets slow quickly. You can create a B-Tree function-based index on JSON_VALUE(delivery_meta, \'$.city\') or a JSON Search Index for ad-hoc full-document queries.',
              'In Oracle 23ai, multivalue functional indexes even accelerate searches inside JSON arrays like $.allergens[*].',
            ],
            callout: {
              type: 'brain-tip',
              title: 'JSON_VALUE vs. JSON_QUERY Quick Rule',
              text: 'Need ONE plain value (text/number)? Use JSON_VALUE. Need a JSON fragment ({...} or [...])? Use JSON_QUERY. Need MULTIPLE relational rows? Use JSON_TABLE.',
            },
          },
        ],
        exercise: {
          prompt: 'Which SQL/JSON function turns a JSON array inside a column into multiple relational rows?',
          options: ['JSON_VALUE', 'JSON_QUERY', 'JSON_TABLE', 'JSON_OBJECT'],
          answer: 'JSON_TABLE',
          explanation:
            'JSON_TABLE projects JSON objects and arrays into virtual relational rows and typed columns that can be joined and grouped like any table.',
        },
        toolbox: ['JSON_VALUE', 'JSON_QUERY', 'JSON_TABLE', 'JSON_OBJECT', 'Oracle 23ai OSON JSON'],
      },
    ],
  },
];
