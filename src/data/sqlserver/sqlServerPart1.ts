import type { Chapter } from '../../types/curriculum';

export const sqlServerPart1Chapters: Chapter[] = [
  {
    id: 'mssql-ch1-intro',
    track: 'sqlserver',
    numberLabel: 'Lesson 1',
    title: 'Intro to SQL Server & Architecture',
    tagline: 'Meet Microsoft SQL Server 2019/2022—the T-SQL enterprise engine behind Windows, Linux, and Azure workloads.',
    summary:
      'Compare SQL Server against PostgreSQL, MySQL, and Oracle on port 1433, inspect MDF/NDF/LDF storage files, master SSMS, Azure Data Studio, sqlcmd, and the GO batch separator, and map SQLOS, the Buffer Pool, tempdb, and editions.',
    topics: [
      {
        id: 'mssql-vs-big4',
        title: 'SQL Server vs. PostgreSQL, MySQL & Oracle (and MDF/NDF/LDF Files)',
        subtitle: 'Port 1433, TDS protocol, default dbo schema, and physical file layout',
        readTimeMinutes: 7,
        visualId: 'mssql-4way',
        storyHook:
          'When ByteBite acquired a regional restaurant chain running its point-of-sale back office on Microsoft SQL Server 2022, the data team plugged in on TCP port 1433 and immediately noticed unfamiliar terms: dbo schemas, MDF primary data files, LDF transaction logs, and square-bracket identifiers.',
        sections: [
          {
            heading: 'Where SQL Server Sits Among the Big Four RDBMS Engines',
            body: [
              'SQL Server communicates over the Tabular Data Stream (TDS) protocol on default TCP port 1433. Unlike PostgreSQL (one database per logical catalog with isolated connections) or Oracle (schema equals user inside a CDB/PDB), a single SQL Server instance hosts multiple independent databases—such as ByteBite, ByteBiteAudit, and master—and you can query across them in one statement using three-part naming: database.schema.table.',
              'Inside each database, schemas act as logical security namespaces independent of user accounts. Every new database ships with the default dbo (database owner) schema, so ByteBite’s core tables live at ByteBite.dbo.customers, ByteBite.dbo.restaurants, ByteBite.dbo.menu_items, ByteBite.dbo.orders, and ByteBite.dbo.order_items.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Brackets vs. Double Quotes',
              text: 'PostgreSQL and Oracle quote identifiers with "double quotes", MySQL uses `backticks`, and T-SQL uses [square brackets] (e.g., [orders] or [Order Date]). SQL Server also accepts double quotes when QUOTED_IDENTIFIER is ON, which is the default.',
            },
            tablePreview: {
              title: 'Big Four RDBMS Comparison for ByteBite Engineers',
              columns: ['Dimension', 'SQL Server 2019/2022', 'PostgreSQL 16', 'MySQL 8.x', 'Oracle 19c/23ai'],
              rows: [
                ['Default Port', '1433 (TDS)', '5432', '3306', '1521 (TNS)'],
                ['Procedural Dialect', 'T-SQL', 'PL/pgSQL', 'MySQL Routines', 'PL/SQL + Packages'],
                ['Default Collation', 'Case-insensitive (CI_AS)', 'Case-sensitive', 'Case-insensitive (ci)', 'Case-sensitive'],
                ['DDL Transactions', 'Fully transactional DDL', 'Fully transactional DDL', 'Implicit COMMIT', 'Implicit COMMIT'],
                ['Cross-DB Queries', 'Native 3-part naming', 'Requires FDW/dblink', 'Native schema.table', 'Requires DB Link'],
              ],
              caption: 'Key dialect and architectural differences you encounter when migrating ByteBite queries across engines.',
            },
          },
          {
            heading: 'Physical Storage: MDF, NDF, and LDF Files',
            body: [
              'Every SQL Server database is physically backed by at least two OS files organized into filegroups. The primary data file (.mdf) holds system catalog metadata, startup pointers, and user tables by default. Secondary data files (.ndf) let DBAs stripe large tables like dbo.orders across separate NVMe drives or isolate historical partitions on cheaper storage.',
              'The transaction log file (.ldf) records every modification sequentially in a write-ahead log (WAL) before dirty pages are flushed from memory to disk. During recovery after a crash, SQL Server reads the LDF to roll forward committed transactions and roll back uncommitted ones.',
            ],
            codeBlocks: [
              {
                title: 'Inspect ByteBite database files and filegroups',
                language: 'sql',
                code: `USE ByteBite;
GO

SELECT
    df.name AS logical_name,
    df.type_desc AS file_type,
    fg.name AS filegroup_name,
    CAST(df.size * 8.0 / 1024 AS DECIMAL(10, 2)) AS size_mb,
    df.physical_name
FROM sys.database_files AS df
LEFT JOIN sys.filegroups AS fg
    ON df.data_space_id = fg.data_space_id
ORDER BY df.file_id;`,
                explanation: 'Queries sys.database_files to inspect logical names, MDF/NDF/LDF file types, filegroups, and current sizes (SQL Server pages are 8 KB each).',
                runnable: true,
                expectedOutput: `logical_name      file_type  filegroup_name  size_mb  physical_name
----------------  ---------  --------------  -------  -----------------------------------------
ByteBite          ROWS       PRIMARY         256.00   /var/opt/mssql/data/ByteBite.mdf
ByteBite_log      LOG        NULL            128.00   /var/opt/mssql/data/ByteBite_log.ldf
ByteBite_orders   ROWS       ORDERS_FG       512.00   /var/opt/mssql/data/ByteBite_orders.ndf`,
              },
            ],
          },
          {
            heading: 'Transactional DDL and Recovery Models',
            body: [
              'One huge advantage SQL Server shares with PostgreSQL is transactional DDL: you can run ALTER TABLE, CREATE INDEX, or DROP TABLE inside BEGIN TRANSACTION and safely ROLLBACK if a migration script fails halfway through. Only a few operations (like creating/dropping databases or changing recovery models) cannot run inside a user transaction.',
              'Your LDF growth behavior depends on the database recovery model. FULL recovery keeps every log record until you run BACKUP LOG, enabling point-in-time restore to the exact second a bad DELETE hit ByteBite. SIMPLE recovery automatically truncates inactive log space after checkpoints, making it convenient for dev environments but preventing point-in-time recovery.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Shrink the LDF on a Schedule',
              text: 'If ByteBite’s LDF fills up in FULL recovery mode, take a transaction log backup—do not run DBCC SHRINKFILE in a nightly job. Repeated shrinking fragments internal virtual log files (VLFs) and stalls writes during auto-growth.',
            },
          },
        ],
        exercise: {
          prompt: 'Which SQL Server physical file stores the sequential write-ahead log required for crash recovery and point-in-time restore?',
          options: [
            'The .mdf primary data file',
            'The .ndf secondary data file',
            'The .ldf transaction log file',
            'The .bak differential manifest file',
          ],
          answer: 'The .ldf transaction log file',
          explanation:
            'The .ldf file holds the transaction log. SQL Server writes log records sequentially before modifying data pages so committed changes can be rolled forward and uncommitted changes rolled back.',
        },
        toolbox: ['Port 1433 (TDS)', 'dbo Schema', 'MDF / NDF / LDF', 'sys.database_files', 'Transactional DDL'],
      },
      {
        id: 'mssql-ssms-ads-tools',
        title: 'SSMS, Azure Data Studio, sqlcmd & the GO Batch Separator',
        subtitle: 'Choosing the right client tool and understanding client-side batches',
        readTimeMinutes: 6,
        storyHook:
          'A ByteBite engineer pasted a migration script containing CREATE TABLE, CREATE VIEW, and DECLARE @x INT into Python pyodbc and got a syntax error on line 4: "Incorrect syntax near \'GO\'." That was the day they learned GO is not actually a T-SQL statement.',
        sections: [
          {
            heading: 'SSMS vs. Azure Data Studio vs. sqlcmd',
            body: [
              'SQL Server Management Studio (SSMS) is the classic Windows-only flagship IDE for DBAs and T-SQL developers. It includes Object Explorer, graphical Actual Execution Plans, SQL Server Agent job management, Extended Events viewers, and Query Store dashboards.',
              'For macOS, Linux, and cross-platform engineering teams, the VS Code MSSQL extension and Azure Data Studio offer fast query editing, IntelliSense, and Jupyter-style SQL notebooks. For CI/CD pipelines, Docker containers, and headless bastion hosts, sqlcmd is the lightweight CLI that executes .sql files directly against port 1433.',
            ],
            codeBlocks: [
              {
                title: 'Run a ByteBite schema check with sqlcmd',
                language: 'bash',
                code: `sqlcmd -S localhost,1433 -U sa -P "$MSSQL_SA_PASSWORD" -d ByteBite -C \\
  -Q "SELECT COUNT(*) AS restaurant_count FROM dbo.restaurants;"`,
                explanation: 'Connects with sqlcmd to ByteBite on port 1433, trusts the self-signed container certificate (-C), and executes a single query.',
                runnable: false,
                expectedOutput: `restaurant_count
----------------
              42

(1 rows affected)`,
              },
            ],
          },
          {
            heading: 'GO Is a Client-Side Batch Separator, Not T-SQL',
            body: [
              'Tools like SSMS, Azure Data Studio, and sqlcmd split your script into separate batches every time they encounter GO on its own line, then send each batch over TDS to SQL Server one at a time. The SQL Server engine itself does not recognize GO—which is why application drivers like pyodbc, JDBC, and node-mssql throw a syntax error if you include it.',
              'Batches matter for two practical reasons: (1) local variables declared with DECLARE @var only live inside a single batch and disappear after GO, and (2) statements like CREATE VIEW, CREATE PROCEDURE, and CREATE TRIGGER must be the first statement in their batch, so you separate them with GO.',
            ],
            codeBlocks: [
              {
                title: 'Batch boundaries and repeat count with GO n',
                language: 'sql',
                code: `DECLARE @city VARCHAR(50) = 'Austin';
SELECT COUNT(*) AS austin_customers FROM dbo.customers WHERE city = @city;
GO

-- @city is now out of scope in this new batch!
-- GO 3 executes the preceding INSERT batch three times in a row:
INSERT INTO dbo.restaurants (name, city, cuisine_type)
VALUES ('Test Kitchen', 'Austin', 'Fusion');
GO 3`,
                explanation: 'Demonstrates how GO terminates variable scope and how appending an integer (GO 3) instructs the client tool to repeat a batch.',
                runnable: true,
                expectedOutput: `austin_customers
----------------
              18

(1 row affected)
(1 row affected)
(1 row affected)`,
              },
            ],
          },
          {
            heading: 'Essential SSMS Shortcuts and Safety Checks',
            body: [
              'In SSMS, F5 (or Ctrl+E) executes the highlighted text—or the entire script if nothing is selected. Ctrl+M enables Include Actual Execution Plan so you can inspect Index Scans versus Index Seeks right alongside your result grid. Ctrl+L displays the Estimated Execution Plan without running the query.',
              'When scripting deployments, always add SET NOCOUNT ON; inside stored procedures to suppress noisy "(1 row affected)" TDS messages, and wrap multi-batch scripts in sqlcmd mode with :ON ERROR EXIT so a failed CREATE TABLE stops execution immediately instead of running later INSERT statements against a broken schema.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Why CREATE VIEW Fails Without GO',
              text: 'If you write ALTER TABLE dbo.orders ADD tip_amount DECIMAL(10,2); followed directly by CREATE VIEW dbo.v_orders AS ... without GO between them, SQL Server rejects the batch with "' + "'CREATE VIEW' must be the first statement in a query batch." + '"',
            },
          },
        ],
        exercise: {
          prompt: 'Why does executing a script containing the keyword GO fail when sent directly through Python pyodbc or Java JDBC?',
          options: [
            'GO requires sysadmin privileges that application logins lack.',
            'GO is a client-side batch separator recognized by SSMS, ADS, and sqlcmd—not a T-SQL statement.',
            'GO only works on Windows Server and is disabled on Linux containers.',
            'GO must be written in lowercase (go) when sent over TDS.',
          ],
          answer: 'GO is a client-side batch separator recognized by SSMS, ADS, and sqlcmd—not a T-SQL statement.',
          explanation:
            'Client tools intercept GO to split a script into separate TDS batches before sending them to SQL Server. Programmatic drivers send the raw text straight to the engine, which rejects GO as invalid T-SQL.',
        },
        toolbox: ['SSMS', 'Azure Data Studio', 'sqlcmd -C', 'GO Batch Separator', 'Ctrl+M Actual Plan'],
      },
      {
        id: 'mssql-sqlos-editions',
        title: 'SQLOS, Buffer Pool, tempdb & SQL Server Editions',
        subtitle: 'How SQL Server schedules threads, caches 8 KB pages, and scales by edition',
        readTimeMinutes: 7,
        storyHook:
          'During ByteBite’s Friday dinner rush, CPU hit 40% yet queries slowed to a crawl waiting on PAGELATCH_UP in database ID 2. That alert introduced the team to tempdb contention, the Buffer Pool, and SQLOS.',
        sections: [
          {
            heading: 'SQLOS: SQL Server’s Built-In Micro-Operating System',
            body: [
              'SQL Server runs its own cooperative user-mode operating system layer called SQLOS. Instead of letting Windows or Linux preemptively thrash threads, SQLOS creates one scheduler per logical CPU core and assigns worker threads to handle TDS requests.',
              'Each worker runs until it finishes or hits a wait condition (disk I/O, lock, latch, or memory grant). When it waits, it politely yields the scheduler to another query and records the exact reason in sys.dm_os_wait_stats—one of the most powerful diagnostic DMVs in all of database engineering.',
            ],
            codeBlocks: [
              {
                title: 'Inspect Buffer Pool memory usage per database',
                language: 'sql',
                code: `SELECT
    DB_NAME(database_id) AS database_name,
    COUNT(*) * 8 / 1024 AS cached_mb,
    COUNT(*) AS cached_8kb_pages
FROM sys.dm_os_buffer_descriptors
WHERE database_id > 4 OR database_id = 2
GROUP BY database_id
ORDER BY cached_mb DESC;`,
                explanation: 'Shows how many 8 KB pages from ByteBite and tempdb (database_id = 2) are currently resident in the Buffer Pool.',
                runnable: true,
                expectedOutput: `database_name  cached_mb  cached_8kb_pages
-------------  ---------  ----------------
ByteBite       1420       181760
tempdb         184        23552`,
              },
            ],
          },
          {
            heading: 'The Buffer Pool and tempdb Shared Workspace',
            body: [
              'The Buffer Pool is SQL Server’s main RAM cache for 8 KB data and index pages. Every query reads pages from the Buffer Pool; if a page is missing (a physical read), SQL Server loads it from the MDF/NDF file into RAM first. You should always cap "max server memory (MB)" below total host RAM so the OS has room to breathe.',
              'tempdb (always database_id = 2) is a single global temporary database recreated from scratch on every restart. It stores #temp tables, @table variables, hash/sort query spills, version store rows for Snapshot Isolation, and online index rebuild workspaces. Heavy workloads should configure multiple equal-sized tempdb data files (commonly up to 8) to eliminate allocation-page PAGELATCH contention.',
            ],
            tablePreview: {
              title: 'SQL Server 2022 Editions at a Glance',
              columns: ['Edition', 'License Cost', 'Max DB Size', 'Max RAM (Buffer Pool)', 'Best Use Case'],
              rows: [
                ['Express', 'Free', '10 GB', '1,410 MB (~1.4 GB)', 'Tiny apps, local tests'],
                ['Developer', 'Free (non-prod)', '524 PB', 'OS Maximum', 'Full-feature dev/staging'],
                ['Standard', 'Paid (per core / CAL)', '524 PB', '128 GB', 'SMB & mid-tier prod OLTP'],
                ['Enterprise', 'Paid (per core)', '524 PB', 'OS Maximum', 'Mission-critical, full HA'],
              ],
              caption: 'Developer Edition has identical engine features to Enterprise Edition but is strictly licensed for non-production use.',
            },
          },
          {
            heading: 'System Databases Every Engineer Should Know',
            body: [
              'Four system databases ship with every SQL Server instance. master records instance-level logins, endpoints, and database file locations. model is the template copied every time you run CREATE DATABASE. msdb powers SQL Server Agent jobs, backup history, and Database Mail. tempdb is the ephemeral scratchpad.',
              'In cloud deployments, remember that Azure SQL Database (PaaS) abstracts away master/msdb management and patching, while SQL Server on Azure VMs, Amazon RDS for SQL Server, and Linux Docker containers give you the full instance experience.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Use Developer Edition in CI/CD and Local Docker',
              text: 'If you test ByteBite partitioning or columnstore indexes on Express Edition, you will hit memory or feature walls. Always pull mcr.microsoft.com/mssql/server:2022-latest with MSSQL_PID=Developer for local development.',
            },
          },
        ],
        exercise: {
          prompt: 'Which SQL Server edition includes all Enterprise features for free, strictly for non-production development and testing?',
          options: [
            'SQL Server Express',
            'SQL Server Web Edition',
            'SQL Server Developer Edition',
            'SQL Server Standard Edition',
          ],
          answer: 'SQL Server Developer Edition',
          explanation:
            'Developer Edition matches Enterprise Edition feature-for-feature (including partitioning, online index rebuilds, and unlimited Buffer Pool) at zero cost for non-production environments.',
        },
        toolbox: ['SQLOS', 'Buffer Pool', 'tempdb (db_id = 2)', 'sys.dm_os_buffer_descriptors', 'Developer vs Enterprise'],
      },
    ],
  },
  {
    id: 'mssql-ch2-datatypes',
    track: 'sqlserver',
    numberLabel: 'Lesson 2',
    title: 'T-SQL Data Types & Keys',
    tagline: 'Choose exact decimals, proper Unicode strings, modern DATETIME2 timestamps, and fragmentation-safe keys.',
    summary:
      'Compare INT/BIGINT/DECIMAL against FLOAT and legacy MONEY, master VARCHAR vs NVARCHAR with the N prefix and UTF-8 collations, and pick between DATETIME2, DATETIMEOFFSET, IDENTITY(1,1), and NEWSEQUENTIALID().',
    topics: [
      {
        id: 'mssql-numeric-money',
        title: 'INT, BIGINT, DECIMAL(10,2) vs. FLOAT & Legacy MONEY',
        subtitle: 'Avoiding binary floating-point drift and MONEY division rounding quirks',
        readTimeMinutes: 6,
        storyHook:
          'ByteBite’s finance reconciliation job flagged a $0.03 discrepancy across 100,000 split delivery orders. The culprit? Someone had copied an old 2008 schema that stored unit prices in MONEY and tax multipliers in FLOAT.',
        sections: [
          {
            heading: 'Exact Integers and DECIMAL(p, s)',
            body: [
              'T-SQL offers four common whole-number types: TINYINT (1 byte, 0 to 255—great for small status codes), SMALLINT (2 bytes), INT (4 bytes, up to ~2.14 billion), and BIGINT (8 bytes, up to 9.2 quintillion). Use INT for restaurants and BIGINT for high-volume event or order_items tables.',
              'For currency, fees, and exact measurements, always choose DECIMAL(p, s) (or its synonym NUMERIC(p, s)). Precision p is the total number of digits, and scale s is the digits after the decimal point. DECIMAL(10, 2) holds up to 99,999,999.99 with zero rounding surprises and uses 9 bytes of storage.',
            ],
            tablePreview: {
              title: 'Recommended Numeric Types for ByteBite',
              columns: ['Column', 'Recommended Type', 'Storage', 'Why'],
              rows: [
                ['menu_items.spice_level', 'TINYINT', '1 byte', 'Range 0–5 fits easily'],
                ['orders.order_id', 'BIGINT', '8 bytes', 'Never overflows at scale'],
                ['orders.total_amount', 'DECIMAL(10, 2)', '9 bytes', 'Exact base-10 arithmetic'],
                ['restaurants.rating', 'DECIMAL(3, 2)', '5 bytes', 'Exact values like 4.75'],
                ['restaurants.latitude', 'FLOAT(53)', '8 bytes', 'Approximate GPS coords OK'],
              ],
              caption: 'Never store money in FLOAT or REAL; reserve floating-point types for scientific or geographic approximations.',
            },
          },
          {
            heading: 'Why Legacy MONEY Has Subtle Rounding Quirks',
            body: [
              'SQL Server still ships a legacy MONEY data type (8 bytes, fixed scale of 4 decimal places). Although it looks convenient, MONEY behaves like a scaled integer during intermediate division and multiplication—meaning you can lose precision silently compared to DECIMAL.',
              'Specifically, dividing two MONEY values rounds to 4 decimal places immediately instead of expanding intermediate precision. When you multiply by 100 or sum across thousands of ByteBite orders, small rounding errors compound into reconciliation failures.',
            ],
            codeBlocks: [
              {
                title: 'See MONEY vs. DECIMAL division behavior side by side',
                language: 'sql',
                code: `DECLARE @m1 MONEY = 100, @m2 MONEY = 339;
DECLARE @d1 DECIMAL(19, 4) = 100, @d2 DECIMAL(19, 4) = 339;

SELECT
    (@m1 / @m2) * 100 AS money_result,
    (@d1 / @d2) * 100 AS decimal_result,
    CAST(1.0 AS FLOAT) / 3.0 AS float_approx;`,
                explanation: 'Shows MONEY silently losing accuracy during chained division/multiplication compared to exact DECIMAL.',
                runnable: true,
                expectedOutput: `money_result  decimal_result   float_approx
------------  ---------------  -----------------
29.4900       29.498525073700  0.333333333333333`,
              },
            ],
          },
          {
            heading: 'Integer Division Trap in T-SQL',
            body: [
              'Like most SQL engines, T-SQL returns an integer when you divide two integers: SELECT 5 / 2; evaluates to 2, not 2.5. That routinely breaks ByteBite conversion-rate dashboards when you compute completed_orders / total_orders.',
              'Force decimal division by multiplying by 1.0 or explicitly casting at least one operand: CAST(completed_orders AS DECIMAL(10, 2)) / NULLIF(total_orders, 0). Always pair denominators with NULLIF(..., 0) to prevent divide-by-zero errors.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Avoid Legacy MONEY in New Schemas',
              text: 'Even though Microsoft keeps MONEY for backward compatibility, modern T-SQL style guides universally standardize on DECIMAL(10, 2) or DECIMAL(18, 4) for financial amounts.',
            },
          },
        ],
        exercise: {
          prompt: 'Which data type should ByteBite use for menu_items.price to avoid both binary floating-point drift and legacy division truncation?',
          options: [
            'FLOAT(53)',
            'MONEY',
            'DECIMAL(10, 2)',
            'REAL',
          ],
          answer: 'DECIMAL(10, 2)',
          explanation:
            'DECIMAL(10, 2) performs exact base-10 arithmetic with predictable intermediate precision, unlike FLOAT/REAL (binary approximation) or MONEY (fixed 4-digit intermediate truncation).',
        },
        toolbox: ['TINYINT / INT / BIGINT', 'DECIMAL(10,2)', 'Avoid MONEY', 'FLOAT Caveat', 'Integer Division'],
      },
      {
        id: 'mssql-varchar-nvarchar',
        title: 'VARCHAR vs. NVARCHAR, the N\'...\' Prefix & UTF-8 Collations',
        subtitle: 'Handling international restaurant names without turning emojis into question marks',
        readTimeMinutes: 6,
        storyHook:
          'When ByteBite onboarded Tokyo ramen shops and French patisseries, customer receipts suddenly printed "Caf?? Br??l??e" and "?????? Ramen". The column was VARCHAR with a legacy Latin1 collation, and the INSERT lacked the N prefix.',
        sections: [
          {
            heading: 'ASCII/Single-Byte VARCHAR vs. Unicode NVARCHAR',
            body: [
              'Under traditional SQL Server collations (such as SQL_Latin1_General_CP1_CI_AS), VARCHAR(n) stores 1 byte per character from a single 8-bit code page. Characters outside that page—Japanese kanji, Arabic script, Hindi, accented symbols, or emojis—are silently converted to "?" on insert.',
              'NVARCHAR(n) stores Unicode using UTF-16 (2 bytes per BMP character, 4 bytes for supplementary characters like emojis). Note that the n in NVARCHAR(100) means 100 character pairs (200 bytes), not 100 bytes. When defining literal Unicode strings in T-SQL, you MUST prefix them with uppercase N: N\'Café Brûlée\'.',
            ],
            codeBlocks: [
              {
                title: 'Compare string literals with and without the N prefix',
                language: 'sql',
                code: `SELECT
    'Café Brûlée 🍜' AS without_n_prefix,
    N'Café Brûlée 🍜' AS with_n_prefix,
    LEN(N'Tokyo') AS char_count,
    DATALENGTH(N'Tokyo') AS byte_count_utf16,
    DATALENGTH('Tokyo') AS byte_count_varchar;`,
                explanation: 'Without the N prefix, T-SQL parses the literal in the database default code page before inserting—destroying non-Latin characters even if the target column is NVARCHAR.',
                runnable: true,
                expectedOutput: `without_n_prefix  with_n_prefix   char_count  byte_count_utf16  byte_count_varchar
----------------  --------------  ----------  ----------------  ------------------
Café Brûlée ??    Café Brûlée 🍜  5           10                5`,
              },
            ],
          },
          {
            heading: 'VARCHAR(MAX) / NVARCHAR(MAX) and Sizing Rules',
            body: [
              'Use VARCHAR(MAX) or NVARCHAR(MAX) (up to 2 GB) only for genuinely unbounded text like JSON payloads, delivery notes, or full review bodies. Avoid lazily slapping NVARCHAR(MAX) on every column: MAX columns cannot be index key columns and can prevent optimal memory grant sizing and sort efficiency.',
              'In fact, SQL Server estimates each variable-length column’s memory grant at roughly half its declared maximum length. Declaring customer_city NVARCHAR(4000) instead of NVARCHAR(80) wastes Buffer Pool memory grants during sorting and hashing.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'LEN() vs. DATALENGTH()',
              text: 'LEN() counts characters AND ignores trailing spaces! DATALENGTH() returns exact bytes stored (including trailing spaces). For N\'Austin \', LEN() returns 6 while DATALENGTH() returns 14.',
            },
          },
          {
            heading: 'UTF-8 Collations (SQL Server 2019+)',
            body: [
              'Starting in SQL Server 2019, you can opt into a _UTF8 collation (such as Latin1_General_100_CI_AS_SC_UTF8). With a UTF-8 collation, plain VARCHAR columns store full Unicode in UTF-8 encoding: 1 byte for ASCII English text and 2–4 bytes for international scripts.',
              'That can cut storage nearly in half for mostly-ASCII global databases like ByteBite while still preserving Japanese, Arabic, and emoji characters—though legacy client drivers and string-length expectations (n in VARCHAR(n) is still BYTES, not characters) require testing before adoption.',
            ],
            callout: {
              type: 'watch-out',
              title: 'CHAR/VARCHAR Lengths Are Bytes, Not Characters',
              text: 'Under a UTF-8 collation, VARCHAR(10) fits ten ASCII letters ("ByteBiteOK") but only three 3-byte Japanese characters. Test multi-byte truncation carefully.',
            },
          },
        ],
        exercise: {
          prompt: 'You run INSERT INTO dbo.restaurants (name) VALUES (\'東京ラーメン\') where name is NVARCHAR(100) with a Latin1_General_CI_AS collation. What gets stored?',
          options: [
            '東京ラーメン, because the target column is NVARCHAR.',
            'Question marks (??????), because the literal omitted the N prefix.',
            'A runtime syntax error refusing to insert non-ASCII text.',
            'An empty string because NVARCHAR ignores unprefixed literals.',
          ],
          answer: 'Question marks (??????), because the literal omitted the N prefix.',
          explanation:
            'SQL Server interprets unprefixed string literals using the database default code page before assigning them to the column. Always write N\'東京ラーメン\' for Unicode literals.',
        },
        toolbox: ['VARCHAR vs NVARCHAR', 'N\'...\' Prefix', 'LEN vs DATALENGTH', 'MAX Memory Grants', 'UTF-8 Collation (2019+)'],
      },
      {
        id: 'mssql-datetime2-identity',
        title: 'DATETIME2, DATETIMEOFFSET, IDENTITY & NEWSEQUENTIALID()',
        subtitle: 'Precision timestamps, timezone safety, and fragmentation-friendly primary keys',
        readTimeMinutes: 7,
        storyHook:
          'When ByteBite expanded from Austin to London and Tokyo, two bugs hit simultaneously: legacy DATETIME rounded order timestamps to .003/.007 seconds, and random GUID clustered primary keys fragmented the orders index down to 62% page density.',
        sections: [
          {
            heading: 'DATETIME2 & DATETIMEOFFSET vs. Legacy DATETIME',
            body: [
              'Legacy DATETIME (8 bytes) only supports dates back to 1753 and rounds fractional seconds to awkward 3.33-millisecond increments (.000, .003, .007). Microsoft officially recommends DATETIME2 for all new development.',
              'DATETIME2(p) supports dates from 0001-01-01 to 9999-12-31 with configurable fractional precision p from 0 to 7 (100-nanosecond ticks). DATETIME2(0) takes just 6 bytes, and DATETIME2(3) (millisecond precision) takes 7 bytes. For global apps spanning time zones, DATETIMEOFFSET(3) appends the UTC offset (e.g., 2026-06-15 19:42:10.125 -05:00) so you never lose local-time context.',
            ],
            codeBlocks: [
              {
                title: 'Create ByteBite orders table with modern types and keys',
                language: 'sql',
                code: `CREATE TABLE dbo.orders (
    order_id       BIGINT IDENTITY(1, 1) NOT NULL,
    order_guid     UNIQUEIDENTIFIER NOT NULL
                   CONSTRAINT DF_orders_guid DEFAULT NEWSEQUENTIALID(),
    customer_id    INT NOT NULL,
    restaurant_id  INT NOT NULL,
    placed_at      DATETIME2(3) NOT NULL
                   CONSTRAINT DF_orders_placed_at DEFAULT SYSUTCDATETIME(),
    local_time     DATETIMEOFFSET(0) NOT NULL
                   CONSTRAINT DF_orders_local_time DEFAULT SYSDATETIMEOFFSET(),
    total_amount   DECIMAL(10, 2) NOT NULL,
    CONSTRAINT PK_orders PRIMARY KEY CLUSTERED (order_id)
);`,
                explanation: 'Combines an 8-byte sequential IDENTITY clustered key, a fragmentation-safe UNIQUEIDENTIFIER for external APIs, and modern DATETIME2/DATETIMEOFFSET defaults.',
                runnable: true,
                expectedOutput: `Commands completed successfully.`,
              },
            ],
          },
          {
            heading: 'IDENTITY(1,1) vs. UNIQUEIDENTIFIER & NEWSEQUENTIALID()',
            body: [
              'In SQL Server, a table’s PRIMARY KEY defaults to a CLUSTERED index—meaning the physical leaf pages are ordered by that key. IDENTITY(1, 1) generates compact (4 or 8 byte) monotonically increasing integers, so every new order appends neatly to the right edge of the B-tree with minimal page splits.',
              'Random UUIDs generated by NEWID() (16 bytes) scatter inserts across random pages, causing massive page splits, bloated Buffer Pool usage, and wider nonclustered indexes (every nonclustered index stores a copy of the clustered key). If your API requires a GUID key, either keep IDENTITY as the clustered key and add a unique nonclustered GUID, or use NEWSEQUENTIALID() as a column default to generate mostly sequential GUIDs.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Best Practice: Dual-Key Pattern',
              text: 'Use BIGINT IDENTITY(1,1) as your internal CLUSTERED primary key for joins and storage efficiency, and expose a separate UNIQUEIDENTIFIER column (with a UNIQUE index) in public URLs so customers cannot guess /orders/1002.',
            },
          },
          {
            heading: 'Always Store UTC with SYSUTCDATETIME()',
            body: [
              'Avoid legacy GETDATE() in cloud apps because it returns the server OS local time and loses precision. Use SYSUTCDATETIME() (returns DATETIME2(7) in UTC) so daylight-saving transitions never duplicate or skip an hour of ByteBite delivery metrics.',
              'Also beware of DATEFROMPARTS / ISO-8601 literals: always pass dates as unambiguous \'YYYY-MM-DD\' or \'YYYYMMDD\' strings (never \'04/05/2026\', which swaps month and day under British vs. US session language settings).',
            ],
            callout: {
              type: 'watch-out',
              title: 'IDENTITY Gaps Are Normal',
              text: 'SQL Server caches identity values in memory for performance. A rolled-back INSERT or sudden server restart can leave gaps (e.g., jumping by 1,000 for INT or 10,000 for BIGINT). Never assume IDENTITY produces gap-free invoice numbers.',
            },
          },
        ],
        exercise: {
          prompt: 'Why is NEWID() generally discouraged as the default value for a high-insert CLUSTERED primary key in SQL Server?',
          options: [
            'NEWID() can only generate 1,000 unique values per database.',
            'Random 16-byte GUIDs insert into random B-tree leaf pages, causing frequent page splits, fragmentation, and wider nonclustered indexes.',
            'NEWID() is deprecated in SQL Server 2022 and throws a compile error.',
            'Clustered indexes cannot contain UNIQUEIDENTIFIER columns.',
          ],
          answer: 'Random 16-byte GUIDs insert into random B-tree leaf pages, causing frequent page splits, fragmentation, and wider nonclustered indexes.',
          explanation:
            'Because every nonclustered index copies the clustered key and inserts must land in key order, random NEWID() values bloat storage and trigger expensive B-tree page splits. Prefer IDENTITY or NEWSEQUENTIALID().',
        },
        toolbox: ['DATETIME2(3)', 'DATETIMEOFFSET', 'SYSUTCDATETIME()', 'IDENTITY(1,1)', 'NEWSEQUENTIALID()'],
      },
    ],
  },
  {
    id: 'mssql-ch3-querying',
    track: 'sqlserver',
    numberLabel: 'Lesson 3',
    title: 'Core Querying & Pagination',
    tagline: 'Master T-SQL’s distinct filtering, sorting, and pagination rules—no LIMIT keyword in sight.',
    summary:
      'Use SELECT TOP (n), WITH TIES, and PERCENT, paginate properly with OFFSET ... FETCH NEXT or keyset queries, and navigate default case-insensitive collations and NULL-first sorting.',
    topics: [
      {
        id: 'mssql-select-top-ties',
        title: 'SELECT TOP (n), WITH TIES & PERCENT',
        subtitle: 'Why SQL Server uses TOP instead of LIMIT and how ties behave',
        readTimeMinutes: 5,
        storyHook:
          'A PostgreSQL engineer joining ByteBite typed SELECT * FROM dbo.orders LIMIT 10; in SSMS and got hit with red squiggly lines. T-SQL puts row caps right after SELECT using TOP—plus two neat tricks: WITH TIES and PERCENT.',
        sections: [
          {
            heading: 'Basic SELECT TOP (n) Syntax',
            body: [
              'T-SQL does not have a LIMIT clause. To grab the first N rows, write SELECT TOP (n) immediately after SELECT (or SELECT DISTINCT). Always wrap n in parentheses—TOP (10) is modern ANSI-aligned syntax that also supports variables and expressions like TOP (@page_size).',
              'Never write SELECT TOP (10) without an ORDER BY clause unless you truly want an arbitrary sample of rows. Without ORDER BY, SQL Server returns whichever 10 rows happen to come off disk or cache first.',
            ],
            codeBlocks: [
              {
                title: 'Fetch top 3 ByteBite orders—with and without ties',
                language: 'sql',
                code: `SELECT TOP (3) WITH TIES
    order_id,
    customer_id,
    total_amount
FROM dbo.orders
ORDER BY total_amount DESC;`,
                explanation: 'Returns the top 3 highest-value orders PLUS any additional orders tied for 3rd place on total_amount. WITH TIES strictly requires an ORDER BY clause.',
                runnable: true,
                expectedOutput: `order_id  customer_id  total_amount
--------  -----------  ------------
1042      12           84.50
1019      7            62.00
1055      31           54.25
1061      19           54.25`,
              },
            ],
          },
          {
            heading: 'Understanding WITH TIES and PERCENT',
            body: [
              'In the example above, order 1061 tied order 1055 at $54.25, so WITH TIES returned 4 rows instead of arbitrarily dropping one. This is essentially identical to RANK() <= 3 under the hood, without writing a subquery or CTE.',
              'You can also sample or grab a slice of rows with PERCENT: SELECT TOP (10) PERCENT ... ORDER BY total_amount DESC returns the top decile of orders (rounded up to the next whole integer). Note that TOP can also be used with UPDATE and DELETE to batch large modifications and keep transaction log spikes small.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Chunked DELETE with TOP',
              text: 'Deleting 5 million old log rows in one statement locks the table and balloons the LDF. Wrapping DELETE TOP (10000) FROM dbo.order_events WHERE ... in a WHILE @@ROWCOUNT > 0 loop keeps locks brief and recovery logs manageable.',
            },
          },
          {
            heading: 'Logical Query Processing Order Reminder',
            body: [
              'Even though you write SELECT TOP (5) at the very top of the query, SQL Server evaluates clauses logically as: FROM → WHERE → GROUP BY → HAVING → SELECT → DISTINCT → ORDER BY → TOP / OFFSET-FETCH. That is why you cannot reference a SELECT column alias inside WHERE, yet you CAN reference it inside ORDER BY.',
              'Watch out for SELECT TOP (0) * INTO dbo.orders_clone FROM dbo.orders;—that is a classic DBA trick to clone a table’s exact column schema without copying any data.',
            ],
            callout: {
              type: 'watch-out',
              title: 'TOP (n) Without Parentheses Is Legacy',
              text: 'Writing SELECT TOP 10 without parentheses still works for literal constants, but fails with variables like SELECT TOP @n. Make parentheses a muscle-memory habit.',
            },
          },
        ],
        exercise: {
          prompt: 'Which T-SQL requirement applies when using WITH TIES alongside SELECT TOP (5)?',
          options: [
            'The query must include a GROUP BY clause.',
            'The query must include an ORDER BY clause.',
            'The percentage keyword PERCENT must also be specified.',
            'The result set must be stored in a temp table.',
          ],
          answer: 'The query must include an ORDER BY clause.',
          explanation:
            'SQL Server cannot determine which rows are tied for the last position without an ORDER BY expression, so WITH TIES is a syntax error without ORDER BY.',
        },
        toolbox: ['SELECT TOP (n)', 'WITH TIES', 'TOP (n) PERCENT', 'TOP with Variables', 'Logical Order'],
      },
      {
        id: 'mssql-offset-fetch',
        title: 'OFFSET / FETCH Pagination & Keyset Seek Pagination',
        subtitle: 'Paging ByteBite order history cleanly without scanning millions of skipped rows',
        readTimeMinutes: 6,
        storyHook:
          'ByteBite’s admin dashboard let support agents click to page 5,000 of order history. Using OFFSET 100000 FETCH NEXT 20, that single page click forced SQL Server to read and throw away 100,000 rows every time.',
        sections: [
          {
            heading: 'Standard OFFSET ... FETCH NEXT Syntax',
            body: [
              'Introduced in SQL Server 2012, ANSI-standard OFFSET ... FETCH provides full pagination support. Unlike TOP, OFFSET ... FETCH strictly requires an ORDER BY clause, and it cannot be combined with TOP in the same query block.',
              'Use ROW or ROWS and FIRST or NEXT interchangeably—SQL Server treats them as identical synonyms. To fetch page @page_num of size @page_size, skip (@page_num - 1) * @page_size rows.',
            ],
            codeBlocks: [
              {
                title: 'Paginate ByteBite orders deterministically',
                language: 'sql',
                code: `DECLARE @page_num  INT = 2;
DECLARE @page_size INT = 3;

SELECT order_id, customer_id, placed_at, total_amount
FROM dbo.orders
ORDER BY placed_at DESC, order_id DESC   -- tie-breaker prevents duplicate/skipped rows!
OFFSET (@page_num - 1) * @page_size ROWS
FETCH NEXT @page_size ROWS ONLY;`,
                explanation: 'Adding order_id DESC as a deterministic tie-breaker guarantees rows with identical timestamps never jump between pages.',
                runnable: true,
                expectedOutput: `order_id  customer_id  placed_at                total_amount
--------  -----------  -----------------------  ------------
1054      22           2026-06-15 19:40:12.000  31.80
1053      8            2026-06-15 19:38:04.000  19.50
1052      15           2026-06-15 19:35:51.000  47.20`,
              },
            ],
          },
          {
            heading: 'Keyset (Cursor) Pagination for Deep Pages',
            body: [
              'OFFSET is great for shallow pages (pages 1–20), but its runtime grows linearly with the offset because SQL Server must still walk past every skipped row. For infinite scroll feeds or deep API pagination, switch to keyset (seek) pagination.',
              'The client remembers the last (placed_at, order_id) tuple it saw, and the next query seeks straight to that spot in a supporting composite index—returning page 5,000 just as fast as page 1.',
            ],
            codeBlocks: [
              {
                title: 'Keyset pagination using last seen timestamp + ID',
                language: 'sql',
                code: `DECLARE @last_placed_at DATETIME2(3) = '2026-06-15 19:35:51.000';
DECLARE @last_order_id  BIGINT       = 1052;

SELECT TOP (3) order_id, customer_id, placed_at, total_amount
FROM dbo.orders
WHERE placed_at < @last_placed_at
   OR (placed_at = @last_placed_at AND order_id < @last_order_id)
ORDER BY placed_at DESC, order_id DESC;`,
                explanation: 'Turns deep pagination into an O(log N) index seek on (placed_at DESC, order_id DESC) with zero wasted row skipping.',
                runnable: true,
                expectedOutput: `order_id  customer_id  placed_at                total_amount
--------  -----------  -----------------------  ------------
1051      4            2026-06-15 19:33:10.000  28.00
1050      19           2026-06-15 19:30:44.000  14.75
1049      3            2026-06-15 19:29:02.000  52.10`,
              },
            ],
          },
          {
            heading: 'Getting Total Count Alongside a Page',
            body: [
              'A common UI question is how to return total matching rows for "Page 2 of 48" without running two round-trips. You can include COUNT(*) OVER () AS total_rows in the SELECT list—though be aware that SQL Server still has to count every matching row even on page 1, so consider caching totals or showing "Next Page" buttons on huge tables.',
              'Also remember: never leave out ORDER BY on the illusion of ORDER BY (SELECT NULL) if you care about stable page order—only use ORDER BY (SELECT NULL) when order truly does not matter.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Include a Unique Tie-Breaker',
              text: 'If two orders share the exact same placed_at timestamp and your ORDER BY only lists placed_at DESC, a row can silently appear on both Page 1 and Page 2—or disappear entirely.',
            },
          },
        ],
        exercise: {
          prompt: 'Which pagination strategy keeps performance constant (O(log N) seek) whether a user requests page 1 or page 5,000?',
          options: [
            'SELECT TOP (20) ... with a subquery',
            'OFFSET 100000 ROWS FETCH NEXT 20 ROWS ONLY',
            'Keyset pagination filtering by the last seen (sort_key, unique_id)',
            'Using ROW_NUMBER() without any WHERE filter',
          ],
          answer: 'Keyset pagination filtering by the last seen (sort_key, unique_id)',
          explanation:
            'OFFSET must still read and discard all skipped rows. Keyset pagination seeks directly into the composite index after the last seen tuple, keeping latency flat on deep pages.',
        },
        toolbox: ['OFFSET / FETCH', 'ORDER BY Tie-Breaker', 'Keyset Pagination', 'COUNT(*) OVER ()', 'Composite Index Seek'],
      },
      {
        id: 'mssql-where-collations-nulls',
        title: 'WHERE Filtering, Default Case-Insensitive Collations & NULL Sorting',
        subtitle: 'CI_AS surprises, LIKE wildcards, and why NULLs sort FIRST on ASC',
        readTimeMinutes: 6,
        storyHook:
          'When ByteBite ported a customer search query from PostgreSQL to SQL Server, two subtle behaviors surprised the team: searching city = \'austin\' matched \'Austin\' and \'AUSTIN\' automatically, and sorting orders by delivered_at ASC pushed every undelivered NULL order to the very top.',
        sections: [
          {
            heading: 'Case-Insensitive Default Collations (CI_AS)',
            body: [
              'Most SQL Server installations default to SQL_Latin1_General_CP1_CI_AS. The suffix tells you everything: CI means Case-Insensitive (\'Austin\' = \'austin\'), and AS means Accent-Sensitive (\'cafe\' ≠ \'café\'). You never need to write LOWER(email) = LOWER(@email) just to get case-insensitive matching—in fact, wrapping a column in LOWER() breaks index seeks (non-SARGable).',
              'When you genuinely need a case-sensitive check—like validating a promo code—apply a COLLATE clause inline: WHERE promo_code COLLATE Latin1_General_CS_AS = \'BYTE20\'. Just note that applying COLLATE to the table column can inhibit a standard index seek.',
            ],
            codeBlocks: [
              {
                title: 'Case-insensitive default vs. explicit case-sensitive check',
                language: 'sql',
                code: `SELECT customer_id, full_name, email
FROM dbo.customers
WHERE city = 'austin'                      -- matches 'Austin', 'AUSTIN' under CI_AS
  AND email LIKE '%@bytebite%'             -- % = any chars, _ = single char
  AND promo_code COLLATE Latin1_General_CS_AS = 'SAVE20';`,
                explanation: 'Shows default CI_AS equality, LIKE wildcard matching, and overriding collation for a single case-sensitive comparison.',
                runnable: true,
                expectedOutput: `customer_id  full_name     email
-----------  ------------  --------------------
12           Priya Nair    priya@bytebite.io`,
              },
            ],
          },
          {
            heading: 'NULLs Sort FIRST on ASC in T-SQL',
            body: [
              'This trips up nearly every PostgreSQL and Oracle developer: SQL Server has NO NULLS FIRST or NULLS LAST syntax, and it treats NULL as the LOWEST possible value. That means ORDER BY delivered_at ASC puts all NULL (undelivered) orders at the top, and ORDER BY delivered_at DESC puts NULLs at the bottom.',
              'To push NULLs to the end when sorting ascending, sort first by a computed CASE expression that returns 1 for NULL and 0 for non-NULL.',
            ],
            codeBlocks: [
              {
                title: 'Simulate NULLS LAST in T-SQL',
                language: 'sql',
                code: `SELECT order_id, status, delivered_at
FROM dbo.orders
ORDER BY
    CASE WHEN delivered_at IS NULL THEN 1 ELSE 0 END ASC,
    delivered_at ASC;`,
                explanation: 'Forces all non-NULL timestamps first in ascending order, leaving NULL (undelivered) orders cleanly at the bottom.',
                runnable: true,
                expectedOutput: `order_id  status     delivered_at
--------  ---------  -----------------------
1010      delivered  2026-06-15 18:10:00.000
1011      delivered  2026-06-15 18:22:00.000
1012      preparing  NULL`,
              },
            ],
          },
          {
            heading: 'SARGable WHERE Clauses & T-SQL LIKE Extras',
            body: [
              'A predicate is SARGable (Search ARGument-able) when SQL Server can use an index seek instead of scanning the whole table. Keep table columns bare on one side of the operator: replace YEAR(placed_at) = 2026 with placed_at >= \'2026-01-01\' AND placed_at < \'2027-01-01\'.',
              'T-SQL LIKE also supports character range brackets that PostgreSQL and MySQL lack: WHERE restaurant_name LIKE \'[A-C]%\' matches names starting with A, B, or C, and \'[^0-9]%\' matches names not starting with a digit.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Trailing Spaces Are Ignored by = (ANSI_PADDING)',
              text: 'In SQL Server, \'Austin\' = \'Austin   \' evaluates to TRUE because SQL Server pads shorter strings with spaces during equality comparisons—though LIKE respects trailing spaces.',
            },
          },
        ],
        exercise: {
          prompt: 'How does SQL Server sort NULL values when you run ORDER BY delivered_at ASC (with no CASE workaround)?',
          options: [
            'NULLs are placed at the end (LAST).',
            'NULLs are placed at the beginning (FIRST).',
            'NULLs are omitted from the result set automatically.',
            'SQL Server raises an error unless NULLS LAST is specified.',
          ],
          answer: 'NULLs are placed at the beginning (FIRST).',
          explanation:
            'SQL Server treats NULL as lower than any non-NULL value and has no NULLS FIRST/LAST keywords. On ASC, NULLs appear first; use CASE WHEN col IS NULL THEN 1 ELSE 0 END to push them last.',
        },
        toolbox: ['CI_AS Collation', 'COLLATE CS_AS', 'NULLs Sort FIRST', 'SARGable Ranges', 'LIKE [A-C]%'],
      },
    ],
  },
  {
    id: 'mssql-ch4-dml',
    track: 'sqlserver',
    numberLabel: 'Lesson 4',
    title: 'DML, OUTPUT & MERGE',
    tagline: 'Write safer data modifications, capture exact changed rows with OUTPUT, and avoid classic T-SQL traps.',
    summary:
      'Retrieve generated IDs safely with SCOPE_IDENTITY() instead of @@IDENTITY, audit and return modified rows inline with OUTPUT inserted.*/deleted.*, and write race-safe upserts with MERGE INTO ... WITH (HOLDLOCK).',
    topics: [
      {
        id: 'mssql-insert-scope-identity',
        title: 'INSERT, SCOPE_IDENTITY() & the @@IDENTITY Trigger Trap',
        subtitle: 'Returning newly created order IDs safely without grabbing the wrong table’s key',
        readTimeMinutes: 6,
        storyHook:
          'Everything worked fine in ByteBite’s staging DB until someone added an AFTER INSERT audit trigger to dbo.orders. Overnight, order confirmation emails began referencing audit_log_id #900412 instead of order_id #1062—because the app called @@IDENTITY.',
        sections: [
          {
            heading: 'SCOPE_IDENTITY() vs. @@IDENTITY vs. IDENT_CURRENT()',
            body: [
              'T-SQL gives you three functions to inspect the last generated IDENTITY value, and picking the wrong one causes subtle production bugs. @@IDENTITY returns the last identity created anywhere in your current session—including inside an AFTER INSERT trigger that inserted into an audit table.',
              'SCOPE_IDENTITY() returns the last identity generated in the current session AND current execution scope—ignoring trigger inserts so you always get the exact order_id you just inserted. IDENT_CURRENT(\'dbo.orders\') ignores both session and scope, making it unsafe for multi-user applications.',
            ],
            codeBlocks: [
              {
                title: 'Insert a ByteBite order and capture the safe ID',
                language: 'sql',
                code: `INSERT INTO dbo.orders (customer_id, restaurant_id, total_amount)
VALUES (12, 4, 38.50);

DECLARE @new_order_id BIGINT = CAST(SCOPE_IDENTITY() AS BIGINT);

SELECT @new_order_id AS order_id;`,
                explanation: 'SCOPE_IDENTITY() returns NUMERIC(38,0) scoped strictly to your INSERT statement, immune to any AFTER INSERT trigger writing to an audit table.',
                runnable: true,
                expectedOutput: `order_id
--------
1062`,
              },
            ],
          },
          {
            heading: 'Multi-Row Inserts and OUTPUT inserted.order_id',
            body: [
              'When you insert multiple rows in a single INSERT ... VALUES (...), (...) statement, SCOPE_IDENTITY() only returns the LAST generated ID. To capture every generated ID reliably—especially for bulk API imports—add OUTPUT inserted.order_id right before VALUES or SELECT.',
              'Remember that SQL Server supports up to 1,000 row constructors in a single INSERT ... VALUES (...), (...) statement. For larger batches, use INSERT INTO ... SELECT or bulk-load tools like bcp / SqlBulkCopy.',
            ],
            codeBlocks: [
              {
                title: 'Multi-row INSERT returning all generated keys',
                language: 'sql',
                code: `INSERT INTO dbo.menu_items (restaurant_id, item_name, price)
OUTPUT inserted.item_id, inserted.item_name
VALUES
    (4, N'Spicy Miso Ramen', 15.50),
    (4, N'Pork Gyoza',        8.25);`,
                explanation: 'OUTPUT inserted.* behaves like PostgreSQL RETURNING and handles multi-row inserts cleanly.',
                runnable: true,
                expectedOutput: `item_id  item_name
-------  ----------------
201      Spicy Miso Ramen
202      Pork Gyoza`,
              },
            ],
          },
          {
            heading: 'SELECT INTO for Fast Scratch Copies',
            body: [
              'Unlike CREATE TABLE, SELECT ... INTO dbo.temp_orders FROM dbo.orders creates a brand-new table on the fly with matching column types and copies the data with minimal logging under SIMPLE/BULK_LOGGED recovery.',
              'Just note that SELECT INTO copies column names, nullability, and IDENTITY properties—it does NOT copy primary keys, indexes, foreign keys, defaults, or triggers.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Always Cast SCOPE_IDENTITY() If Storing as INT/BIGINT',
              text: 'SCOPE_IDENTITY() returns NUMERIC(38,0). In strict ORMs and typed drivers (like JDBC or C# Dapper), casting to BIGINT avoids unexpected decimal conversion errors.',
            },
          },
        ],
        exercise: {
          prompt: 'An AFTER INSERT trigger on dbo.orders inserts a row into dbo.order_audit (which has its own IDENTITY column). Which function reliably returns the new orders.order_id for a single-row insert?',
          options: [
            '@@IDENTITY',
            'SCOPE_IDENTITY()',
            'IDENT_CURRENT(\'dbo.orders\')',
            'MAX(order_id)',
          ],
          answer: 'SCOPE_IDENTITY()',
          explanation:
            'SCOPE_IDENTITY() restricts its lookup to the current session and current scope, ignoring the identity inserted inside the trigger. @@IDENTITY would wrongly return the audit table ID.',
        },
        toolbox: ['SCOPE_IDENTITY()', 'Avoid @@IDENTITY', 'OUTPUT inserted.*', '1,000-Row VALUES Cap', 'SELECT INTO'],
      },
      {
        id: 'mssql-update-delete-output',
        title: 'UPDATE, DELETE, TRUNCATE & OUTPUT inserted.* / deleted.*',
        subtitle: 'Atomic audit logging and PostgreSQL-style RETURNING in one round-trip',
        readTimeMinutes: 6,
        storyHook:
          'When ByteBite raised delivery fees by $1 across downtown restaurants, compliance required recording every old price, new price, and timestamp. Using T-SQL’s OUTPUT clause, they updated the rows and inserted the audit records in a single atomic statement.',
        sections: [
          {
            heading: 'The OUTPUT Clause: inserted and deleted Pseudo-Tables',
            body: [
              'T-SQL’s OUTPUT clause is one of its greatest superpowers—richer than basic RETURNING because it exposes BOTH virtual tables: deleted (before-image) and inserted (after-image). For INSERT, only inserted exists. For DELETE, only deleted exists. For UPDATE, both exist simultaneously.',
              'You can stream OUTPUT directly back to the client application, or redirect it straight into an audit table or @table variable with OUTPUT ... INTO dbo.price_audit (...).',
            ],
            codeBlocks: [
              {
                title: 'Update prices and capture before/after audit rows atomically',
                language: 'sql',
                code: `UPDATE m
SET m.price = m.price + 1.00
OUTPUT
    deleted.item_id,
    deleted.price  AS old_price,
    inserted.price AS new_price,
    SYSUTCDATETIME() AS changed_at
INTO dbo.menu_price_audit (item_id, old_price, new_price, changed_at)
FROM dbo.menu_items AS m
INNER JOIN dbo.restaurants AS r
    ON r.restaurant_id = m.restaurant_id
WHERE r.city = 'Austin';`,
                explanation: 'Uses T-SQL’s UPDATE ... FROM join syntax together with OUTPUT deleted.*/inserted.* INTO an audit table in one atomic operation.',
                runnable: true,
                expectedOutput: `(18 rows affected)`,
              },
            ],
          },
          {
            heading: 'DELETE vs. TRUNCATE TABLE',
            body: [
              'DELETE removes rows one by one, fires DELETE triggers, writes full row images to the LDF transaction log, preserves the IDENTITY seed, and supports WHERE. TRUNCATE TABLE simply deallocates entire data pages in metadata—making it orders of magnitude faster and minimally logged.',
              'TRUNCATE resets IDENTITY back to its original seed, does NOT fire triggers, cannot include a WHERE clause, and fails if the table is referenced by an enabled foreign key (even if the child table is empty). Contrary to a common myth, TRUNCATE IS fully transactional in SQL Server—you can ROLLBACK a TRUNCATE inside BEGIN TRAN.',
            ],
            tablePreview: {
              title: 'DELETE vs. TRUNCATE TABLE in SQL Server',
              columns: ['Feature', 'DELETE', 'TRUNCATE TABLE'],
              rows: [
                ['WHERE Clause', 'Supported', 'Not supported'],
                ['Logging', 'Full row-by-row', 'Minimally logged (page deallocation)'],
                ['IDENTITY Counter', 'Preserved', 'Reset to original seed'],
                ['Transactional Rollback', 'Yes', 'Yes'],
                ['Fires DELETE Triggers', 'Yes', 'No'],
              ],
              caption: 'TRUNCATE TABLE can be rolled back in SQL Server because page deallocations are logged inside the transaction.',
            },
          },
          {
            heading: 'Safe Queue Dequeuing with DELETE ... OUTPUT',
            body: [
              'Because OUTPUT returns the exact rows removed by a DELETE, ByteBite’s dispatch workers can atomically claim jobs from a SQL Server queue table using DELETE TOP (1) WITH (READPAST, UPDLOCK) FROM dbo.dispatch_queue OUTPUT deleted.*; without blocking sibling workers.',
              'One small catch: if the target table has an enabled AFTER trigger, SQL Server forbids returning OUTPUT straight to the client—you must add INTO @table_var first, then SELECT from @table_var.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always Double-Check UPDATE ... FROM Joins',
              text: 'If your JOIN inside UPDATE m ... FROM dbo.menu_items m JOIN ... matches one target row to two source rows, SQL Server silently updates the row arbitrarily without error! Confirm join uniqueness first.',
            },
          },
        ],
        exercise: {
          prompt: 'Inside an UPDATE statement’s OUTPUT clause, which virtual table holds the column values BEFORE the update occurred?',
          options: [
            'old',
            'deleted',
            'before',
            'previous',
          ],
          answer: 'deleted',
          explanation:
            'T-SQL names the before-image virtual table deleted and the after-image virtual table inserted—the exact same names used inside DML triggers.',
        },
        toolbox: ['OUTPUT inserted.*', 'OUTPUT deleted.*', 'OUTPUT INTO', 'UPDATE ... FROM', 'TRUNCATE Rollback'],
      },
      {
        id: 'mssql-merge-upsert',
        title: 'MERGE INTO Upsert & Why WITH (HOLDLOCK) Matters',
        subtitle: 'Synchronizing staging feeds safely without race-condition primary key failures',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite synced restaurant menus every minute using MERGE INTO dbo.menu_items. When two sync workers ran concurrently for the same restaurant, one crashed with Error 2627: Violation of PRIMARY KEY constraint. Adding WITH (HOLDLOCK) fixed the race condition overnight.',
        sections: [
          {
            heading: 'Anatomy of T-SQL MERGE INTO',
            body: [
              'MERGE lets you perform INSERT, UPDATE, and DELETE against a target table in a single statement based on whether rows match a source table or CTE. It is ideal for syncing daily ETL staging feeds into dimensions like dbo.restaurants or dbo.menu_items.',
              'Note one famous syntax rule: every MERGE statement MUST end with a semicolon (;). Omitting it produces a parser error even if there is no other statement after it.',
            ],
            codeBlocks: [
              {
                title: 'Race-safe upsert with MERGE and WITH (HOLDLOCK)',
                language: 'sql',
                code: `MERGE INTO dbo.menu_items WITH (HOLDLOCK) AS target
USING (VALUES
    (4, N'Spicy Miso Ramen', 16.00, 1),
    (4, N'Matcha Cheesecake', 9.50, 1)
) AS source (restaurant_id, item_name, price, is_available)
ON  target.restaurant_id = source.restaurant_id
AND target.item_name     = source.item_name
WHEN MATCHED AND target.price <> source.price THEN
    UPDATE SET target.price = source.price,
               target.is_available = source.is_available
WHEN NOT MATCHED BY TARGET THEN
    INSERT (restaurant_id, item_name, price, is_available)
    VALUES (source.restaurant_id, source.item_name, source.price, source.is_available)
OUTPUT $action AS merge_action, inserted.item_name, deleted.price AS old_price, inserted.price AS new_price;`,
                explanation: 'Upserts menu items, skips unchanged rows with an extra AND guard, and reports INSERT/UPDATE via $action. Semicolon at the end is mandatory.',
                runnable: true,
                expectedOutput: `merge_action  item_name          old_price  new_price
------------  -----------------  ---------  ---------
UPDATE        Spicy Miso Ramen   15.50      16.00
INSERT        Matcha Cheesecake  NULL       9.50`,
              },
            ],
          },
          {
            heading: 'Why WITH (HOLDLOCK) Is Critical Under Concurrency',
            body: [
              'By default under READ COMMITTED isolation, MERGE checks whether a row exists without holding a range lock on the missing key. Two concurrent sessions can both see "no match", both proceed to WHEN NOT MATCHED BY TARGET THEN INSERT, and collide on the primary key or unique constraint.',
              'Adding WITH (HOLDLOCK) (synonymous with SERIALIZABLE hint) to the target table locks the key range until the statement commits—eliminating that classic upsert race condition.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Alternative: Classic IF EXISTS / UPDATE / INSERT Pattern',
              text: 'Because SQL Server’s MERGE has had several historical edge-case bugs (especially with indexed views and filtered indexes), many senior DBAs prefer an explicit BEGIN TRAN + UPDATE WITH (UPDLOCK, SERIALIZABLE) followed by IF @@ROWCOUNT = 0 INSERT for high-concurrency OLTP upserts.',
            },
          },
          {
            heading: 'Handling Deletes and Duplicate Source Rows',
            body: [
              'MERGE can also add WHEN NOT MATCHED BY SOURCE THEN DELETE (or soft-delete UPDATE SET is_available = 0) to deactivate menu items missing from a restaurant’s latest feed. Always filter the target appropriately inside the clause (e.g., WHEN NOT MATCHED BY SOURCE AND target.restaurant_id = 4) so you do not accidentally wipe every other restaurant’s menu!',
              'Finally, deduplicate your source feed first: if two source rows match one target row, MERGE immediately aborts with Error 8672.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'The $action Pseudo-Column',
              text: 'Only MERGE supports $action inside OUTPUT, returning the exact string \'INSERT\', \'UPDATE\', or \'DELETE\' for every affected row—super handy for ETL audit summaries.',
            },
          },
        ],
        exercise: {
          prompt: 'Why should you add WITH (HOLDLOCK) to the target table in a concurrent T-SQL MERGE upsert?',
          options: [
            'To bypass foreign key constraint checks during bulk loads.',
            'To prevent two concurrent sessions from both seeing "not matched" and colliding with a duplicate-key error on INSERT.',
            'To disable transaction logging for the duration of the MERGE.',
            'To automatically deduplicate matching rows inside the USING source.',
          ],
          answer: 'To prevent two concurrent sessions from both seeing "not matched" and colliding with a duplicate-key error on INSERT.',
          explanation:
            'WITH (HOLDLOCK) applies SERIALIZABLE key-range locking to the target lookup, stopping concurrent upserts from racing into the INSERT branch for the same key.',
        },
        toolbox: ['MERGE INTO ... ;', 'WITH (HOLDLOCK)', '$action Output', 'WHEN NOT MATCHED BY SOURCE', 'Semicolon Required'],
      },
    ],
  },
  {
    id: 'mssql-ch5-joins-apply',
    track: 'sqlserver',
    numberLabel: 'Lesson 5',
    title: 'Joins, Grouping & APPLY',
    tagline: 'Go beyond basic joins with anti-joins, T-SQL’s signature CROSS/OUTER APPLY, and recursive CTEs.',
    summary:
      'Write clean INNER/LEFT/RIGHT/FULL OUTER and anti-joins without the ON-vs-WHERE trap, solve Top-N per group effortlessly with CROSS APPLY and OUTER APPLY, and summarize hierarchies using ROLLUP, CUBE, and OPTION (MAXRECURSION).',
    topics: [
      {
        id: 'mssql-joins-full-outer',
        title: 'INNER, LEFT, RIGHT, FULL OUTER Joins & the ON vs. WHERE Trap',
        subtitle: 'Finding missing orders accurately and preserving outer rows',
        readTimeMinutes: 6,
        storyHook:
          'ByteBite’s growth team asked for "every customer and their June 2026 orders—including customers who placed zero orders." Putting placed_at >= \'2026-06-01\' in the WHERE clause silently converted their LEFT JOIN into an INNER JOIN and hid every inactive customer.',
        sections: [
          {
            heading: 'The Four Join Types & Anti-Joins',
            body: [
              'INNER JOIN keeps only matching pairs between tables. LEFT (OUTER) JOIN keeps all left rows and pads unmatched right columns with NULL. RIGHT JOIN flips that direction. FULL OUTER JOIN keeps every row from both sides—perfect for reconciling ByteBite orders against payment-processor settlement records.',
              'To find rows with NO match (an anti-join, such as customers who never ordered), use either LEFT JOIN ... WHERE o.order_id IS NULL or NOT EXISTS (SELECT 1 FROM dbo.orders o WHERE o.customer_id = c.customer_id). Prefer NOT EXISTS when nullable columns could trip up NOT IN.',
            ],
            codeBlocks: [
              {
                title: 'Spot inactive customers with NOT EXISTS vs. LEFT JOIN',
                language: 'sql',
                code: `SELECT c.customer_id, c.full_name, o.order_id, o.total_amount
FROM dbo.customers AS c
LEFT JOIN dbo.orders AS o
    ON  o.customer_id = c.customer_id
    AND o.placed_at >= '2026-06-01'
    AND o.placed_at <  '2026-07-01'
ORDER BY c.customer_id;`,
                explanation: 'Keeping the date filter inside the ON clause filters the right-hand orders BEFORE outer-row preservation, so customers with zero June orders remain with NULL order columns.',
                runnable: true,
                expectedOutput: `customer_id  full_name     order_id  total_amount
-----------  ------------  --------  ------------
12           Priya Nair    1062      38.50
13           Marcus Cole   NULL      NULL`,
              },
            ],
          },
          {
            heading: 'The ON vs. WHERE Trap Explained',
            body: [
              'Remember the logical order: SQL Server evaluates ON while building the join result, preserves unmatched left rows padded with NULL, and THEN evaluates WHERE. If WHERE says o.placed_at >= \'2026-06-01\', every preserved NULL row fails the check (NULL >= date is UNKNOWN, not TRUE) and gets thrown away.',
              'Filter the preserved (left) table in WHERE, and filter the optional (right) table in ON.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Use NOT IN With a Nullable Subquery',
              text: 'If dbo.orders.customer_id contains even a single NULL, WHERE c.customer_id NOT IN (SELECT customer_id FROM dbo.orders) returns ZERO rows because x <> NULL is UNKNOWN. Always use NOT EXISTS instead.',
            },
          },
          {
            heading: 'FULL OUTER JOIN for Reconciliation',
            body: [
              'When reconciling ByteBite’s ledger against Stripe payouts, FULL OUTER JOIN surfaces both missing payouts (order exists, payout is NULL) and orphan payouts (payout exists, order is NULL) in one query. Use COALESCE(o.order_id, p.order_id) to display a unified key.',
              'Always explicitly qualify every column with its table alias in multi-table joins so schema changes later never cause "Ambiguous column name" errors.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Prefer LEFT Over RIGHT Joins',
              text: 'Every RIGHT JOIN can be rewritten as a LEFT JOIN by swapping table order. Teams standardize on LEFT JOIN because reading top-to-bottom preserved tables is far easier during code reviews.',
            },
          },
        ],
        exercise: {
          prompt: 'You want all customers and their June 2026 orders (keeping customers with zero June orders). Where should the condition o.placed_at >= \'2026-06-01\' go?',
          options: [
            'In the WHERE clause.',
            'In the ON clause of the LEFT JOIN.',
            'In the HAVING clause.',
            'In the ORDER BY clause.',
          ],
          answer: 'In the ON clause of the LEFT JOIN.',
          explanation:
            'Placing a filter on the optional right table in WHERE discards all unmatched NULL-padded rows, effectively turning the LEFT JOIN into an INNER JOIN. Keep it in ON.',
        },
        toolbox: ['LEFT / FULL OUTER JOIN', 'ON vs. WHERE Trap', 'NOT EXISTS Anti-Join', 'Avoid Nullable NOT IN', 'Table Aliases'],
      },
      {
        id: 'mssql-cross-outer-apply',
        title: 'CROSS APPLY & OUTER APPLY (Top-N Per Group & TVFs)',
        subtitle: 'T-SQL’s secret weapon—correlated table joins like PostgreSQL LATERAL',
        readTimeMinutes: 7,
        visualId: 'mssql-apply',
        storyHook:
          'When ByteBite’s mobile app needed "every customer’s 2 most recent orders—including brand-new customers with zero orders," the team replaced a clunky ROW_NUMBER() subquery with a razor-sharp 6-line OUTER APPLY.',
        sections: [
          {
            heading: 'What APPLY Does (Think: For Each Row, Run This Subquery)',
            body: [
              'Standard JOINs evaluate both tables independently and then match them—you cannot pass a left-table column into a subquery or Table-Valued Function (TVF) on the right. APPLY removes that limitation: it evaluates the right-side table expression once per row from the left side (equivalent to LATERAL JOIN in PostgreSQL and Oracle 12c+).',
              'CROSS APPLY acts like an INNER JOIN: if the right side returns 0 rows for a customer, that customer is dropped. OUTER APPLY acts like a LEFT JOIN: the customer is preserved with NULLs for the right-side columns.',
            ],
            codeBlocks: [
              {
                title: 'Top 2 most recent orders per customer using OUTER APPLY',
                language: 'sql',
                code: `SELECT
    c.customer_id,
    c.full_name,
    recent.order_id,
    recent.placed_at,
    recent.total_amount
FROM dbo.customers AS c
OUTER APPLY (
    SELECT TOP (2) o.order_id, o.placed_at, o.total_amount
    FROM dbo.orders AS o
    WHERE o.customer_id = c.customer_id
    ORDER BY o.placed_at DESC, o.order_id DESC
) AS recent
ORDER BY c.customer_id, recent.placed_at DESC;`,
                explanation: 'Returns each customer plus up to 2 recent orders. With an index on (customer_id, placed_at DESC), SQL Server performs a tiny Top-N seek per customer instead of sorting the entire orders table.',
                runnable: true,
                expectedOutput: `customer_id  full_name     order_id  placed_at                total_amount
-----------  ------------  --------  -----------------------  ------------
12           Priya Nair    1062      2026-06-15 19:50:00.000  38.50
12           Priya Nair    1048      2026-06-14 12:15:00.000  21.00
13           Marcus Cole   NULL      NULL                     NULL`,
              },
            ],
          },
          {
            heading: 'Calling Table-Valued Functions & Reuse of Calculated Columns',
            body: [
              'CROSS APPLY is mandatory when calling a parameterized inline Table-Valued Function (iTVF) with column values from a table—for example, CROSS APPLY dbo.fn_order_taxes(o.order_id, o.restaurant_id) AS t. It also pairs beautifully with STRING_SPLIT(c.tags, \',\') to shred comma-separated strings into rows.',
              'Developers also use CROSS APPLY (VALUES (...)) to define reusable calculated expressions cleanly so you do not have to copy-paste a complex CASE formula four times across SELECT, WHERE, and ORDER BY.',
            ],
            codeBlocks: [
              {
                title: 'Reuse calculated expressions cleanly with CROSS APPLY (VALUES)',
                language: 'sql',
                code: `SELECT
    o.order_id,
    calc.subtotal_with_tax,
    calc.subtotal_with_tax * 0.15 AS suggested_tip
FROM dbo.orders AS o
CROSS APPLY (
    VALUES (o.total_amount * 1.0825)
) AS calc (subtotal_with_tax);`,
                explanation: 'Computes subtotal_with_tax once and lets later expressions reference it by name without a nested subquery.',
                runnable: true,
                expectedOutput: `order_id  subtotal_with_tax  suggested_tip
--------  -----------------  -------------
1062      41.676250          6.25143750
1048      22.732500          3.40987500`,
              },
            ],
          },
          {
            heading: 'When to Choose APPLY vs. Window Functions',
            body: [
              'For Top-N per group against a SMALL outer table (e.g., 50 customers or 40 restaurants) with a supporting index on the inner table (customer_id, placed_at DESC), OUTER APPLY is blazingly fast because it seeks only N rows per group.',
              'If you are querying ALL rows across a massive outer table (e.g., 2 million customers), ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY placed_at DESC) often wins because SQL Server can execute a single sequential scan and hash/stream aggregate instead of 2 million nested-loop seeks.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Quick Mental Model',
              text: 'CROSS APPLY ≈ INNER JOIN LATERAL. OUTER APPLY ≈ LEFT JOIN LATERAL. Always verify whether you have an index matching the inner WHERE + ORDER BY.',
            },
          },
        ],
        exercise: {
          prompt: 'Which operator returns every customer along with their 2 most recent orders, keeping customers who have placed zero orders?',
          options: [
            'CROSS APPLY',
            'OUTER APPLY',
            'CROSS JOIN',
            'FULL OUTER APPLY',
          ],
          answer: 'OUTER APPLY',
          explanation:
            'OUTER APPLY preserves all rows from the left table and fills right-side columns with NULL when the correlated expression returns zero rows. CROSS APPLY drops unmatched left rows.',
        },
        toolbox: ['CROSS APPLY', 'OUTER APPLY', 'Top-N Per Group', 'Inline TVFs', 'CROSS APPLY (VALUES)'],
      },
      {
        id: 'mssql-groupby-rollup-cte',
        title: 'GROUP BY, ROLLUP, CUBE, CTEs & Recursive MAXRECURSION',
        subtitle: 'Multi-level revenue subtotals and hierarchical tree queries in T-SQL',
        readTimeMinutes: 7,
        storyHook:
          'ByteBite’s CFO wanted a single SQL report showing daily revenue by city, city subtotals, AND the grand total across all cities. Instead of stitching three UNION ALL queries together, ROLLUP delivered it in one clean pass.',
        sections: [
          {
            heading: 'GROUP BY, HAVING, ROLLUP & CUBE',
            body: [
              'WHERE filters raw rows BEFORE grouping; HAVING filters aggregated groups AFTER grouping. Beyond basic GROUP BY, T-SQL supports ROLLUP(city, cuisine_type) to add hierarchical subtotals (city + cuisine → city subtotal → grand total) and CUBE(city, cuisine_type) to emit every combination including cuisine-only subtotals.',
              'Use the GROUPING(city) function (returns 1 if the row is a subtotal generated by ROLLUP/CUBE, 0 otherwise) to distinguish a real NULL city from a grand-total summary row.',
            ],
            codeBlocks: [
              {
                title: 'City & cuisine revenue with subtotals via ROLLUP',
                language: 'sql',
                code: `SELECT
    CASE WHEN GROUPING(r.city) = 1 THEN 'ALL CITIES' ELSE r.city END AS city,
    CASE WHEN GROUPING(r.cuisine_type) = 1 THEN 'ALL CUISINES' ELSE r.cuisine_type END AS cuisine,
    COUNT(o.order_id) AS order_count,
    SUM(o.total_amount) AS revenue
FROM dbo.orders AS o
INNER JOIN dbo.restaurants AS r
    ON r.restaurant_id = o.restaurant_id
GROUP BY ROLLUP (r.city, r.cuisine_type);`,
                explanation: 'Uses GROUPING() to label ROLLUP subtotal and grand-total rows cleanly instead of displaying confusing NULLs.',
                runnable: true,
                expectedOutput: `city        cuisine       order_count  revenue
----------  ------------  -----------  --------
Austin      Ramen         14           284.50
Austin      Tacos         21           312.00
Austin      ALL CUISINES  35           596.50
ALL CITIES  ALL CUISINES  35           596.50`,
              },
            ],
          },
          {
            heading: 'Common Table Expressions (CTEs) in T-SQL',
            body: [
              'A CTE starts with WITH cte_name AS (...) and gives you readable, modular building blocks for a single statement. Note two classic T-SQL quirks: (1) ALWAYS terminate the previous statement with a semicolon (;) before WITH—engineers commonly write ;WITH ... AS (...) defensively, and (2) unlike PostgreSQL, T-SQL does NOT use the RECURSIVE keyword for recursive CTEs.',
              'A CTE is NOT materialized into tempdb automatically; SQL Server inlines it into the query plan. If you need to reference an expensive aggregation three times, materialize it once into a #temp table instead.',
            ],
            codeBlocks: [
              {
                title: 'Recursive CTE generating a 7-day calendar with MAXRECURSION',
                language: 'sql',
                code: `;WITH dates AS (
    SELECT CAST('2026-06-15' AS DATE) AS dt          -- anchor member
    UNION ALL
    SELECT DATEADD(DAY, 1, dt)                       -- recursive member
    FROM dates
    WHERE dt < '2026-06-21'
)
SELECT dt
FROM dates
OPTION (MAXRECURSION 100);`,
                explanation: 'No RECURSIVE keyword is used in T-SQL. SQL Server stops automatically after 100 recursions by default unless overridden with OPTION (MAXRECURSION n) (0 = unlimited).',
                runnable: true,
                expectedOutput: `dt
----------
2026-06-15
2026-06-16
2026-06-17
2026-06-18
2026-06-19
2026-06-20
2026-06-21`,
              },
            ],
          },
          {
            heading: 'Preventing Runaway Recursive Loops',
            body: [
              'SQL Server enforces a default recursion limit of 100 levels. If a recursive CTE traverses a 365-day calendar or a deep category tree, it throws Error 530 ("The maximum recursion 100 has been exhausted"). Adding OPTION (MAXRECURSION 366) raises the ceiling safely.',
              'Avoid OPTION (MAXRECURSION 0) on cyclic user data (like menu parent categories) unless you track visited IDs—otherwise a cycle will spin forever until the query times out.',
            ],
            callout: {
              type: 'watch-out',
              title: 'No RECURSIVE Keyword in T-SQL',
              text: 'Writing WITH RECURSIVE cte AS (...) works in PostgreSQL and MySQL 8, but fails with a syntax error in SQL Server. Simply write ;WITH cte AS (...).',
            },
          },
        ],
        exercise: {
          prompt: 'How do you allow a T-SQL recursive CTE to generate 365 daily rows without hitting the default recursion limit?',
          options: [
            'Write WITH RECURSIVE (365) at the top of the CTE.',
            'Append OPTION (MAXRECURSION 365) to the outer SELECT query.',
            'Switch the database compatibility level to 160.',
            'Replace UNION ALL with UNION.',
          ],
          answer: 'Append OPTION (MAXRECURSION 365) to the outer SELECT query.',
          explanation:
            'SQL Server defaults to 100 recursion levels and throws Error 530 if exceeded. Adding OPTION (MAXRECURSION 365) raises the cap for that statement.',
        },
        toolbox: ['GROUP BY ROLLUP / CUBE', 'GROUPING()', ';WITH CTE', 'No RECURSIVE Keyword', 'OPTION (MAXRECURSION)'],
      },
    ],
  },
  {
    id: 'mssql-ch6-functions-json',
    track: 'sqlserver',
    numberLabel: 'Lesson 6',
    title: 'T-SQL Built-in Functions & JSON',
    tagline: 'Write crisp null handling, modern string/date expressions, and native JSON pipelines right in SQL Server.',
    summary:
      'Choose correctly between ISNULL(), COALESCE(), NULLIF(), IIF(), and CASE; format and aggregate with STRING_AGG, CONCAT_WS, FORMAT, DATEADD, DATEDIFF, and EOMONTH; and parse or emit JSON with JSON_VALUE, JSON_QUERY, OPENJSON, and FOR JSON PATH.',
    topics: [
      {
        id: 'mssql-isnull-coalesce-iif',
        title: 'ISNULL() vs. COALESCE(), NULLIF(), IIF() & CASE',
        subtitle: 'Subtle return-type rules that silently truncate strings or change decimals',
        readTimeMinutes: 6,
        storyHook:
          'ByteBite’s delivery dashboard replaced NULL promo codes with \'NO PROMO APPLIED\' using ISNULL(promo_code, \'NO PROMO APPLIED\'). Because promo_code was VARCHAR(6), SQL Server silently chopped the fallback message down to \'NO PRO\'!',
        sections: [
          {
            heading: 'ISNULL() vs. COALESCE(): The Return-Type Trap',
            body: [
              'ISNULL(expr, fallback) is T-SQL-specific, accepts strictly 2 arguments, and always takes the EXACT data type and length of the FIRST argument. If promo_code is VARCHAR(6), \'NO PROMO APPLIED\' gets truncated to 6 characters.',
              'COALESCE(expr1, expr2, ..., exprN) is ANSI-standard, accepts 2 or more arguments, and chooses the data type with the highest precedence across ALL arguments (e.g., returning the widest string or DECIMAL over INT). Note that COALESCE expands internally to a CASE expression, so SQL Server can evaluate a subquery argument twice!',
            ],
            codeBlocks: [
              {
                title: 'See ISNULL truncation vs. COALESCE type precedence',
                language: 'sql',
                code: `DECLARE @promo VARCHAR(6) = NULL;

SELECT
    ISNULL(@promo, 'NO PROMO APPLIED')   AS isnull_truncated,
    COALESCE(@promo, 'NO PROMO APPLIED') AS coalesce_full,
    NULLIF(0, 0)                         AS safe_zero_to_null,
    IIF(45.00 >= 30.00, 'Free Delivery', '$4.99 Fee') AS fee_tier;`,
                explanation: 'Shows ISNULL truncating to the length of @promo (VARCHAR(6)), COALESCE preserving the full string, NULLIF preventing divide-by-zero, and IIF for concise binary conditions.',
                runnable: true,
                expectedOutput: `isnull_truncated  coalesce_full     safe_zero_to_null  fee_tier
----------------  ----------------  -----------------  -------------
NO PRO            NO PROMO APPLIED  NULL               Free Delivery`,
              },
            ],
          },
          {
            heading: 'NULLIF(), IIF() & Searched CASE',
            body: [
              'NULLIF(a, b) returns NULL if a = b, otherwise returns a. Its killer use case is guarding divisions: total_revenue / NULLIF(order_count, 0) turns zero denominators into NULL instead of crashing the query with Error 8134 (Divide by zero).',
              'IIF(condition, true_val, false_val) is compact shorthand for a two-branch CASE expression. For three or more branches—like labeling order tiers Small, Medium, Large—always prefer explicit CASE WHEN ... THEN ... ELSE ... END for readability.',
            ],
            tablePreview: {
              title: 'Quick Comparison: ISNULL vs. COALESCE',
              columns: ['Feature', 'ISNULL()', 'COALESCE()'],
              rows: [
                ['Standard', 'T-SQL specific', 'ANSI SQL standard'],
                ['Max Arguments', 'Strictly 2', '2 or more'],
                ['Result Data Type', 'Always 1st argument type', 'Highest precedence among all'],
                ['Subquery Evaluation', 'Evaluated once', 'May evaluate twice'],
              ],
              caption: 'Use COALESCE for ANSI portability and multiple fallbacks; use ISNULL when you strictly want the first argument’s type and single evaluation.',
            },
          },
          {
            heading: 'CASE Expression Evaluation Gotcha',
            body: [
              'CASE evaluates WHEN branches top-to-bottom and stops at the first TRUE match. Always place the most restrictive condition first (e.g., total_amount >= 100 before total_amount >= 50).',
              'Never write CASE col WHEN NULL THEN ...—that is a simple equality check where NULL = NULL is UNKNOWN. Always use searched CASE: CASE WHEN col IS NULL THEN ... END.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Avoid Non-Nullability Assumptions With ISNULL in Computed Columns',
              text: 'In SQL Server, ISNULL(col, 0) is treated as NOT NULL by the metadata engine when creating persisted computed columns or indexed views, whereas COALESCE(col, 0) can remain nullable.',
            },
          },
        ],
        exercise: {
          prompt: 'If @code is declared as VARCHAR(4) = NULL, what does SELECT ISNULL(@code, \'UNKNOWN\'); return?',
          options: [
            '\'UNKNOWN\'',
            '\'UNKN\'',
            'NULL',
            'A runtime truncation error',
          ],
          answer: '\'UNKN\'',
          explanation:
            'ISNULL() strictly adopts the data type and length of its first argument (VARCHAR(4)), silently truncating \'UNKNOWN\' to \'UNKN\'. Use COALESCE() to keep the full string.',
        },
        toolbox: ['ISNULL() vs COALESCE()', 'NULLIF(x, 0)', 'IIF()', 'Searched CASE', 'Highest Type Precedence'],
      },
      {
        id: 'mssql-string-date-funcs',
        title: 'STRING_AGG, CONCAT_WS, FORMAT, DATEADD, DATEDIFF & EOMONTH',
        subtitle: 'Modern T-SQL text and calendar helpers (and the FORMAT performance trap)',
        readTimeMinutes: 6,
        storyHook:
          'Legacy SQL Server scripts used unreadable FOR XML PATH(\'\') hacks just to join menu item names with commas. SQL Server 2017+ finally gave T-SQL clean helpers like STRING_AGG and CONCAT_WS—plus powerful date math with DATEADD, DATEDIFF, and EOMONTH.',
        sections: [
          {
            heading: 'Modern String Aggregation & Safe Concatenation',
            body: [
              'STRING_AGG(expr, separator) WITHIN GROUP (ORDER BY ...) concatenates rows into one delimited string per group—replacing the old FOR XML PATH trick. Note that STRING_AGG ignores NULL values automatically and throws an error if the result exceeds 8,000 bytes unless you cast the input to NVARCHAR(MAX) or VARCHAR(MAX).',
              'CONCAT_WS(separator, a, b, c) joins values with a separator and automatically skips NULLs (great for building full addresses without dangling commas). Plain + concatenation turns the whole result NULL if any single operand is NULL!',
            ],
            codeBlocks: [
              {
                title: 'Aggregate order items and format clean customer labels',
                language: 'sql',
                code: `SELECT
    o.order_id,
    STRING_AGG(CAST(m.item_name AS NVARCHAR(MAX)), ', ')
        WITHIN GROUP (ORDER BY m.item_name) AS items_ordered,
    CONCAT_WS(', ', c.city, c.state_code, c.postal_code) AS delivery_area
FROM dbo.orders AS o
INNER JOIN dbo.customers AS c     ON c.customer_id = o.customer_id
INNER JOIN dbo.order_items AS oi  ON oi.order_id = o.order_id
INNER JOIN dbo.menu_items AS m    ON m.item_id = oi.item_id
GROUP BY o.order_id, c.city, c.state_code, c.postal_code;`,
                explanation: 'Uses STRING_AGG with WITHIN GROUP ordering (cast to MAX to avoid 8,000-byte overflow) and NULL-safe CONCAT_WS.',
                runnable: true,
                expectedOutput: `order_id  items_ordered                  delivery_area
--------  -----------------------------  ---------------------
1062      Pork Gyoza, Spicy Miso Ramen   Austin, TX, 78701`,
              },
            ],
          },
          {
            heading: 'Date Math: DATEADD, DATEDIFF & EOMONTH',
            body: [
              'DATEADD(datepart, number, date) shifts a date forward or backward (e.g., DATEADD(MINUTE, 30, placed_at) for estimated delivery). EOMONTH(date, [month_offset]) returns the last day of that month—super clean for monthly billing cutoffs.',
              'Be careful with DATEDIFF(datepart, start, end): it counts boundary crossings, NOT elapsed full units. DATEDIFF(YEAR, \'2025-12-31\', \'2026-01-01\') returns 1 even though only 1 day passed! For large ranges (milliseconds across months), use DATEDIFF_BIG() to avoid INT overflow.',
            ],
            codeBlocks: [
              {
                title: 'Delivery SLA and billing cycle calculations',
                language: 'sql',
                code: `SELECT
    DATEADD(MINUTE, 35, '2026-06-15 19:00:00')          AS eta,
    DATEDIFF(MINUTE, '2026-06-15 19:00:00', '2026-06-15 19:28:00') AS prep_mins,
    EOMONTH('2026-02-10')                               AS feb_month_end,
    FORMAT(CAST(1234.5 AS DECIMAL(10,2)), 'C', 'en-US') AS formatted_usd;`,
                explanation: 'Demonstrates DATEADD, DATEDIFF, EOMONTH, and locale-aware currency formatting with FORMAT().',
                runnable: true,
                expectedOutput: `eta                  prep_mins  feb_month_end  formatted_usd
-------------------  ---------  -------------  -------------
2026-06-15 19:35:00  28         2026-02-28     $1,234.50`,
              },
            ],
          },
          {
            heading: 'The FORMAT() Performance Trap',
            body: [
              'FORMAT(value, format_string, culture) is super convenient for pretty-printing dates and currencies (\'$1,234.50\'), because it leverages the .NET CLR under the hood. However, that CLR call is dramatically slower than native T-SQL CONVERT().',
              'On a 10-row summary report, FORMAT() is fine. On a 1-million-row export, replace FORMAT() with CONVERT(VARCHAR(10), placed_at, 23) (ISO YYYY-MM-DD) or let the application UI format dates and currency.',
            ],
            callout: {
              type: 'watch-out',
              title: 'DATEDIFF Counts Boundaries, Not Full Elapsed Time',
              text: 'DATEDIFF(HOUR, \'10:59\', \'11:01\') returns 1 because it crossed the 11:00 hour boundary, even though only 2 minutes elapsed. Measure in minutes or seconds and divide for accurate durations.',
            },
          },
        ],
        exercise: {
          prompt: 'What does SELECT DATEDIFF(YEAR, \'2025-12-31\', \'2026-01-01\'); return in SQL Server?',
          options: [
            '0',
            '1',
            '365',
            '0.0027',
          ],
          answer: '1',
          explanation:
            'DATEDIFF counts how many year boundaries are crossed between start and end. Moving from Dec 31, 2025 to Jan 1, 2026 crosses 1 year boundary.',
        },
        toolbox: ['STRING_AGG', 'CONCAT_WS', 'DATEADD / DATEDIFF', 'EOMONTH', 'FORMAT vs CONVERT'],
      },
      {
        id: 'mssql-json-openjson',
        title: 'JSON in SQL Server: JSON_VALUE, JSON_QUERY, OPENJSON & FOR JSON PATH',
        subtitle: 'Querying webhook payloads and emitting nested API JSON directly from T-SQL',
        readTimeMinutes: 7,
        storyHook:
          'Delivery partners send ByteBite webhook payloads containing nested driver metadata and item modifiers as JSON strings. Using ISJSON(), JSON_VALUE(), OPENJSON(), and FOR JSON PATH, SQL Server ingests and serves that JSON without leaving the database.',
        sections: [
          {
            heading: 'Validating and Extracting: ISJSON, JSON_VALUE & JSON_QUERY',
            body: [
              'In SQL Server 2016–2022, JSON is typically stored in NVARCHAR(MAX) guarded by a CHECK (ISJSON(payload) = 1) constraint. SQL Server 2025 adds a native binary JSON type, while 2019/2022 optimize text JSON via built-in functions and computed columns.',
              'Use JSON_VALUE(json, \'$.path\') to extract a single scalar value (string, number, boolean)—it returns NVARCHAR(4000) or NULL if the path points to an object/array. Use JSON_QUERY(json, \'$.path\') when you want to extract an entire nested JSON object or array.',
            ],
            codeBlocks: [
              {
                title: 'Validate and extract scalar and array fields from webhook JSON',
                language: 'sql',
                code: `DECLARE @payload NVARCHAR(MAX) = N'{
  "order_id": 1062,
  "driver": { "name": "Elena", "rating": 4.9 },
  "tags": ["contactless", "vip"]
}';

SELECT
    ISJSON(@payload)                         AS is_valid_json,
    JSON_VALUE(@payload, '$.driver.name')    AS driver_name,
    JSON_QUERY(@payload, '$.tags')           AS delivery_tags;`,
                explanation: 'ISJSON confirms valid syntax, JSON_VALUE extracts scalar text, and JSON_QUERY returns the raw JSON array.',
                runnable: true,
                expectedOutput: `is_valid_json  driver_name  delivery_tags
-------------  -----------  ----------------------
1              Elena        ["contactless", "vip"]`,
              },
            ],
          },
          {
            heading: 'Shredding JSON Arrays into Rows With OPENJSON()',
            body: [
              'OPENJSON() is a table-valued function that parses JSON objects or arrays into relational rows. Pair it with a WITH (...) schema clause to strongly type every column—and combine it with CROSS APPLY to shred a JSON column across an entire table.',
              'To index a frequently queried JSON field in SQL Server 2019/2022, add a non-persisted computed column like driver_name AS JSON_VALUE(payload, \'$.driver.name\') and create a standard B-tree index on that computed column.',
            ],
            codeBlocks: [
              {
                title: 'Shred an incoming order-items JSON array into typed rows',
                language: 'sql',
                code: `DECLARE @items NVARCHAR(MAX) = N'[
  {"item_id": 201, "qty": 2, "unit_price": 15.50},
  {"item_id": 202, "qty": 1, "unit_price": 8.25}
]';

SELECT item_id, qty, unit_price
FROM OPENJSON(@items)
WITH (
    item_id    INT            '$.item_id',
    qty        INT            '$.qty',
    unit_price DECIMAL(10, 2) '$.unit_price'
);`,
                explanation: 'Explicit schema mapping in WITH (...) converts JSON keys directly into strongly typed relational columns ready for INSERT INTO dbo.order_items.',
                runnable: true,
                expectedOutput: `item_id  qty  unit_price
-------  ---  ----------
201      2    15.50
202      1    8.25`,
              },
            ],
          },
          {
            heading: 'Generating Nested JSON Responses With FOR JSON PATH',
            body: [
              'To send structured JSON straight to an API or microservice, append FOR JSON PATH to any SELECT. Dot-separated column aliases (like [customer.name]) automatically create nested JSON objects! Add WITHOUT_ARRAY_WRAPPER if you expect a single JSON object rather than an array.',
              'Remember: use JSON_VALUE with strict mode (\'strict $.driver.name\') when a missing key should raise an error rather than silently returning NULL.',
            ],
            codeBlocks: [
              {
                title: 'Emit nested ByteBite order JSON directly from relational tables',
                language: 'sql',
                code: `SELECT
    o.order_id,
    c.full_name AS [customer.name],
    o.total_amount
FROM dbo.orders AS o
INNER JOIN dbo.customers AS c ON c.customer_id = o.customer_id
WHERE o.order_id = 1062
FOR JSON PATH, WITHOUT_ARRAY_WRAPPER;`,
                explanation: 'Dot-notation alias [customer.name] nests customer cleanly inside the output JSON object.',
                runnable: true,
                expectedOutput: `{"order_id":1062,"customer":{"name":"Priya Nair"},"total_amount":38.50}`,
              },
            ],
          },
        ],
        exercise: {
          prompt: 'Which T-SQL function extracts a nested JSON array or object (rather than a single scalar value)?',
          options: [
            'JSON_VALUE()',
            'JSON_QUERY()',
            'ISJSON()',
            'FOR JSON AUTO',
          ],
          answer: 'JSON_QUERY()',
          explanation:
            'JSON_VALUE() returns only scalar values (and returns NULL for objects/arrays). JSON_QUERY() extracts raw JSON objects and arrays.',
        },
        toolbox: ['ISJSON()', 'JSON_VALUE()', 'JSON_QUERY()', 'OPENJSON WITH (...)', 'FOR JSON PATH'],
      },
    ],
  },
];
