import type { Chapter } from '../../types/curriculum';

export const sqlPart2Chapters: Chapter[] = [
  {
    id: 'sql-ch5',
    track: 'sql',
    numberLabel: 'Chapter 5',
    title: 'ALTER: Rewriting the Past',
    tagline:
      'If I had it to do over again, I would have gone for a bubble bath—or used ALTER TABLE.',
    summary:
      'Learn how to renovate existing tables without losing a single row of data: rename tables, add and position columns with FIRST/AFTER, rename or retype columns with CHANGE and MODIFY, drop unused columns, and combine string functions with UPDATE to split non-atomic columns.',
    topics: [
      {
        id: 'sql-ch5-add-position',
        title: 'Adding & Positioning Columns (ADD, FIRST, AFTER)',
        subtitle: 'Giving Greg’s my_contacts a phone number without losing existing contacts',
        readTimeMinutes: 7,
        pdfPages: '197–202 (PDF pp. 229–234)',
        storyHook:
          'Ever wished you could fix a design mistake you made six months ago without dropping the whole table and re-typing every contact? Greg wants to add a phone column to my_contacts—and keep Jillian, Amanda, Ed, and Jo-Ann safely intact.',
        sections: [
          {
            heading: 'We need to make some changes—without losing data',
            body: [
              'Back in Chapter 4, you saw how ALTER TABLE saved Greg from dropping my_contacts just to add an AUTO_INCREMENT primary key column named contact_id. Now Greg realizes he forgot to store phone numbers!',
              'Instead of rebuilding the table from scratch, ALTER TABLE lets you append a brand-new column directly onto a live table full of records. Existing rows simply get NULL (or the column default) in the new column until you populate them.',
            ],
            tablePreview: {
              title: 'my_contacts (before adding phone)',
              columns: ['contact_id', 'last_name', 'first_name', 'email'],
              rows: [
                [1, 'Anderson', 'Jillian', 'jill_anderson@breakneckpizza.com'],
                [2, 'Joffe', 'Amanda', 'aj@breakneckpizza.com'],
                [3, 'News', 'Ed', 'ed99@mysoftware.com'],
                [4, 'Round', 'Jo-Ann', 'joann_r@breakneckpizza.com'],
              ],
              caption:
                'Greg wants a phone column here—without wiping out any existing rows.',
            },
            codeBlocks: [
              {
                title: 'MySQL (Head First SQL): Add phone at the end of my_contacts',
                language: 'sql',
                code: `ALTER TABLE my_contacts
ADD COLUMN phone VARCHAR(10);`,
                explanation:
                  'Without a position keyword, ADD COLUMN appends phone as the very last column in the table. VARCHAR(10) fits a 10-digit US phone number without dashes.',
                runnable: false,
                expectedOutput:
                  'Query OK, 0 rows affected — column phone VARCHAR(10) added to the end of my_contacts.',
              },
              {
                title: 'Add a phone column to a draft copy (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS contacts_draft;
CREATE TABLE contacts_draft (
  contact_id INTEGER PRIMARY KEY AUTOINCREMENT,
  last_name TEXT,
  first_name TEXT,
  email TEXT
);
INSERT INTO contacts_draft (last_name, first_name, email) VALUES
  ('Anderson', 'Jillian', 'jill_anderson@breakneckpizza.com'),
  ('Joffe', 'Amanda', 'aj@breakneckpizza.com');

ALTER TABLE contacts_draft ADD COLUMN phone VARCHAR(10);
PRAGMA table_info(contacts_draft);`,
                explanation:
                  'Watch ADD COLUMN in action inside the browser sandbox without mutating the shared my_contacts table: all existing rows stay intact and phone appears as the new final column.',
                runnable: true,
                expectedOutput:
                  'Columns: contact_id, last_name, first_name, email, phone.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch that VARCHAR(10) assumption!',
              text: 'Choosing VARCHAR(10) assumes every contact has a 10-digit US phone number with no dashes, spaces, or international country codes. Always think about global formats before locking in a tight column length!',
            },
          },
          {
            heading: 'Placing new columns with FIRST, AFTER, and ordinal keywords',
            body: [
              'By default, a newly added column lands at the end of the table. Need it somewhere specific—say, right after first_name so names and phone numbers sit together? Tack on the AFTER keyword followed by the column name.',
              'In MySQL, you can position a new column with FIRST (puts it at position 1), AFTER column_name, or even BEFORE column_name, LAST, SECOND, THIRD, FOURTH, and so on.',
            ],
            codeBlocks: [
              {
                title: 'MySQL: Position phone right after first_name',
                language: 'sql',
                code: `ALTER TABLE my_contacts
ADD COLUMN phone VARCHAR(10)
AFTER first_name;`,
                explanation:
                  'AFTER tells MySQL exactly which existing column should precede the new column.',
                runnable: false,
                expectedOutput:
                  'Column order becomes: contact_id, last_name, first_name, phone, email, ...',
              },
              {
                title: 'MySQL: Add an ID column at the very beginning with FIRST',
                language: 'sql',
                code: `ALTER TABLE my_contacts
ADD COLUMN contact_id INT NOT NULL AUTO_INCREMENT FIRST,
ADD PRIMARY KEY (contact_id);`,
                explanation:
                  'FIRST places contact_id ahead of every existing column, and the second clause designates it as the primary key in the same ALTER TABLE statement.',
                runnable: false,
                expectedOutput:
                  'contact_id is inserted as the first column and populated sequentially for existing rows.',
              },
            ],
            callout: {
              type: 'anatomy',
              title: 'Anatomy of an ADD COLUMN clause',
              text: 'ALTER TABLE <table_name> ADD COLUMN <col_name> <DATA_TYPE> [NOT NULL | DEFAULT ...] [FIRST | AFTER <existing_col>]; — you can chain multiple ADD COLUMN clauses separated by commas.',
            },
          },
          {
            heading: 'Does physical column order actually matter in SQL?',
            body: [
              'If your new column ends up at the back of the table, don’t panic! Remember that SELECT lets you request columns in any order you want—SELECT first_name, phone, last_name FROM my_contacts; works regardless of disk layout.',
              'Still, keeping related columns grouped cleanly makes DESCRIBE output and SELECT * inspections much easier on human eyes during development.',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Schema Evolution',
              text: 'In MySQL, FIRST and AFTER are MySQL-specific extensions. PostgreSQL, SQLite, Snowflake, and BigQuery always append new columns to the end of a table—so in production analytics and cloud migrations, downstream queries should explicitly name columns instead of relying on SELECT * column order.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Do I have to use AFTER every time I add a column?',
            a: 'Nope! AFTER is completely optional. If you leave it off, SQL simply tacks the new column onto the end of the table.',
          },
          {
            q: 'What happens to existing rows when I add a new column?',
            a: 'Your existing rows stay right where they are! The new column starts out with NULL (or whatever DEFAULT value you specified) for every existing row until you UPDATE it.',
          },
          {
            q: 'Why did we leave out NOT NULL and AUTO_INCREMENT when adding phone?',
            a: 'Phone numbers aren’t sequentially generated IDs, and some contacts might not have a phone number yet—leaving out NOT NULL lets those contacts keep a NULL phone until we get their number.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil: Given my_contacts(contact_id, last_name, first_name, email), which ALTER TABLE statement adds a 10-character phone column right between first_name and email?',
          codeSnippet: `ALTER TABLE my_contacts
  ???`,
          options: [
            'ADD COLUMN phone VARCHAR(10) AFTER first_name;',
            'ADD COLUMN phone VARCHAR(10) FIRST;',
            'INSERT COLUMN phone VARCHAR(10) BEFORE email;',
            'ADD COLUMN phone INT(10) AFTER last_name;',
          ],
          answer: 'ADD COLUMN phone VARCHAR(10) AFTER first_name;',
          explanation:
            'Use ADD COLUMN followed by the column name, VARCHAR(10) (never INT for phone numbers—leading zeros and formatting would break!), and AFTER first_name to place it immediately before email.',
        },
        toolbox: [
          'ALTER TABLE ... ADD COLUMN: Inserts a new column into an existing table without deleting data.',
          'FIRST / AFTER col_name: Controls where a newly added column appears in MySQL.',
          'SELECT column order independence: Queries can return columns in any order regardless of table layout.',
        ],
      },
      {
        id: 'sql-ch5-extreme-makeover',
        title: 'Extreme Table Makeover: RENAME, CHANGE, MODIFY & DROP',
        subtitle: 'Turning the broken-down projekts table into a clean project_list',
        readTimeMinutes: 9,
        pdfPages: '203–216 (PDF pp. 235–248)',
        storyHook:
          'Welcome to Extreme Table Makeover! Today’s fixer-upper is a sorry little table called projekts with a misspelled name, a meaningless number column, jammed-together column names like descriptionofproj and contractoronjob, and a contractor column only 10 characters wide. Can we transform it without losing Murphy, Valdez, Keller, or Jackson?',
        sections: [
          {
            heading: 'Inspecting the disaster with DESCRIBE and renaming the table',
            body: [
              'Before touching a single column on an unfamiliar table, run DESCRIBE (or DESC) to inspect its column names, data types, NULL rules, and keys. That way you won’t accidentally truncate data when shrinking a type.',
              'Look at projekts: contractoronjob is VARCHAR(10)—barely long enough for "Jackson" (7 chars), and way too short for "Bob’s Mega Roofing"! First, let’s fix the misspelled table name with RENAME TO.',
            ],
            tablePreview: {
              title: 'projekts (before Extreme Table Makeover)',
              columns: ['number', 'descriptionofproj', 'contractoronjob'],
              rows: [
                [1, 'outside house painting', 'Murphy'],
                [2, 'kitchen remodel', 'Valdez'],
                [3, 'wood floor installation', 'Keller'],
                [4, 'roofing', 'Jackson'],
              ],
              caption:
                'The table and column names are clunky, there is no PRIMARY KEY, and contractoronjob is only VARCHAR(10).',
            },
            codeBlocks: [
              {
                title: 'MySQL (Head First SQL): Inspect projekts and rename to project_list',
                language: 'sql',
                code: `DESCRIBE projekts;

ALTER TABLE projekts
RENAME TO project_list;`,
                explanation:
                  'DESCRIBE reveals number is INT(11), descriptionofproj is VARCHAR(50), and contractoronjob is VARCHAR(10). RENAME TO gives the table a clear, properly spelled name while keeping all 4 rows.',
                runnable: false,
                expectedOutput:
                  'Table projekts renamed to project_list; all 4 rows preserved.',
              },
            ],
          },
          {
            heading: 'Dataville Alterations: CHANGE vs MODIFY',
            body: [
              'You already know the data in number, descriptionofproj, and contractoronjob is valid—we just hate the column names and tight types. Instead of creating duplicate columns and copying data, use CHANGE COLUMN to rename AND retype an existing column in one shot.',
              'We can even chain multiple CHANGE COLUMN clauses with a comma inside a single ALTER TABLE statement! And if you only want to resize or change a column’s data type WITHOUT renaming it, use the cleaner MODIFY COLUMN keyword instead.',
            ],
            codeBlocks: [
              {
                title: 'MySQL: Rename number -> proj_id (AUTO_INCREMENT PK) and retype columns',
                language: 'sql',
                code: `ALTER TABLE project_list
CHANGE COLUMN number proj_id INT NOT NULL AUTO_INCREMENT,
ADD PRIMARY KEY (proj_id);

ALTER TABLE project_list
CHANGE COLUMN descriptionofproj proj_desc VARCHAR(100),
CHANGE COLUMN contractoronjob con_name VARCHAR(30);

ALTER TABLE project_list
MODIFY COLUMN proj_desc VARCHAR(120);`,
                explanation:
                  'CHANGE COLUMN always requires the old name, the new name, and the data type—even if the type stays INT. Later, MODIFY COLUMN widens proj_desc to VARCHAR(120) without repeating the column name.',
                runnable: false,
                expectedOutput:
                  'proj_id becomes AUTO_INCREMENT PRIMARY KEY; proj_desc widened to VARCHAR(120); contractoronjob renamed to con_name VARCHAR(30).',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Changing data types can silently truncate—or error out!',
              text: 'If you change a column to an incompatible type, SQL throws an error and refuses the change. Worse, if the new type IS compatible but smaller—like VARCHAR(10) down to CHAR(1)—your data gets chopped off: "Bonzo" silently becomes "B"! Converting decimals to integers can also discard fractional data.',
            },
          },
          {
            heading: 'Adding the missing columns—and DROPPing one when plans change',
            body: [
              'To finish our home-improvement tracker, we still need the contractor’s phone number (con_phone), project start_date, and estimated cost (est_cost). We can add all three in one ALTER TABLE statement!',
              'Wait—the contractor just called to put the project on hold, so start_date isn’t needed anymore. Remember: extra unused columns force your RDBMS to work harder and waste storage. Use DROP COLUMN to remove start_date cleanly.',
            ],
            codeBlocks: [
              {
                title: 'MySQL: Add con_phone, start_date, est_cost, then DROP start_date',
                language: 'sql',
                code: `ALTER TABLE project_list
ADD COLUMN con_phone VARCHAR(10),
ADD COLUMN start_date DATE,
ADD COLUMN est_cost DECIMAL(7,2);

ALTER TABLE project_list
DROP COLUMN start_date;`,
                explanation:
                  'DECIMAL(7,2) holds up to 7 total digits with 2 digits after the decimal point (up to 99999.99). DROP COLUMN permanently removes start_date from project_list.',
                runnable: false,
                expectedOutput:
                  'project_list now has columns: proj_id, proj_desc, con_name, con_phone, est_cost.',
              },
              {
                title: 'Run the Extreme Table Makeover in SQLite (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS projekts;
DROP TABLE IF EXISTS project_list;
CREATE TABLE projekts (
  number INTEGER,
  descriptionofproj VARCHAR(50),
  contractoronjob VARCHAR(10)
);
INSERT INTO projekts VALUES
  (1, 'outside house painting', 'Murphy'),
  (2, 'kitchen remodel', 'Valdez'),
  (3, 'wood floor installation', 'Keller'),
  (4, 'roofing', 'Jackson');

ALTER TABLE projekts RENAME TO project_list;
ALTER TABLE project_list RENAME COLUMN number TO proj_id;
ALTER TABLE project_list RENAME COLUMN descriptionofproj TO proj_desc;
ALTER TABLE project_list RENAME COLUMN contractoronjob TO con_name;
ALTER TABLE project_list ADD COLUMN con_phone VARCHAR(10);
ALTER TABLE project_list ADD COLUMN start_date DATE;
ALTER TABLE project_list ADD COLUMN est_cost DECIMAL(7,2);
ALTER TABLE project_list DROP COLUMN start_date;

SELECT * FROM project_list;`,
                explanation:
                  'SQLite (and PostgreSQL) uses RENAME COLUMN old TO new instead of MySQL’s CHANGE COLUMN, and supports RENAME TO, ADD COLUMN, and DROP COLUMN natively!',
                runnable: true,
                expectedOutput:
                  '4 rows in project_list with columns: proj_id, proj_desc, con_name, con_phone, est_cost.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'DROP COLUMN deletes the data too!',
              text: 'Once you run DROP COLUMN, every value stored in that column vanishes permanently. Run a quick SELECT on the column first to double-check that nothing vital is hiding inside—having an extra column is far better than losing irreplaceable data.',
            },
          },
          {
            heading: 'DDL across MySQL, PostgreSQL, and Cloud Warehouses',
            body: [
              'Notice the subtle dialect divide: Head First SQL teaches MySQL’s CHANGE COLUMN and MODIFY COLUMN, whereas Standard SQL / PostgreSQL / SQLite separate renaming (ALTER TABLE ... RENAME COLUMN a TO b) from retyping (ALTER TABLE ... ALTER COLUMN a TYPE ...).',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Non-Destructive Schema Refactors',
              text: 'In cloud warehouses like BigQuery and Snowflake, dropping or shrinking a column in place is often restricted to protect time-travel snapshots and downstream views. Engineers typically add a new column or rebuild the table safely via CREATE OR REPLACE TABLE ... AS SELECT.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What if I want to reorder an existing column with MODIFY COLUMN—can I run ALTER TABLE project_list MODIFY COLUMN proj_desc AFTER con_name?',
            a: 'In Standard SQL (and older rules discussed in the book), you generally shouldn’t rely on MODIFY to shuffle existing columns around—adding a new column in the target spot and dropping the old one loses data unless handled carefully. And remember: you can always SELECT columns in any order you like!',
          },
          {
            q: 'Can I use CHANGE COLUMN to just change a data type by repeating the same column name twice?',
            a: 'Yes, ALTER TABLE my_table CHANGE COLUMN my_col my_col NEWTYPE; works, though MODIFY COLUMN my_col NEWTYPE is shorter and makes your intent crystal clear.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil: The contractor put the renovation on hold, so you want to remove start_date from project_list before it wastes space. Which SQL statement drops it cleanly?',
          options: [
            'ALTER TABLE project_list DROP COLUMN start_date;',
            'DROP COLUMN start_date FROM project_list;',
            'ALTER TABLE project_list DELETE COLUMN start_date;',
            'DELETE start_date FROM project_list;',
          ],
          answer: 'ALTER TABLE project_list DROP COLUMN start_date;',
          explanation:
            'DELETE removes rows, never columns! To remove a column from a table’s structure, use ALTER TABLE <table_name> DROP COLUMN <column_name>;.',
        },
        toolbox: [
          'ALTER TABLE ... RENAME TO: Renames an existing table without touching its rows.',
          'CHANGE COLUMN old new TYPE: Renames a column and sets its data type (comma-separate multiple changes).',
          'MODIFY COLUMN col TYPE: Changes only the data type (or constraints) of an existing column.',
          'DROP COLUMN col_name: Permanently removes a column and all data stored inside it.',
        ],
      },
      {
        id: 'sql-ch5-hooptie-pimp',
        title: 'Pimp My Table: Multi-Clause ALTER on hooptie',
        subtitle: 'Turning a sad used-car table into a sleek car_table without disturbing a single row',
        readTimeMinutes: 7,
        pdfPages: '217–220 (PDF pp. 249–252)',
        storyHook:
          'It’s time to turn your tired old hooptie table into a date magnet and take it to a level of table pimpification you never knew existed! We’re turning hooptie(color, year, make, mo, howmuch) into car_table(car_id, VIN, make, model, color, year, price) while preserving every Porsche Boxter, Jaguar XJ, and Cadillac Escalade.',
        sections: [
          {
            heading: 'Before and After: Planning every alteration carefully',
            body: [
              'Look closely at the Before and After tables below. Notice how columns aren’t just renamed—they’re reordered, a brand-new car_id primary key and VIN column appear up front, mo becomes model, and howmuch turns into a clean 2-decimal price.',
              'Watch the dependency order too: you MUST rename mo to model BEFORE you tell SQL to place color AFTER model!',
            ],
            tablePreview: {
              title: 'Before: hooptie',
              columns: ['color', 'year', 'make', 'mo', 'howmuch'],
              rows: [
                ['silver', 1998, 'Porsche', 'Boxter', 17992.54],
                [null, 2000, 'Jaguar', 'XJ', 15995],
                ['red', 2002, 'Cadillac', 'Escalade', 40215.9],
              ],
              caption:
                'Every car row must survive intact as we reshape the columns into car_table.',
            },
            codeBlocks: [
              {
                title: 'MySQL (Head First SQL): Pimp hooptie into car_table',
                language: 'sql',
                code: `ALTER TABLE hooptie
RENAME TO car_table;

ALTER TABLE car_table
ADD COLUMN car_id INT NOT NULL AUTO_INCREMENT FIRST,
ADD PRIMARY KEY (car_id);

ALTER TABLE car_table
ADD COLUMN VIN VARCHAR(17) SECOND,
CHANGE COLUMN mo model VARCHAR(20),
MODIFY COLUMN color VARCHAR(20) AFTER model,
MODIFY COLUMN year INT SIXTH,
CHANGE COLUMN howmuch price DECIMAL(7,2);`,
                explanation:
                  'First we rename hooptie to car_table. Next we add car_id as the first column and primary key. Finally we add VIN in position 2, rename mo to model (before moving color AFTER model!), move year to sixth, and convert howmuch to price DECIMAL(7,2).',
                runnable: false,
                expectedOutput:
                  'car_table created with columns: car_id, VIN, make, model, color, year, price and all 3 cars intact.',
              },
              {
                title: 'Pimp hooptie into car_table in SQLite (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS hooptie;
DROP TABLE IF EXISTS car_table;
CREATE TABLE hooptie (
  color TEXT,
  year INTEGER,
  make TEXT,
  mo TEXT,
  howmuch REAL
);
INSERT INTO hooptie VALUES
  ('silver', 1998, 'Porsche', 'Boxter', 17992.540),
  (NULL, 2000, 'Jaguar', 'XJ', 15995),
  ('red', 2002, 'Cadillac', 'Escalade', 40215.9);

ALTER TABLE hooptie RENAME TO car_table;
ALTER TABLE car_table RENAME COLUMN mo TO model;
ALTER TABLE car_table RENAME COLUMN howmuch TO price;
ALTER TABLE car_table ADD COLUMN VIN VARCHAR(17);

SELECT rowid AS car_id, VIN, make, model, color, year, printf('%.2f', price) AS price
FROM car_table;`,
                explanation:
                  'Because SQLite doesn’t support FIRST/SECOND/SIXTH in ALTER TABLE, we rename the table and columns in place, add VIN, and use SELECT to display the exact column order and 2-decimal price formatting!',
                runnable: true,
                expectedOutput:
                  '3 cars: Porsche Boxter (17992.54), Jaguar XJ (15995.00), Cadillac Escalade (40215.90).',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Always check DESCRIBE before shrinking or converting!',
              text: 'Before changing howmuch to DECIMAL(7,2), check the existing values: 17992.540 has 3 decimal places, so DECIMAL(7,2) safely rounds/stores 17992.54, 15995.00, and 40215.90 without truncating any dollar digits. (And note real-world US VINs are 17 characters, so VARCHAR(17) avoids cutting off the last character!)',
            },
          },
          {
            heading: 'After: The shiny new car_table (plus keys & AUTO_INCREMENT)',
            body: [
              'Once the alterations finish (and the VIN values are populated via UPDATE), our table matches the After spec down to the penny.',
              'What if you ever change your mind about a PRIMARY KEY or AUTO_INCREMENT later? You can remove a primary key without deleting its data using ALTER TABLE your_table DROP PRIMARY KEY;, and toggle AUTO_INCREMENT on or off with CHANGE.',
            ],
            tablePreview: {
              title: 'After: car_table',
              columns: ['car_id', 'VIN', 'make', 'model', 'color', 'year', 'price'],
              rows: [
                [1, 'RNKLK66N33G213481', 'Porsche', 'Boxter', 'silver', 1998, '17992.54'],
                [2, 'SAEDA44B175B04113', 'Jaguar', 'XJ', null, 2000, '15995.00'],
                [3, '3GYEK63NT2G280668', 'Cadillac', 'Escalade', 'red', 2002, '40215.90'],
              ],
              caption:
                'car_id is auto-incremented 1–3, price is formatted consistently to 2 decimals, and no existing data was lost.',
            },
            codeBlocks: [
              {
                title: 'MySQL: Drop AUTO_INCREMENT and PRIMARY KEY safely',
                language: 'sql',
                code: `ALTER TABLE car_table
CHANGE COLUMN car_id car_id INT NOT NULL;

ALTER TABLE car_table
DROP PRIMARY KEY;`,
                explanation:
                  'You can only have one AUTO_INCREMENT column per table, it must be an integer type, and it cannot allow NULL. Removing AUTO_INCREMENT first lets you safely drop the PRIMARY KEY without losing car_id values.',
                runnable: false,
                expectedOutput:
                  'AUTO_INCREMENT and PRIMARY KEY designation removed while keeping car_id values 1, 2, 3.',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Rebuilding Tables Behind the Scenes',
              text: 'When a GUI tool lets you drag-and-drop columns into a new order, it actually creates a temporary table, copies the rows over, drops the old column, recreates it in the new position, copies the data back, and drops the temp table. In cloud warehouses like BigQuery or Snowflake, engineers use a similar CTAS (CREATE OR REPLACE TABLE ... AS SELECT) pattern for safe schema refactors.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'My SQL GUI tool lets me drag columns to reorder them any time. How does it pull that off?',
            a: 'Behind the scenes, the GUI runs a whole batch of SQL commands: it creates a temporary table, copies values out, drops the column, recreates it in the new slot, copies values back, and deletes the temp table. Doing that manually on huge tables is risky—better to plan column order at CREATE TABLE time!',
          },
          {
            q: 'Can I put AUTO_INCREMENT on two different columns in the same table?',
            a: 'No! You can only have one AUTO_INCREMENT field per table, it must be an integer data type (like INT), and it cannot contain NULL.',
          },
          {
            q: 'What if I accidentally made the wrong column the PRIMARY KEY—do I have to recreate the table?',
            a: 'Not at all! Just run ALTER TABLE your_table DROP PRIMARY KEY; (after removing AUTO_INCREMENT if present), and your data stays completely intact.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil: In the hooptie makeover, why MUST the clause CHANGE COLUMN mo model VARCHAR(20) come BEFORE MODIFY COLUMN color VARCHAR(20) AFTER model?',
          options: [
            'Because the column named model does not exist yet until mo is renamed to model.',
            'Because CHANGE COLUMN always has to run before ADD COLUMN.',
            'Because color cannot be moved after a VARCHAR column.',
            'Because MySQL sorts columns alphabetically during ALTER TABLE.',
          ],
          answer:
            'Because the column named model does not exist yet until mo is renamed to model.',
          explanation:
            'SQL processes clauses in order: if you reference AFTER model before renaming mo to model, the RDBMS complains that column model is unknown!',
        },
        toolbox: [
          'Multi-clause ALTER TABLE: Chain ADD, CHANGE, MODIFY, and DROP clauses with commas.',
          'Order of operations: Rename a column with CHANGE before referencing its new name in AFTER.',
          'DROP PRIMARY KEY: Removes the primary key constraint without deleting the column’s values.',
          'AUTO_INCREMENT rules: Max one per table, must be integer, and must be NOT NULL.',
        ],
      },
      {
        id: 'sql-ch5-string-functions',
        title: 'String Functions & UPDATE: Splitting location into city & state',
        subtitle: 'Using RIGHT, SUBSTRING_INDEX, UPPER, LOWER, TRIM, and LENGTH to make non-atomic data atomic',
        readTimeMinutes: 9,
        pdfPages: '221–233 (PDF pp. 253–265)',
        storyHook:
          'Greg’s my_contacts table has a primary key and a phone number now, so he’s feeling pretty good—until someone asks for everyone living in Texas. Looking at location ("Seattle, WA", "Natchez, MS", "Palo Alto, CA"), Greg realizes city and state are crammed into one non-atomic column!',
        sections: [
          {
            heading: 'Spotting the pattern in non-atomic location strings',
            body: [
              'Every value in Greg’s location column follows a consistent pattern: City Name, followed by a comma and space, followed by a two-letter state abbreviation.',
              'Whenever non-atomic text follows a predictable pattern, SQL’s string functions can slice it into clean atomic pieces! Let’s first add empty city and state columns with ALTER TABLE, then preview how RIGHT() and SUBSTRING_INDEX() pull each piece out.',
            ],
            tablePreview: {
              title: 'my_contacts.location sample rows',
              columns: ['contact_id', 'location'],
              rows: [
                [1, 'Seattle, WA'],
                [2, 'Natchez, MS'],
                [3, 'Las Vegas, NV'],
                [4, 'Palo Alto, CA'],
                [5, 'NYC, NY'],
              ],
              caption:
                'Consistent formatting ("City, ST") makes automated splitting possible.',
            },
            codeBlocks: [
              {
                title: 'MySQL (Head First SQL): Add city/state and extract with RIGHT & SUBSTRING_INDEX',
                language: 'sql',
                code: `ALTER TABLE my_contacts
ADD COLUMN city VARCHAR(50),
ADD COLUMN state CHAR(2);

SELECT RIGHT(location, 2) FROM my_contacts;
SELECT SUBSTRING_INDEX(location, ',', 1) FROM my_contacts;`,
                explanation:
                  'RIGHT(location, 2) grabs the last 2 characters ("WA", "MS", "CA"). SUBSTRING_INDEX(location, \',\', 1) scans up to the 1st comma and returns everything before it ("Seattle", "Natchez", "Palo Alto").',
                runnable: false,
                expectedOutput:
                  'RIGHT returns 2-letter state codes; SUBSTRING_INDEX returns city names without the comma.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'IMPORTANT: String functions do NOT modify stored table data!',
              text: 'Running SELECT UPPER(state) or SELECT RIGHT(location, 2) only transforms the copy returned in your query results. The original values inside your table remain untouched until you use an UPDATE statement.',
            },
          },
          {
            heading: 'Your String Function Toolkit (Try This at Home)',
            body: [
              'Text values stored in CHAR or VARCHAR columns are called strings. Besides RIGHT() and LEFT(), SQL gives you a handy set of string tools for slicing, changing case, trimming stray spaces, and measuring length.',
              'Test the standard string functions directly below—they execute identically across MySQL and SQLite!',
            ],
            codeBlocks: [
              {
                title: 'MySQL Reference: SUBSTRING & REVERSE',
                language: 'sql',
                code: `SELECT SUBSTRING('San Antonio, TX', 5, 3);
SELECT REVERSE('spaGHEtti');`,
                explanation:
                  'MySQL spells the slicing function SUBSTRING (SQLite spells it SUBSTR) and provides REVERSE() to flip characters.',
                runnable: false,
                expectedOutput: "'Ant' | 'ittEHGaps'",
              },
              {
                title: 'Standard String Functions: SUBSTR, UPPER, LOWER, TRIM, LENGTH (Runnable SQL)',
                language: 'sql',
                code: `SELECT
  SUBSTR('San Antonio, TX', 5, 3) AS slice_3,
  UPPER('uSa') AS upper_case,
  LOWER('spaGHEtti') AS lower_case,
  LTRIM(' dogfood ') AS left_trimmed,
  RTRIM(' catfood ') AS right_trimmed,
  TRIM('  Austin, TX  ') AS trimmed,
  LENGTH('San Antonio, TX ') AS str_length;`,
                explanation:
                  'SUBSTR(str, 5, 3) pulls 3 chars starting at position 5 ("Ant"). UPPER/LOWER normalize case. LTRIM/RTRIM/TRIM strip extra spaces. LENGTH counts total characters (16, including the trailing space!).',
                runnable: true,
                expectedOutput:
                  "slice_3='Ant', upper_case='USA', lower_case='spaghetti', left_trimmed='dogfood ', right_trimmed=' catfood', trimmed='Austin, TX', str_length=16",
              },
            ],
          },
          {
            heading: 'Combining String Functions with UPDATE to populate city & state',
            body: [
              'Now for the magic trick: you don’t have to UPDATE one row at a time! Put RIGHT(location, 2) and SUBSTRING_INDEX(location, \',\', 1) right inside an UPDATE statement without a WHERE clause.',
              'Your RDBMS walks through the table row by row—first reading "Chester, NJ" and setting state = "NJ", then "Katy, TX" and setting state = "TX", then "San Mateo, CA" and setting state = "CA"—until every row is split into atomic city and state columns!',
            ],
            tablePreview: {
              title: 'my_contacts after running UPDATE with string functions',
              columns: ['contact_id', 'location', 'city', 'state'],
              rows: [
                [1, 'Chester, NJ', 'Chester', 'NJ'],
                [2, 'Katy, TX', 'Katy', 'TX'],
                [3, 'San Mateo, CA', 'San Mateo', 'CA'],
              ],
              caption:
                'Once city and state are verified, you can safely DROP COLUMN location.',
            },
            codeBlocks: [
              {
                title: 'MySQL: Split location into state and city with RIGHT & SUBSTRING_INDEX',
                language: 'sql',
                code: `UPDATE my_contacts
SET state = RIGHT(location, 2),
    city = TRIM(SUBSTRING_INDEX(location, ',', 1));`,
                explanation:
                  'Wrapping SUBSTRING_INDEX in TRIM() protects against stray leading or trailing spaces around city names. You can combine string functions with SELECT, UPDATE, and even DELETE!',
                runnable: false,
                expectedOutput:
                  'All rows updated: state gets 2-letter code and city gets the trimmed city name.',
              },
              {
                title: 'Split location into city & state in SQLite Sandbox (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS contacts_loc;
CREATE TABLE contacts_loc AS
SELECT contact_id, first_name, location FROM my_contacts;

ALTER TABLE contacts_loc ADD COLUMN city TEXT;
ALTER TABLE contacts_loc ADD COLUMN state TEXT;

UPDATE contacts_loc
SET state = UPPER(SUBSTR(TRIM(location), -2)),
    city = TRIM(SUBSTR(location, 1, INSTR(location, ',') - 1))
WHERE INSTR(location, ',') > 0;

SELECT contact_id, first_name, location, city, state FROM contacts_loc;`,
                explanation:
                  'In SQLite, SUBSTR(str, -2) works just like MySQL’s RIGHT(str, 2), and INSTR(str, \',\') finds the comma position for SUBSTR—splitting every pre-seeded my_contacts row live!',
                runnable: true,
                expectedOutput:
                  'Palo Alto | CA, San Fran | CA, Seattle | WA, San Jose | CA, Austin | TX.',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Parsing Strings Across SQL Dialects',
              text: 'SUBSTRING_INDEX() is a MySQL favorite. In PostgreSQL and Snowflake you’ll write SPLIT_PART(location, \',\', 1); in BigQuery you’ll use SPLIT(location, \',\')[OFFSET(0)]; and in SQLite (which lacks RIGHT() and SUBSTRING_INDEX()) you combine SUBSTR(location, -2) and INSTR(location, \',\'). Regardless of dialect, normalizing raw strings into clean atomic columns is core Silver-layer ETL!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'How can UPDATE my_contacts SET state = RIGHT(location, 2); work without a WHERE clause?',
            a: 'An UPDATE without a WHERE clause tells SQL to update EVERY row in the table! Row by row, SQL evaluates RIGHT(location, 2) using that specific row’s location value and writes it into that row’s state column.',
          },
          {
            q: 'When I run SELECT UPPER(city) FROM my_contacts;, does it permanently capitalize the cities in my table?',
            a: 'No! String functions inside a SELECT only format the output temporarily. To permanently save uppercase values into the table, you must run UPDATE my_contacts SET city = UPPER(city);.',
          },
          {
            q: 'What does the 1 mean in SUBSTRING_INDEX(location, \',\', 1)?',
            a: 'It means stop at the FIRST comma and return everything to its left. If you passed 2 instead, it would keep reading until the SECOND comma and return everything before that.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil: Given location = "Palo Alto, CA", what does SELECT SUBSTRING_INDEX(location, \',\', 1), RIGHT(location, 2); return?',
          codeSnippet: `SELECT SUBSTRING_INDEX('Palo Alto, CA', ',', 1), RIGHT('Palo Alto, CA', 2);`,
          options: [
            "city = 'Palo Alto' and state = 'CA'",
            "city = 'Palo' and state = ', CA'",
            "city = 'Palo Alto,' and state = 'CA'",
            "city = 'CA' and state = 'Palo Alto'",
          ],
          answer: "city = 'Palo Alto' and state = 'CA'",
          explanation:
            'SUBSTRING_INDEX stops right BEFORE the first comma (so the comma itself is excluded), returning "Palo Alto". RIGHT(..., 2) takes the rightmost two characters, returning "CA".',
        },
        toolbox: [
          'RIGHT(str, n) / LEFT(str, n): Returns n characters from the right or left end of a string.',
          'SUBSTRING_INDEX(str, delim, count): Returns everything before the count-th occurrence of delim.',
          'SUBSTRING(str, start, len): Extracts len characters beginning at position start (1-indexed).',
          'UPPER / LOWER / TRIM / LTRIM / RTRIM / REVERSE / LENGTH: Everyday text cleanup & inspection functions.',
          'UPDATE ... SET col = func(other_col): Applies string functions row-by-row to transform existing columns.',
        ],
      },
    ],
  },
  {
    id: 'sql-ch6',
    track: 'sql',
    numberLabel: 'Chapter 6',
    title: 'Advanced SELECT: Seeing Your Data with New Eyes',
    tagline:
      'And then I was able to see just the enemy planes using a CASE statement! Kapow!',
    summary:
      'Add surgical precision to your queries: classify rows cleanly with CASE expressions inside UPDATE, alphabetize and multi-sort results with ORDER BY and DESC, and crunch totals, averages, extremes, counts, unique values, and top-N slices with SUM, AVG, MIN, MAX, COUNT, GROUP BY, DISTINCT, and LIMIT.',
    topics: [
      {
        id: 'sql-ch6-case',
        title: 'Categorizing Data with UPDATE & CASE Expressions',
        subtitle: 'Fixing Dataville Video’s chaotic True/False shelf nightmare with CASE WHEN ... THEN ... END',
        readTimeMinutes: 9,
        pdfPages: '235–248 (PDF pp. 266–279)',
        storyHook:
          'The owner of Dataville Video just bought brand-new shelves and sent a memo: categorize all 3,000+ movies into Action & Adventure, Drama, Comedy, Family, Horror, SciFi & Fantasy, or Misc. Right now movie_table uses seven separate T/F columns (drama, comedy, action, gore, scifi, for_kids, cartoon)—and a movie like Paraskavedekatriaphobia has T in FOUR of them!',
        sections: [
          {
            heading: 'Why naive sequential UPDATE statements cause shelf chaos',
            body: [
              'Suppose you add a category column and run eight separate UPDATE statements—first setting category = \'drama\' WHERE drama = \'T\', then \'comedy\' WHERE comedy = \'T\', and so on.',
              'Look what happens to Paraskavedekatriaphobia (which is drama=\'T\', comedy=\'T\', action=\'T\', and scifi=\'T\'): every matching UPDATE overwrites the previous one! Whoever runs last wins, and the outcome depends completely on statement order.',
            ],
            tablePreview: {
              title: 'movie_table (original T/F flags)',
              columns: [
                'title',
                'rating',
                'drama',
                'comedy',
                'action',
                'gore',
                'scifi',
                'for_kids',
                'cartoon',
              ],
              rows: [
                ['Big Adventure', 'G', 'F', 'F', 'F', 'F', 'F', 'T', 'F'],
                ['Greg: The Untold Story', 'PG', 'F', 'F', 'T', 'F', 'F', 'F', 'F'],
                ['Mad Clowns', 'R', 'F', 'F', 'F', 'T', 'F', 'F', 'F'],
                ['Paraskavedekatriaphobia', 'R', 'T', 'T', 'T', 'F', 'T', 'F', 'F'],
                ['End of the Line', 'R', 'T', 'F', 'F', 'T', 'T', 'F', 'T'],
                ['Angry Pirate', 'PG', 'F', 'T', 'F', 'F', 'F', 'F', 'T'],
                ['Potentially Habitable Planet', 'PG', 'F', 'T', 'F', 'F', 'T', 'F', 'F'],
              ],
              caption:
                'Multi-genre movies hit multiple T flags—order of evaluation decides where they land!',
            },
          },
          {
            heading: 'Consolidating everything into one clean UPDATE ... CASE statement',
            body: [
              'Instead of firing eight separate UPDATEs, SQL gives you the CASE expression. Inside CASE ... END, SQL evaluates each WHEN condition from top to bottom and stops at the VERY FIRST condition that evaluates to TRUE—skipping straight to END!',
              'Any row that matches none of the WHEN conditions falls into the optional ELSE branch (here, \'misc\'). Try both the initial categorization AND the Boss’s follow-up R-rated split right in the sandbox below!',
            ],
            codeBlocks: [
              {
                title: 'Assign a single category to every movie with CASE (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS movie_flags;
CREATE TABLE movie_flags (
  title TEXT, rating TEXT, drama TEXT, comedy TEXT, action TEXT,
  gore TEXT, scifi TEXT, for_kids TEXT, cartoon TEXT, category TEXT
);
INSERT INTO movie_flags (title, rating, drama, comedy, action, gore, scifi, for_kids, cartoon) VALUES
  ('Big Adventure', 'G', 'F', 'F', 'F', 'F', 'F', 'T', 'F'),
  ('Greg: The Untold Story', 'PG', 'F', 'F', 'T', 'F', 'F', 'F', 'F'),
  ('Mad Clowns', 'R', 'F', 'F', 'F', 'T', 'F', 'F', 'F'),
  ('Paraskavedekatriaphobia', 'R', 'T', 'T', 'T', 'F', 'T', 'F', 'F'),
  ('End of the Line', 'R', 'T', 'F', 'F', 'T', 'T', 'F', 'T'),
  ('Angry Pirate', 'PG', 'F', 'T', 'F', 'F', 'F', 'F', 'T'),
  ('Potentially Habitable Planet', 'PG', 'F', 'T', 'F', 'F', 'T', 'F', 'F');

UPDATE movie_flags
SET category = CASE
  WHEN drama = 'T' THEN 'drama'
  WHEN comedy = 'T' THEN 'comedy'
  WHEN action = 'T' THEN 'action'
  WHEN gore = 'T' THEN 'horror'
  WHEN scifi = 'T' THEN 'scifi'
  WHEN for_kids = 'T' THEN 'family'
  WHEN cartoon = 'T' AND rating = 'G' THEN 'family'
  ELSE 'misc'
END;

SELECT title, rating, category FROM movie_flags;`,
                explanation:
                  'Notice how we fixed the Angry Parent Bug! Instead of putting every cartoon in \'family\', we check cartoon = \'T\' AND rating = \'G\' so an R-rated cartoon won’t land on the kids shelf!',
                runnable: true,
                expectedOutput:
                  'Paraskavedekatriaphobia -> drama (1st match); Angry Pirate -> comedy; Mad Clowns -> horror; Big Adventure -> family.',
              },
              {
                title: 'CASE Construction: Splitting out R-rated shelves (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS movie_flags_r;
CREATE TABLE movie_flags_r (title TEXT, rating TEXT, drama TEXT, comedy TEXT, action TEXT, gore TEXT, scifi TEXT, category TEXT);
INSERT INTO movie_flags_r VALUES
  ('Big Adventure', 'G', 'F', 'F', 'F', 'F', 'F', 'misc'),
  ('Mad Clowns', 'R', 'F', 'F', 'F', 'T', 'F', 'horror'),
  ('Paraskavedekatriaphobia', 'R', 'T', 'T', 'T', 'F', 'T', 'drama'),
  ('Take it Back', 'R', 'F', 'T', 'F', 'F', 'F', 'comedy');

UPDATE movie_flags_r
SET category = CASE
  WHEN drama = 'T' AND rating = 'R' THEN 'drama-r'
  WHEN comedy = 'T' AND rating = 'R' THEN 'comedy-r'
  WHEN action = 'T' AND rating = 'R' THEN 'action-r'
  WHEN gore = 'T' AND rating = 'R' THEN 'horror-r'
  WHEN scifi = 'T' AND rating = 'R' THEN 'scifi-r'
  WHEN category = 'misc' AND rating = 'G' THEN 'family'
  ELSE category
END;

SELECT title, rating, category FROM movie_flags_r;`,
                explanation:
                  'You can combine multiple boolean conditions with AND inside any WHEN clause! Notice in SQLite/Standard SQL, adding ELSE category preserves the existing category for non-R movies (in MySQL, omitting ELSE in UPDATE also preserves the existing value, whereas in SELECT an omitted ELSE returns NULL).',
                runnable: true,
                expectedOutput:
                  'Big Adventure -> family; Mad Clowns -> horror-r; Paraskavedekatriaphobia -> drama-r; Take it Back -> comedy-r.',
              },
            ],
            callout: {
              type: 'anatomy',
              title: 'CASE Expression Rules',
              text: 'CASE starts with CASE, checks WHEN <condition> THEN <result> in strict top-down order, optionally catches leftovers with ELSE <default>, and always closes with END. You can use CASE inside SELECT, INSERT, DELETE, and UPDATE—and even pair it with a WHERE clause after END!',
            },
          },
          {
            heading: 'What happens if you leave off ELSE—and cleaning up old T/F columns',
            body: [
              'If you omit ELSE and a row matches none of your WHEN clauses inside an UPDATE, SQLite sets it to NULL while MySQL keeps the old value—so writing ELSE category (or adding a WHERE clause after END) is a great cross-database safety habit!',
              'And once the Boss is sure the new categories are solid, DROP COLUMN removes drama, comedy, action, gore, scifi, for_kids, and cartoon for good.',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: CASE in Feature Engineering & dbt',
              text: 'In analytics and dbt transformations, CASE WHEN ... THEN ... ELSE ... END is the workhorse of business logic: bucketing raw numeric columns into customer tiers, converting legacy boolean flag columns into clean dimension attributes, and building conditional aggregations like SUM(CASE WHEN status = \'paid\' THEN amount ELSE 0 END).',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Do I have to include an ELSE line in every CASE expression?',
            a: 'No, ELSE is optional! Still, it’s great practice when categorizing rows so leftovers receive a meaningful label like \'misc\' (or keep their current category via ELSE category) instead of turning into NULL.',
          },
          {
            q: 'What happens if I leave off ELSE and none of the WHEN conditions match during an UPDATE?',
            a: 'In MySQL, no values are changed in that column (it keeps its old value); in SQLite/PostgreSQL, a CASE without a matching WHEN or ELSE evaluates to NULL! Using ELSE category or WHERE avoids surprises.',
          },
          {
            q: 'Can I apply a CASE UPDATE to only SOME rows using a WHERE clause?',
            a: 'Yes! Simply place your WHERE clause right after the END keyword (for example, END WHERE category = \'misc\';), and only matching rows will be touched.',
          },
          {
            q: 'Can I use a CASE expression in statements other than UPDATE?',
            a: 'Absolutely—CASE works anywhere an expression is valid, including SELECT, INSERT, DELETE, ORDER BY, and UPDATE.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil: A furious parent called because their kid rented an R-rated cartoon from the \'family\' shelf! Which WHEN clause fixes the CASE expression so ONLY G-rated cartoons land in \'family\' (sending non-G cartoons to \'misc\')?',
          codeSnippet: `UPDATE movie_table
SET category = CASE
  WHEN for_kids = 'T' THEN 'family'
  ???
  ELSE 'misc'
END;`,
          options: [
            "WHEN cartoon = 'T' AND rating = 'G' THEN 'family'",
            "WHEN cartoon = 'T' OR rating = 'G' THEN 'family'",
            "WHEN cartoon = 'T' AND rating <> 'G' THEN 'family'",
            "WHEN rating = 'R' THEN 'family'",
          ],
          answer: "WHEN cartoon = 'T' AND rating = 'G' THEN 'family'",
          explanation:
            'Combining cartoon = \'T\' AND rating = \'G\' ensures only G-rated cartoons are filed under \'family\'; any PG or R cartoon falls through to ELSE \'misc\'.',
        },
        toolbox: [
          'CASE WHEN ... THEN ... ELSE ... END: Evaluates conditions top-to-bottom and returns the first match.',
          'Order matters in CASE: Put your highest-priority or most specific WHEN conditions first.',
          'Optional ELSE & WHERE: Always guard against unintended NULLs by providing ELSE or a trailing WHERE.',
        ],
      },
      {
        id: 'sql-ch6-order-by',
        title: 'Sorting Results with ORDER BY and DESC',
        subtitle: 'Alphabetizing 3,000 Dataville Video titles—and decoding SQL’s exact Rules of Order',
        readTimeMinutes: 8,
        pdfPages: '249–261 (PDF pp. 280–292)',
        storyHook:
          'Each new shelf at Dataville Video holds 20 movies, and they have to be shelved alphabetically by title inside each category. Writing 182 separate SELECT ... WHERE title LIKE \'A%\' queries and sorting titles by hand? No way—we’ve got ORDER BY!',
        sections: [
          {
            heading: 'Ordering by a single column with ORDER BY',
            body: [
              'Instead of filtering one starting letter at a time with LIKE \'A%\' through \'Z%\', strip out the LIKE condition and add ORDER BY title; at the end of your query. SQL instantly sorts every title—even ones starting with numbers like "1 Crazy Alien" or "101 Dalmatians"!',
              'Remember: SQL’s sort order follows character encoding rules (like ASCII). Knowing SQL’s Rules of Order prevents surprises when punctuation, numbers, and mixed case show up.',
            ],
            codeBlocks: [
              {
                title: 'Sort all family movies alphabetically by title (Runnable SQL)',
                language: 'sql',
                code: `SELECT title, category
FROM movie_table
WHERE category = 'family'
ORDER BY title;`,
                explanation:
                  'ORDER BY sorts strings alphabetically (ascending by default), placing numbers or earlier letters first.',
                runnable: true,
                expectedOutput:
                  'Big Adventure (family) | Rat named Darcy, A (family)',
              },
              {
                title: 'Try This at Home: Verify SQL’s Rules of Order with test_chars (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS test_chars;
CREATE TABLE test_chars (ch CHAR(1));
INSERT INTO test_chars VALUES
  ('0'),('1'),('2'),('3'),('A'),('B'),('C'),('D'),
  ('a'),('b'),('c'),('d'),('!'),('@'),('('),(' '), (NULL);

SELECT ch FROM test_chars ORDER BY ch;`,
                explanation:
                  'Under standard ASCII sorting: NULL appears first, then space, punctuation (!, (), numbers 0-3, @, uppercase A-D, lowercase a-d). Also, "A 1" sorts before "A1" because space precedes digits!',
                runnable: true,
                expectedOutput:
                  'NULL -> space -> ! -> ( -> 0..3 -> @ -> A..D -> a..d.',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'SQL’s Rules of Order Cheat Sheet',
              text: 'In standard ASCII collation: (1) NULL values sort before numbers and letters (in MySQL/SQLite ascending), (2) non-alphabet characters appear both before and after numbers, (3) numbers sort before letters, (4) uppercase letters sort before lowercase letters (in case-sensitive/binary collation), and (5) "A 1" comes before "A1".',
            },
          },
          {
            heading: 'Sorting by multiple columns and reversing with DESC',
            body: [
              'The Boss emails again: he wants to clear out the oldest movies first, so give him every movie sorted by category, then by purchased date, and finally by title if two movies share the same purchase date.',
              'Just list the columns after ORDER BY separated by commas! By default every column sorts ascending (ASC: A→Z, oldest→newest, 1→99999). Want newest first? Put DESC right after that column name!',
            ],
            tablePreview: {
              title: 'movie_table ordered by category, purchased, title',
              columns: ['movie_id', 'title', 'rating', 'category', 'purchased'],
              rows: [
                [84, 'Greg: The Untold Story', 'PG', 'action', '2001-02-05'],
                [86, 'Paraskavedekatriaphobia', 'R', 'action', '2003-04-19'],
                [90, 'Take it Back', 'R', 'comedy', '2001-02-05'],
                [89, 'Shiny Things, The', 'PG', 'drama', '2002-03-06'],
                [83, "Bobby's Adventure", 'G', 'family', '2002-03-06'],
                [87, 'Rat named Darcy, A', 'G', 'family', '2003-04-19'],
                [85, 'Mad Clowns', 'R', 'horror', '1999-11-20'],
                [91, 'Shark Bait', 'G', 'misc', '1999-11-20'],
                [88, 'End of the Line', 'R', 'misc', '2001-02-05'],
                [93, 'Potentially Habitable Planet', 'PG', 'scifi', '2001-02-05'],
              ],
              caption:
                'Sorted first by category (A–Z), then purchased date (oldest first) within each category.',
            },
            codeBlocks: [
              {
                title: 'Multi-column sort and mixing ASC with DESC (Runnable SQL)',
                language: 'sql',
                code: `SELECT title, category, purchased
FROM movie_table
ORDER BY category, purchased, title;

SELECT title, purchased
FROM movie_table
ORDER BY purchased DESC, title ASC;`,
                explanation:
                  'You can apply ASC or DESC independently to each column in ORDER BY. Notice ASC is optional because ascending is always the default.',
                runnable: true,
                expectedOutput:
                  'First query groups by category then oldest-to-newest; second lists newest purchase dates first and sorts titles A-Z on ties.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Two faces of DESC: DESCRIBE vs DESCENDING',
              text: 'Context is everything! Before a table name (DESC movie_table;), DESC is shorthand for DESCRIBE and prints table structure. Inside an ORDER BY clause (ORDER BY purchased DESC;), DESC means DESCENDING—and note that spelling out DESCENDING is a syntax error in SQL!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Wait—I thought DESC stood for DESCRIBE! How does SQL know what I mean?',
            a: 'It’s all about position. Put DESC before a table name (DESC movie_table;) and it runs DESCRIBE. Put DESC after a column inside ORDER BY (ORDER BY purchased DESC;) and it sorts descending.',
          },
          {
            q: 'Can I write out the full word DESCENDING to avoid confusing myself?',
            a: 'Nope! SQL accepts DESCRIBE in full, but in ORDER BY you must use the 4-letter keyword DESC—DESCENDING won’t compile.',
          },
          {
            q: 'What happens if two movies share the same category AND the same purchase date?',
            a: 'Add a third tie-breaker column after a comma: ORDER BY category, purchased, title; sorts ties alphabetically by title.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil: Suppose you want movies grouped by category (A–Z), with the NEWEST purchase date first inside each category, and alphabetical titles breaking any date ties. Which ORDER BY clause is right?',
          options: [
            'ORDER BY category ASC, purchased DESC, title ASC',
            'ORDER BY category, purchased, title DESC',
            'ORDER BY purchased DESC, category, title',
            'ORDER BY category DESC, purchased ASC, title DESC',
          ],
          answer: 'ORDER BY category ASC, purchased DESC, title ASC',
          explanation:
            'Each column in ORDER BY takes its own direction! Putting DESC only on purchased sorts category A→Z, purchased newest→oldest within each category, and title A→Z on ties.',
        },
        toolbox: [
          'ORDER BY col1, col2, ...: Sorts query output by one or more columns left-to-right.',
          'ASC (default) vs DESC: Ascending (A–Z, low–high) vs Descending (Z–A, high–low).',
          'SQL collation rules: Know where NULLs, spaces, numbers, and uppercase/lowercase sort in your RDBMS.',
        ],
      },
      {
        id: 'sql-ch6-aggregates-groupby',
        title: 'Aggregate Math & GROUP BY: SUM, AVG, MIN, MAX',
        subtitle: 'Crowning Edwina’s Girl Sprout cookie sales champion without a calculator',
        readTimeMinutes: 9,
        pdfPages: '262–268 (PDF pp. 293–299)',
        storyHook:
          'Forget video shelves for a minute—Edwina, troop leader of the local Girl Sprouts, has an emergency! She needs to crown the top cookie seller (who wins free horseback riding lessons) from 28 daily sales rows in cookie_sales before the girls revolt.',
        sections: [
          {
            heading: 'Why ORDER BY alone can’t find the cookie winner',
            body: [
              'If you run SELECT first_name, sales FROM cookie_sales ORDER BY sales DESC;, you see Britney had the single biggest day ($43.21), followed by Britney ($34.19) and Lindsay ($32.02)—but each girl has multiple separate daily rows!',
              'We need SQL to DO THE MATH for us using aggregate functions: SUM(), AVG(), MAX(), and MIN().',
            ],
            tablePreview: {
              title: 'cookie_sales (sample of the book’s 28 daily rows, March 6–12, 2007)',
              columns: ['id', 'first_name', 'sales', 'sale_date'],
              rows: [
                [1, 'Lindsay', 32.02, '2007-03-06'],
                [2, 'Paris', 26.53, '2007-03-06'],
                [3, 'Britney', 11.25, '2007-03-06'],
                [4, 'Nicole', 18.96, '2007-03-06'],
                [7, 'Britney', 43.21, '2007-03-07'],
                [13, 'Lindsay', 0.0, '2007-03-09'],
                [14, 'Paris', 31.99, '2007-03-09'],
                [23, 'Britney', 34.19, '2007-03-11'],
              ],
              caption:
                'Totaling daily sales rows by hand invites angry Girl Sprouts—use SUM() + GROUP BY!',
            },
            codeBlocks: [
              {
                title: 'Sum one girl’s sales with SUM and WHERE (Runnable SQL)',
                language: 'sql',
                code: `SELECT ROUND(SUM(sales), 2) AS total_sales
FROM cookie_sales
WHERE first_name = 'Nicole';`,
                explanation:
                  'Without WHERE, SUM(sales) adds every girl’s sales together into one grand total. Filtering WHERE first_name = \'Nicole\' totals just Nicole’s sales.',
                runnable: true,
                expectedOutput: '96.03 (book 7-day dataset) | 52.24 (pre-seeded 3-day sandbox)',
              },
            ],
          },
          {
            heading: 'SUM all the girls in one query with GROUP BY',
            body: [
              'Running four separate WHERE queries is tedious—what if the troop had 40 girls? Add GROUP BY first_name! GROUP BY gathers all rows that share the same first_name into a bucket and computes SUM(sales) once per bucket.',
              'Tack on ORDER BY SUM(sales) DESC; and the champion jumps right to row 1: in the book’s full 7-day dataset, Britney takes first at $107.91 ahead of Paris ($98.23), Nicole ($96.03), and Lindsay ($81.08)!',
            ],
            tablePreview: {
              title: 'Total sales by Girl Sprout (Book 7-day dataset)',
              columns: ['first_name', 'SUM(sales)'],
              rows: [
                ['Britney', 107.91],
                ['Paris', 98.23],
                ['Nicole', 96.03],
                ['Lindsay', 81.08],
              ],
              caption:
                'And the winner is Britney—with Paris in second, Nicole in third, and Lindsay in fourth!',
            },
            codeBlocks: [
              {
                title: 'Total sales per girl sorted highest-to-lowest (Runnable SQL)',
                language: 'sql',
                code: `SELECT first_name, ROUND(SUM(sales), 2) AS total_sales
FROM cookie_sales
GROUP BY first_name
ORDER BY SUM(sales) DESC;`,
                explanation:
                  'GROUP BY collapses daily rows into 1 summary row per unique first_name, and ORDER BY SUM(sales) DESC puts the winner on top.',
                runnable: true,
                expectedOutput:
                  'One summed row per Girl Sprout sorted highest-to-lowest total sales.',
              },
            ],
          },
          {
            heading: 'Going further with AVG, MAX, and MIN',
            body: [
              'To hand out a second prize for highest daily average, swap SUM(sales) for AVG(sales). SQL adds each girl’s daily amounts and divides by the count of non-NULL days—putting Britney on top again in the book at ~15.42/day.',
              'Curious about each girl’s single best and worst day? MAX(sales) returns the largest value per group (Britney: 43.21), while MIN(sales) reveals in the full 7-day dataset that everyone else had at least one $0.00 day while Britney earned at least $2.58 every single day!',
            ],
            codeBlocks: [
              {
                title: 'Find each girl’s daily average, best day, and worst day (Runnable SQL)',
                language: 'sql',
                code: `SELECT first_name, ROUND(AVG(sales), 2) AS avg_sales
FROM cookie_sales
GROUP BY first_name
ORDER BY avg_sales DESC;

SELECT first_name, MAX(sales) AS best_day, MIN(sales) AS worst_day
FROM cookie_sales
GROUP BY first_name
ORDER BY best_day DESC;`,
                explanation:
                  'AVG, MAX, and MIN all work seamlessly alongside GROUP BY—and they all ignore NULL values rather than treating NULL as 0.',
                runnable: true,
                expectedOutput:
                  'Grouped average, highest single-day sale, and lowest single-day sale for each girl.',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: OLAP Aggregations & NULL Trap',
              text: 'Remember the NULL trap in analytics: AVG(sales) ignores NULL rows in both the numerator AND the denominator! If a girl was absent on Tuesday (NULL instead of 0.00), AVG divides by 6 days instead of 7. In BigQuery, Snowflake, and Postgres, always use COALESCE(sales, 0) when missing days should count as zero.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why didn’t you put ORDER BY on the AVG, MAX, and MIN examples?',
            a: 'We totally could have (for instance, ORDER BY AVG(sales) DESC;)! We left it off to keep the focus on the new functions, and in real reports you’ll almost always combine GROUP BY with ORDER BY.',
          },
          {
            q: 'What happens if a column has a NULL value when I call MIN, MAX, SUM, or AVG?',
            a: 'NULL is never returned or treated as zero by these aggregate functions—it is skipped completely because NULL means "no value," not 0.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil: Edwina initially tried SELECT first_name, sales FROM cookie_sales ORDER BY sales DESC; to find the winner. Why wasn’t that enough?',
          options: [
            'Because each girl has multiple separate daily sales rows that must be totaled with SUM() and grouped by first_name.',
            'Because ORDER BY only works on text columns, not decimals.',
            'Because DESC sorts from lowest to highest.',
            'Because cookie_sales needs a PRIMARY KEY before SUM() works.',
          ],
          answer:
            'Because each girl has multiple separate daily sales rows that must be totaled with SUM() and grouped by first_name.',
          explanation:
            'ORDER BY sales DESC only sorts individual daily rows ($43.21, $34.19, ...). You need SUM(sales) + GROUP BY first_name to add up all days for each girl.',
        },
        toolbox: [
          'SUM(col): Adds all non-NULL numeric values in a column or group.',
          'AVG(col): Computes the arithmetic mean of non-NULL values.',
          'MIN(col) / MAX(col): Returns the smallest or largest non-NULL value.',
          'GROUP BY col: Collapses rows with matching column values so aggregates calculate once per group.',
        ],
      },
      {
        id: 'sql-ch6-count-distinct-limit',
        title: 'Counting, Deduplicating & Slicing: COUNT, DISTINCT, LIMIT',
        subtitle: 'Counting unique cookie-selling days and pinpointing 2nd place with LIMIT offset, count',
        readTimeMinutes: 8,
        pdfPages: '269–280 (PDF pp. 300–311)',
        storyHook:
          'Edwina still wants to know which Girl Sprout sold cookies on the most days—and she wants to announce ONLY second-place winner Paris (since Nicole has already stopped speaking to her!). Let’s add COUNT, DISTINCT, and two-parameter LIMIT to your toolkit.',
        sections: [
          {
            heading: 'COUNT vs COUNT(DISTINCT ...): Avoiding duplicate traps',
            body: [
              'If you run SELECT COUNT(sale_date) FROM cookie_sales;, SQL returns the total number of non-NULL rows in the sale_date column (28 in the full dataset), NOT the number of unique calendar days!',
              'Enter the DISTINCT keyword! SELECT DISTINCT sale_date FROM cookie_sales ORDER BY sale_date; strips out duplicates and shows only the unique dates (7 days in the full book dataset: 2007-03-06 through 2007-03-12). Put DISTINCT inside COUNT(DISTINCT sale_date) to count unique values cleanly.',
            ],
            tablePreview: {
              title: 'SELECT DISTINCT sale_date FROM cookie_sales ORDER BY sale_date; (Book 7-day dataset)',
              columns: ['sale_date'],
              rows: [
                ['2007-03-06'],
                ['2007-03-07'],
                ['2007-03-08'],
                ['2007-03-09'],
                ['2007-03-10'],
                ['2007-03-11'],
                ['2007-03-12'],
              ],
              caption:
                '7 rows in set—DISTINCT removes duplicate dates across the four girls.',
            },
            codeBlocks: [
              {
                title: 'Compare COUNT(sale_date) vs DISTINCT and COUNT(DISTINCT sale_date) (Runnable SQL)',
                language: 'sql',
                code: `SELECT COUNT(sale_date) AS total_rows,
       COUNT(DISTINCT sale_date) AS unique_days
FROM cookie_sales;

SELECT DISTINCT sale_date
FROM cookie_sales
ORDER BY sale_date;

SELECT first_name, COUNT(DISTINCT sale_date) AS days_sold
FROM cookie_sales
WHERE sales > 0
GROUP BY first_name;`,
                explanation:
                  'Notice the syntax difference: DISTINCT by itself is a keyword (no parentheses around sale_date), whereas inside COUNT(DISTINCT sale_date) it sits inside COUNT’s parentheses!',
                runnable: true,
                expectedOutput:
                  'Total row count vs distinct date count, sorted unique dates, and active selling days per girl.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Why not just look at the first and last date with ORDER BY?',
              text: 'Checking the min and max dates wouldn’t warn you if nobody sold cookies on Wednesday! DISTINCT and COUNT(DISTINCT sale_date) inspect every actual date present in the table.',
            },
          },
          {
            heading: 'Slicing Top-N and exact ranks with LIMIT',
            body: [
              'Suppose you’ve got a table of 1,000 radio songs and only want the Top 100—or 40 Girl Sprouts and only want the top 2. Add LIMIT 2; after ORDER BY to return just the first two rows.',
              'Want ONLY the second-place winner without showing first place? MySQL (and SQLite!) supports a two-parameter LIMIT with an offset and row count: LIMIT 1, 1;. Remember SQL starts counting rows at 0 (row 0 is 1st place, row 1 is 2nd place), so LIMIT 1, 1 skips 1st place and returns 1 row—the runner-up!',
            ],
            tablePreview: {
              title: 'Zero-based row offsets for LIMIT (Book 7-day dataset)',
              columns: ['offset', 'first_name', 'SUM(sales)'],
              rows: [
                [0, 'Britney', 107.91],
                [1, 'Paris', 98.23],
                [2, 'Nicole', 96.03],
                [3, 'Lindsay', 81.08],
              ],
              caption:
                'LIMIT 0, 4 returns all 4 rows; LIMIT 1, 1 skips offset 0 (Britney) and grabs 1 row (Paris)!',
            },
            codeBlocks: [
              {
                title: 'Get top 2 sellers, and pinpoint 2nd place only with LIMIT 1, 1 (Runnable SQL)',
                language: 'sql',
                code: `SELECT first_name, ROUND(SUM(sales), 2) AS total_sales
FROM cookie_sales
GROUP BY first_name
ORDER BY SUM(sales) DESC
LIMIT 2;

SELECT first_name, ROUND(SUM(sales), 2) AS runner_up_sales
FROM cookie_sales
GROUP BY first_name
ORDER BY SUM(sales) DESC
LIMIT 1, 1;`,
                explanation:
                  'Always pair LIMIT with ORDER BY—otherwise the order of rows returned is arbitrary! To fetch radio songs 20 through 29 (10 songs starting at zero-based index 19), use LIMIT 19, 10;.',
                runnable: true,
                expectedOutput:
                  'First query returns top 2 sellers; second returns ONLY the 2nd-place seller.',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: LIMIT Syntax & Approximate Counts',
              text: 'Watch the parameter order across databases! In MySQL and SQLite, LIMIT 19, 10 means "skip 19, take 10" (offset first, count second). In PostgreSQL, SQLite (preferred), BigQuery, and Snowflake, you write LIMIT 10 OFFSET 19—much harder to mix up! Also, on billion-row warehouse tables, engineers use APPROX_COUNT_DISTINCT() in BigQuery/Snowflake for fast distinct estimates.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'In the "Who am I?" party game from the book, which attendees are FUNCTIONS and which are KEYWORDS?',
            a: 'MIN, SUM, COUNT, MAX, and AVG are all FUNCTIONS (they take parentheses like SUM(sales)), while DISTINCT and GROUP BY are KEYWORDS (clauses/modifiers without their own parentheses).',
          },
          {
            q: 'Can I use DISTINCT on any column I want?',
            a: 'Yes! Anytime a column contains repeating values and you only want to see the unique variety of values once, SELECT DISTINCT col FROM table; does the trick.',
          },
          {
            q: 'My SQL queries are getting super long now—isn’t there a way to simplify things?',
            a: 'Your queries are getting complicated because your single table is doing too much! That’s the exact cue to break your data into multiple normalized tables in Chapter 7.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil: Suppose you have a table top_songs ranked by plays DESC. Which MySQL LIMIT clause returns ONLY songs #20 through #29 (10 songs starting at the 20th song)?',
          codeSnippet: `SELECT song_title, plays
FROM top_songs
ORDER BY plays DESC
???`,
          options: ['LIMIT 19, 10;', 'LIMIT 20, 10;', 'LIMIT 10, 19;', 'LIMIT 20, 29;'],
          answer: 'LIMIT 19, 10;',
          explanation:
            'Because MySQL counts rows starting from 0, the 20th song sits at offset 19! The first parameter is the starting offset (19) and the second is how many rows to return (10).',
        },
        toolbox: [
          'COUNT(col): Counts the number of non-NULL values (not unique values unless combined with DISTINCT).',
          'DISTINCT: Keyword that eliminates duplicate rows from query results.',
          'COUNT(DISTINCT col): Counts how many unique non-NULL values exist.',
          'LIMIT n / LIMIT offset, count: Caps returned rows (always pair with ORDER BY; offsets are 0-based).',
        ],
      },
    ],
  },
  {
    id: 'sql-ch7',
    track: 'sql',
    numberLabel: 'Chapter 7',
    title: 'Multi-table Database Design: Outgrowing Your Table',
    tagline: 'My little table is growing up. Maybe it will finally move out.',
    summary:
      'Discover why a single table breaks down on multi-valued columns like interests, learn to read and design multi-table schemas with FOREIGN KEY constraints and referential integrity, master One-to-One, One-to-Many, and Many-to-Many (junction table) patterns, and normalize step-by-step through 1NF, 2NF, and 3NF.',
    topics: [
      {
        id: 'sql-ch7-outgrowing-table',
        title: 'Outgrowing Your Single Table & Visual Schemas',
        subtitle: 'Finding Nigel (and Regis!) a date reveals why single-table hacks fail',
        readTimeMinutes: 9,
        pdfPages: '281–302 (PDF pp. 312–333)',
        storyHook:
          'Greg’s lonely friend Nigel wants a date in Texas who shares ALL three of his interests: animals, horseback riding, and movies. Greg pulls it off with ugly LIKE \'%...%\' queries and finds Carla Fiore—and suddenly ALL his single friends want matchmaking! Then Regis shows up, and Greg’s single-table shortcuts explode.',
        sections: [
          {
            heading: 'Why convoluted queries can’t save a non-atomic table',
            body: [
              'Nigel’s match with Carla worked—almost too well. Next, Regis (a comedian in MA into "animals, trading cards, geocaching") asks Greg for a match. Skipping interests gave Regis completely incompatible dates; matching only the first interest with SUBSTRING_INDEX(interests, \',\', 1) = \'animals\' paired him with Alexis—whose hidden second interest was taxidermy ("Dead animals everywhere!").',
              'Desperate, Greg ALTERed my_contacts to add interest1, interest2, interest3, and interest4. Look at the nightmare query he had to write: checking (interest1 = \'animals\' OR interest2 = \'animals\' OR interest3 = \'animals\' OR interest4 = \'animals\') three separate times! Lesson learned: your table design should do the heavy lifting, not your WHERE clauses.',
            ],
            tablePreview: {
              title: 'Regis’s record after Greg’s failed interest1–interest4 makeover',
              columns: [
                'contact_id',
                'first_name',
                'state',
                'interest1',
                'interest2',
                'interest3',
                'interest4',
              ],
              rows: [
                [833, 'Regis', 'MA', 'animals', 'trading cards', 'geocaching', null],
              ],
              caption:
                'Still violating atomic design: repeating columns force ugly OR chains in every query and cap contacts at 4 interests.',
            },
            codeBlocks: [
              {
                title: 'Greg’s Nigel Matchmaking Query (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS contacts_dating;
CREATE TABLE contacts_dating (
  contact_id INT PRIMARY KEY,
  first_name TEXT, last_name TEXT, gender TEXT,
  birthday TEXT, state TEXT, status TEXT,
  interests TEXT, seeking TEXT
);
INSERT INTO contacts_dating VALUES
  (341, 'Nigel', 'Moore', 'M', '1975-08-28', 'TX', 'single', 'horseback riding, movies, animals', 'single F'),
  (1854, 'Carla', 'Fiore', 'F', '1974-01-07', 'TX', 'single', 'horseback riding, movies, animals, hiking', 'single M'),
  (459, 'Alexis', 'Ferguson', 'F', '1956-09-19', 'MA', 'single', 'animals, taxidermy', 'single M');

SELECT contact_id, first_name, last_name, interests
FROM contacts_dating
WHERE gender = 'F'
  AND status = 'single'
  AND state = 'TX'
  AND seeking LIKE '%single M%'
  AND birthday > '1970-08-28'
  AND birthday < '1980-08-28'
  AND interests LIKE '%animals%'
  AND interests LIKE '%horse%'
  AND interests LIKE '%movies%';`,
                explanation:
                  'Using LIKE with wildcards on a comma-separated column is slow, fragile ("horse" matches "horseradish"!), and impossible to scale.',
                runnable: true,
                expectedOutput:
                  '1854 | Carla | Fiore | horseback riding, movies, animals, hiking',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Golden Rule of Database Design',
              text: 'Your table design should do the heavy lifting for you. Never write convoluted SQL queries just to work around a badly designed table!',
            },
          },
          {
            heading: 'Thinking outside the single table: Schemas and clown_tracking',
            body: [
              'Remember Dataville’s clown_tracking table from Chapter 3? It started as one messy table with name, last_seen, description, and comma-separated activities. Look how clean it becomes as a multi-table schema: clown_info holds each clown once, activities and location hold atomic lookup lists, and info_activities and info_location link them together!',
              'A schema is simply a visual or textual blueprint of all tables, columns, keys, and connections in your database. Instead of sketching full sample data grids every time, diagram each table as a compact column stack with key icons and arrows pointing from primary keys to matching columns.',
            ],
            tablePreview: {
              title: 'Why linking interests by first_name + last_name is dangerous',
              columns: ['contact_id', 'first_name', 'last_name', 'interest'],
              rows: [
                [101, 'John', 'Smith', 'skydiving'],
                [204, 'John', 'Smith', 'knitting'],
              ],
              caption:
                'Without a unique ID like contact_id, two John Smiths get their interests scrambled together!',
            },
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: OLTP Normalization vs Analytical Arrays',
              text: 'In relational OLTP databases (MySQL, Postgres, RDS), multi-valued attributes must move into normalized child tables. In modern cloud data warehouses (BigQuery ARRAY/STRUCT, Snowflake VARIANT, Spark), analysts sometimes store arrays for read-heavy analytics—but understanding relational normalization is still essential whenever you model core entities and ingest transactional feeds!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Once I pull interests out of my_contacts into a separate table, how am I supposed to query a person AND their interests together?',
            a: 'With JOINs! In Chapter 8 you’ll see how SQL seamlessly reunites split tables in a single SELECT statement—far cleaner than LIKE \'%animals%\'.',
          },
          {
            q: 'Why can’t I just put first_name and last_name inside the interests table to connect it back to my_contacts?',
            a: 'What if you have two people named John Smith in my_contacts? You’d never know whose interests belong to whom! You must connect tables using a guaranteed unique key like contact_id.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil: Look at Regis’s multi-column table (interest1, interest2, interest3, interest4). Why does splitting one comma-separated column into four numbered columns FAIL to fix the design?',
          options: [
            'Because the columns hold repeating groups of the same data—you still have to search all 4 columns with OR, and nobody can add a 5th interest.',
            'Because VARCHAR columns cannot store hobbies with two words like "trading cards".',
            'Because SQL does not allow NULL values in interest4.',
            'Because SUBSTRING_INDEX only works on city and state columns.',
          ],
          answer:
            'Because the columns hold repeating groups of the same data—you still have to search all 4 columns with OR, and nobody can add a 5th interest.',
          explanation:
            'Numbered columns like interest1..interest4 violate First Normal Form (no repeating groups), limit every person to 4 interests, waste space with NULLs, and make queries bloated.',
        },
        toolbox: [
          'Schema: A blueprint of tables, columns, keys, and relationships in a database.',
          'Never use non-unique names to link tables: Always connect tables via unique primary keys.',
          'Avoid repeating columns (col1, col2, col3): Move multi-valued attributes into separate tables.',
        ],
      },
      {
        id: 'sql-ch7-foreign-keys',
        title: 'Connecting Tables with FOREIGN KEY Constraints',
        subtitle: 'Enforcing parent-child links and preventing orphan rows with REFERENCES',
        readTimeMinutes: 8,
        pdfPages: '303–308 (PDF pp. 334–339)',
        storyHook:
          'You know my_contacts needs contact_id to stay unique. Now let’s put contact_id inside the child interests table as a FOREIGN KEY—and lock it down with a CONSTRAINT so nobody can accidentally insert interests for a contact who doesn’t exist!',
        sections: [
          {
            heading: 'Parent Keys, Child Tables, and Foreign Key Facts',
            body: [
              'A FOREIGN KEY is a column in a child table (like interests.contact_id) that points to a PRIMARY KEY—or any UNIQUE column—in a parent table (my_contacts.contact_id).',
              'Unlike a primary key, a foreign key CAN repeat (one person can have five interest rows with the same contact_id), CAN have a different column name than the parent key, and CAN even hold NULL (unless you mark it NOT NULL) when no parent row is linked.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Foreign Key Rules to Tattoo on Your Brain',
              text: '1) A foreign key can have a different name than the parent primary key. 2) The table it points to is the parent table. 3) Foreign keys don’t have to be unique—and usually aren’t! 4) Foreign keys can be NULL unless constrained NOT NULL.',
            },
          },
          {
            heading: 'Creating a FOREIGN KEY CONSTRAINT for Referential Integrity',
            body: [
              'Simply naming a column contact_id doesn’t make SQL enforce anything. To force your RDBMS to guard the link, declare a FOREIGN KEY CONSTRAINT using REFERENCES.',
              'That constraint enforces referential integrity: SQL refuses to insert a contact_id into interests unless that contact_id already exists in my_contacts, and stops you from deleting a parent row in my_contacts while child interest rows still point to it (preventing orphaned rows!).',
            ],
            tablePreview: {
              title: 'DESC interests; (note Key = PRI and Key = MUL)',
              columns: ['Field', 'Type', 'Null', 'Key', 'Default', 'Extra'],
              rows: [
                ['int_id', 'int(11)', 'NO', 'PRI', null, 'auto_increment'],
                ['interest', 'varchar(50)', 'NO', '', null, ''],
                ['contact_id', 'int(11)', 'NO', 'MUL', null, ''],
              ],
              caption:
                'MUL ("Multiple") confirms contact_id is indexed as a non-unique foreign key—multiple rows can share the same contact_id.',
            },
            codeBlocks: [
              {
                title: 'MySQL (Head First SQL): Create interests with a FOREIGN KEY constraint',
                language: 'sql',
                code: `CREATE TABLE interests (
  int_id INT NOT NULL AUTO_INCREMENT PRIMARY KEY,
  interest VARCHAR(50) NOT NULL,
  contact_id INT NOT NULL,
  CONSTRAINT my_contacts_contact_id_fk
    FOREIGN KEY (contact_id)
    REFERENCES my_contacts (contact_id)
);`,
                explanation:
                  'Naming the constraint (my_contacts_contact_id_fk) tells anyone reading the schema where the key comes from—and makes it easy to drop or alter later.',
                runnable: false,
                expectedOutput:
                  'Table interests created with PRI on int_id and foreign key constraint referencing my_contacts(contact_id).',
              },
              {
                title: 'Enforce Referential Integrity in SQLite (Runnable SQL)',
                language: 'sql',
                code: `PRAGMA foreign_keys = ON;
DROP TABLE IF EXISTS interests_fk_demo;
CREATE TABLE interests_fk_demo (
  int_id INTEGER PRIMARY KEY AUTOINCREMENT,
  interest VARCHAR(50) NOT NULL,
  contact_id INTEGER NOT NULL,
  CONSTRAINT my_contacts_contact_id_fk
    FOREIGN KEY (contact_id)
    REFERENCES my_contacts (contact_id)
);

-- Succeeds because contact_id = 1 (Jillian) exists in my_contacts:
INSERT INTO interests_fk_demo (interest, contact_id) VALUES
  ('kayaking', 1),
  ('reptiles', 1);

-- Try changing 1 to 999 above—SQLite blocks the orphan row!
SELECT * FROM interests_fk_demo;`,
                explanation:
                  'Turning PRAGMA foreign_keys = ON enables strict foreign key enforcement in SQLite. Jillian (contact_id = 1) inserts cleanly, while contact_id = 999 fails with a FOREIGN KEY constraint error!',
                runnable: true,
                expectedOutput:
                  '1 | kayaking | 1 and 2 | reptiles | 1.',
              },
            ],
            callout: {
              type: 'anatomy',
              title: 'Anatomy of a FOREIGN KEY Constraint',
              text: 'CONSTRAINT <constraint_name> FOREIGN KEY (<child_col>) REFERENCES <parent_table> (<parent_col>) — always ensure both columns share the exact same data type (e.g., both INT)!',
            },
          },
          {
            heading: 'Other Constraints: UNIQUE and CHECK',
            body: [
              'Besides PRIMARY KEY and FOREIGN KEY, SQL supports the UNIQUE constraint (ensuring no duplicate values in a column—remember a foreign key can reference any UNIQUE column, not just a PK!) and the CHECK constraint (validating a condition like rating IN (\'G\',\'PG\',\'R\') before any row is inserted).',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Enforced vs Unenforced Constraints',
              text: 'In OLTP databases (PostgreSQL, MySQL InnoDB, SQLite with PRAGMA foreign_keys = ON), FOREIGN KEY constraints strictly block orphan rows. In cloud data warehouses like BigQuery and Snowflake, PK/FK constraints are typically informational (unenforced metadata used by query optimizers), so data pipelines enforce referential integrity in dbt tests instead!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why go to all the trouble of adding CONSTRAINT FOREIGN KEY instead of just storing contact_id as a plain INT?',
            a: 'Without the constraint, nothing stops someone from inserting contact_id = 999999 even though contact 999999 doesn’t exist—or deleting contact 42 and leaving dangling interest rows behind. The constraint enforces referential integrity automatically.',
          },
          {
            q: 'So can I NEVER delete a person from my_contacts if they have rows in interests?',
            a: 'You totally can! You just delete (or update) their child rows in interests FIRST, and then delete their row from my_contacts. Or, as you’ll learn later, configure ON DELETE CASCADE.',
          },
          {
            q: 'Why should I care if orphan rows sit around in my child table?',
            a: 'Orphan rows pile up over time, bloat your storage, corrupt analytics counts, and slow down queries by forcing the engine to scan useless dead data.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil: After running CREATE TABLE interests (... CONSTRAINT ... FOREIGN KEY (contact_id) REFERENCES my_contacts (contact_id)); in MySQL, you run DESC interests;. What appears in the Key column for contact_id?',
          options: ['MUL', 'PRI', 'FRN', 'UNI'],
          answer: 'MUL',
          explanation:
            'MUL stands for Multiple (non-unique index): it shows that the same contact_id value can appear multiple times in interests so one contact can have many interests.',
        },
        toolbox: [
          'FOREIGN KEY: A child-table column referencing a parent table’s PRIMARY KEY (or UNIQUE column).',
          'Referential Integrity: Guarantees every non-NULL foreign key value matches an existing parent row.',
          'Orphan rows: Child rows left behind without a valid parent row—prevented by FK constraints.',
          'DESC Key = MUL: Indicates a non-unique indexed column (typical for foreign keys).',
        ],
      },
      {
        id: 'sql-ch7-relationships',
        title: 'Table Relationship Patterns: 1-to-1, 1-to-Many, and Many-to-Many',
        subtitle: 'From confidential salaries to Carrie’s shoe closet: modeling every relationship with junction tables',
        readTimeMinutes: 9,
        pdfPages: '309–318 (PDF pp. 340–349)',
        storyHook:
          'Once you recognize the three relationship patterns—One-to-One, One-to-Many, and Many-to-Many—designing multi-table schemas gets dramatically simpler. Just ask Carrie, Samantha, Charlotte, and Miranda about their shoe collections!',
        sections: [
          {
            heading: 'One-to-One (1:1) & When to Actually Split Them',
            body: [
              'In a One-to-One relationship, exactly one row in Table A matches at most one row in Table B—for example, employees(employee_id, first_name, last_name) paired with salary_details(employee_id, salary, ssn).',
              'Usually 1:1 columns belong together in one table. Only pull 1:1 columns into a separate table for four reasons: (1) faster queries on a slim main table, (2) isolating columns full of unknown/NULL values, (3) locking down sensitive data (like salary or SSN) with stricter permissions, or (4) isolating massive BLOB columns (images/videos).',
            ],
            tablePreview: {
              title: '1:1 example — isolating sensitive salary & SSN data',
              columns: ['employee_id', 'first_name', 'last_name', 'salary (child table)', 'ssn (child table)'],
              rows: [
                [1, 'Shawn', 'Carter', '$125,000', '345-67-8912'],
                [2, 'Bob', 'Shakim', '$98,000', '123-45-6789'],
              ],
              caption:
                'Keeping salary and ssn in a child table sharing employee_id lets you restrict who can read payroll.',
            },
          },
          {
            heading: 'One-to-Many (1:N): Lookup tables like profession',
            body: [
              'In a One-to-Many relationship, one row in Table A can match MANY rows in Table B, while each row in Table B matches only ONE row in Table A.',
              'Think of profession and my_contacts: each contact has one prof_id, while one profession (say, "Programmer") can be shared by dozens of people in my_contacts. On schema diagrams, a black arrowhead points toward the "many" side!',
            ],
          },
          {
            heading: 'Many-to-Many (M:N): Why you MUST use a Junction Table',
            body: [
              'Consider women (Carrie, Samantha, Charlotte, Miranda) and shoes (Manolo Strappies, Crocs Clogs, Old Navy Flops, Prada Boots). One woman can own many pairs of shoes, and one style of shoe can be owned by many women!',
              'Put shoe_id in women and you repeat Carrie’s row over and over. Put woman_id in shoes and you repeat Prada Boots over and over! The fix? Step a **junction table** in between! It holds two foreign keys—woman_id and shoe_id—converting one messy Many-to-Many link into two clean One-to-Many relationships. That’s the exact pattern for contact_interest linking my_contacts and interests!',
            ],
            tablePreview: {
              title: 'women_shoes junction table (resolving Many-to-Many)',
              columns: ['woman_id (FK -> women)', 'shoe_id (FK -> shoes)'],
              rows: [
                [1, 3],
                [1, 4],
                [2, 1],
                [3, 1],
                [3, 2],
                [3, 3],
                [3, 4],
                [4, 1],
                [4, 3],
                [4, 4],
              ],
              caption:
                'Carrie (1) owns Flops (3) & Boots (4); Charlotte (3) owns all 4; neither women nor shoes repeats a name!',
            },
            codeBlocks: [
              {
                title: 'Build and query a Many-to-Many junction table (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS women_shoes;
DROP TABLE IF EXISTS women;
DROP TABLE IF EXISTS shoes;

CREATE TABLE women (woman_id INTEGER PRIMARY KEY, woman TEXT NOT NULL);
CREATE TABLE shoes (shoe_id INTEGER PRIMARY KEY, shoe_name TEXT NOT NULL);
CREATE TABLE women_shoes (
  woman_id INTEGER NOT NULL,
  shoe_id INTEGER NOT NULL,
  PRIMARY KEY (woman_id, shoe_id),
  FOREIGN KEY (woman_id) REFERENCES women (woman_id),
  FOREIGN KEY (shoe_id) REFERENCES shoes (shoe_id)
);

INSERT INTO women VALUES (1,'Carrie'),(2,'Samantha'),(3,'Charlotte'),(4,'Miranda');
INSERT INTO shoes VALUES (1,'Manolo Strappies'),(2,'Crocs Clogs'),(3,'Old Navy Flops'),(4,'Prada Boots');
INSERT INTO women_shoes VALUES (1,3),(1,4),(2,1),(3,1),(3,2),(3,3),(3,4),(4,1),(4,3),(4,4);

SELECT w.woman, s.shoe_name
FROM women w
JOIN women_shoes ws ON w.woman_id = ws.woman_id
JOIN shoes s ON ws.shoe_id = s.shoe_id
ORDER BY w.woman, s.shoe_name;`,
                explanation:
                  'Notice the benefit: if you fix a shoe name in shoes, you edit ONE row without touching women or women_shoes! And PRIMARY KEY (woman_id, shoe_id) prevents duplicate ownership rows.',
                runnable: true,
                expectedOutput:
                  '10 rows mapping Carrie (2 shoes), Charlotte (4 shoes), Miranda (3 shoes), Samantha (1 shoe).',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Bridge Tables in Star Schemas',
              text: 'In dimensional data modeling (Kimball Star Schemas), Many-to-Many relationships between a fact table and a multi-valued dimension (e.g., multiple diagnoses per hospital visit or multiple tags per order) use the exact same junction-table pattern—data warehouse architects call it a Bridge Table.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Do I really need a middle junction table for Many-to-Many? What if I just repeat interest_name in a table with contact_id?',
            a: 'Repeating interest_name violates normalization and hurts data integrity! With a separate interests table + junction table, fixing a typo like "speluking" updates just 1 row instead of 500, and deleting a contact never deletes the interest itself.',
          },
          {
            q: 'So we should split ALL our One-to-One columns into separate tables too?',
            a: 'No! Keep 1:1 columns in the main table unless you have one of the 4 concrete reasons: query speed, isolating unknown/NULL values, security permissions (like SSN/salary), or huge BLOBs.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil ("Name That Relationship"): In a books table (book_id, authors, publisher), a book can have more than one author (and an author can write multiple books), while each book has one publisher (who publishes many books). What are the relationships for authors and publisher?',
          options: [
            'authors: many-to-many | publisher: one-to-many',
            'authors: one-to-many | publisher: one-to-one',
            'authors: one-to-one | publisher: many-to-many',
            'authors: many-to-many | publisher: many-to-many',
          ],
          answer: 'authors: many-to-many | publisher: one-to-many',
          explanation:
            'Because multiple authors can co-author a book AND an author can write many books, authors is many-to-many (requiring a book_authors junction table!). A single publisher publishes many books, so publisher is one-to-many.',
        },
        toolbox: [
          'One-to-One (1:1): One row in A links to at most one row in B (split only for speed, security, NULL isolation, or BLOBs).',
          'One-to-Many (1:N): One parent row links to many child rows via a foreign key on the child side.',
          'Many-to-Many (M:N): Requires a junction table containing the primary keys of both tables.',
        ],
      },
      {
        id: 'sql-ch7-normalization',
        title: 'Composite Keys, Dependencies & Normalization (1NF → 2NF → 3NF)',
        subtitle: 'Using super_heroes and toy_inventory to banish partial and transitive dependencies',
        readTimeMinutes: 10,
        pdfPages: '319–342 (PDF pp. 350–373)',
        storyHook:
          'Sure, gregs_list is in First Normal Form once interests and seeking move out—but we aren’t stopping at 1NF! Meet Super Trashman, Super Guy, Stick Man, and a toy store inventory to conquer Composite Keys, Functional Dependencies, 2NF, and 3NF once and for all.',
        sections: [
          {
            heading: '1NF Recap & Composite Primary Keys',
            body: [
              'First Normal Form (1NF) has two strict rules: (1) every column contains only atomic values, and (2) there are NO repeating groups of data (so color1, color2, color3 columns are NOT 1NF!).',
              'Sometimes two or more columns team up to guarantee uniqueness—that’s a **Composite Key**. In super_heroes, "Super Guy" appears twice (one Flies, one has Super strength), so neither name nor power is unique alone—but (name, power) together form a unique composite primary key!',
            ],
            tablePreview: {
              title: 'super_heroes (composite PK: name + power)',
              columns: ['name', 'power', 'weakness', 'city', 'country', 'arch_enemy', 'initials'],
              rows: [
                ['Super Trashman', 'Cleans quickly', 'bleach', 'Gotham', 'US', 'Verminator', 'ST'],
                ['The Broker', 'Makes money from nothing', null, 'New York', 'US', 'Mister Taxman', 'TB'],
                ['Super Guy', 'Flies', 'birds', 'Metropolis', 'US', 'Super Fella', 'SG'],
                ['Super Guy', 'Super strength', 'aluminum', 'Metropolis', 'US', 'Badman', 'SG'],
                ['Wonder Waiter', 'Never forgets an order', 'insects', 'Paris', 'France', 'All You Can Eat Grl', 'WW'],
                ['Stick Man', 'Stands in for humans', 'hang man', 'London', 'England', 'Eraserman', 'SM'],
              ],
              caption:
                'Even in 1NF with a composite primary key, initials and weakness depend ONLY on name—not on power!',
            },
          },
          {
            heading: 'Functional Dependencies & Second Normal Form (2NF)',
            body: [
              'When changing Column X forces Column Y to change, Y is **functionally dependent** on X (written in shorthand notation as T.x -> T.y, read right-to-left: "in table T, column y depends on column x").',
              'A **Partial Functional Dependency (PFD)** happens when a non-key column depends on ONLY PART of a composite primary key—like super_heroes.initials depending only on name (and not power), or store_address in an inventory table with composite PK (toy_id, store_id) depending only on store_id! **Second Normal Form (2NF)** requires: (1) be in 1NF, and (2) have NO partial functional dependencies. Shortcut: any 1NF table with a single-column primary key (like an artificial AUTO_INCREMENT id) OR where every column is part of the PK is automatically in 2NF!',
            ],
            tablePreview: {
              title: 'toy_inventory made 2NF: split into toy_info, store_inventory, store_info',
              columns: ['store_inventory.toy_id (PK)', 'store_inventory.store_id (PK)', 'inventory'],
              rows: [
                [5, 1, 34],
                [5, 3, 12],
                [6, 2, 10],
                [9, 1, 50],
                [12, 4, 28],
              ],
              caption:
                'Moving color/cost/weight into toy_info and address/phone/manager into store_info leaves store_inventory with zero partial dependencies!',
            },
            codeBlocks: [
              {
                title: 'Define and populate a 2NF table with a composite PK (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS store_inventory;
CREATE TABLE store_inventory (
  toy_id INT NOT NULL,
  store_id INT NOT NULL,
  inventory INT NOT NULL,
  PRIMARY KEY (toy_id, store_id)
);

INSERT INTO store_inventory VALUES
  (5, 1, 34),
  (5, 3, 12),
  (6, 2, 10),
  (9, 1, 50),
  (12, 4, 28);

SELECT * FROM store_inventory;`,
                explanation:
                  'Notice how inventory depends on BOTH toy_id AND store_id—you can’t know the stock count without knowing which toy and which store! That means zero partial functional dependencies.',
                runnable: true,
                expectedOutput:
                  '5 rows in 2NF with composite PRIMARY KEY (toy_id, store_id).',
              },
            ],
          },
          {
            heading: 'Transitive Dependencies & Third Normal Form (3NF)',
            body: [
              'Wait—even with a single-column primary key, non-key columns can still depend on *other non-key columns*! That’s a **Transitive Functional Dependency**.',
              'Spot them easily: in courses(course_id, course_name, instructor, instructor_phone), changing instructor changes instructor_phone! In super_heroes, changing arch_enemy_id changes arch_enemy_city! In books, changing pub_id changes pub_city! **Third Normal Form (3NF)** says: (1) be in 2NF, and (2) have NO transitive functional dependencies.',
              'Applying 3NF to my_contacts splits out profession (prof_id), zip_code (zip_code -> city, state—city & state transitively depend on zip_code!), status (status_id), plus two junction tables: contact_interest and contact_seeking!',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: 3NF (OLTP) vs Star Schema (OLAP)',
              text: 'In transactional apps (OLTP), 3NF eliminates update anomalies—fixing a store phone number or publisher city edits exactly 1 row! By contrast, data engineers intentionally DENORMALIZE 3NF tables back into Star Schema dimension tables (e.g., keeping city and state together in dim_location) inside BigQuery/Snowflake to minimize expensive distributed JOINs during analytics.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Is there an easy way to avoid partial functional dependencies completely?',
            a: 'Yes! Giving each table a single synthetic AUTO_INCREMENT primary key (like contact_id) ensures every non-key column depends on that one whole key, so 1NF automatically satisfies 2NF!',
          },
          {
            q: 'So why would I EVER create a composite primary key instead of always adding an id column?',
            a: 'Junction tables (like contact_interest(contact_id, interest_id)) naturally use composite keys to prevent duplicate pairings, and natural vs. synthetic keys is a classic database design debate—pick whichever enforces uniqueness and keeps queries cleanest.',
          },
          {
            q: 'Wait—in my_contacts, why did city and state move into zip_code instead of staying in my_contacts?',
            a: 'Because in US addresses, knowing zip_code tells you the city and state! That means city and state are transitively dependent on zip_code, not directly on contact_id—moving them to zip_code(zip_code, city, state) achieves 3NF.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil: Consider the table books(author [PK], title [PK], copyright, pub_id, pub_city). What happens to pub_city on the row for "I Hate Lucy" if we change its pub_id from 5 (Boston) to 1 (New York)—and what kind of dependency is that?',
          options: [
            'pub_city changes to New York—that is a transitive functional dependency because non-key column pub_city depends on non-key column pub_id.',
            'pub_city stays Boston—that is a partial functional dependency on author.',
            'pub_city changes to NULL—that violates 1NF atomicity.',
            'Nothing changes because pub_id and pub_city are part of the composite primary key.',
          ],
          answer:
            'pub_city changes to New York—that is a transitive functional dependency because non-key column pub_city depends on non-key column pub_id.',
          explanation:
            'Neither pub_id nor pub_city is part of the composite primary key (author, title), yet changing pub_id forces pub_city to change! Pull (pub_id, pub_city) into a separate publishers table to reach 3NF.',
        },
        toolbox: [
          '1NF: Atomic columns only + no repeating groups of data.',
          'Composite Key: A PRIMARY KEY built from 2+ columns together.',
          'Partial Functional Dependency & 2NF: In 1NF + no non-key column depends on only part of a composite PK.',
          'Transitive Functional Dependency & 3NF: In 2NF + no non-key column depends on another non-key column.',
        ],
      },
    ],
  },
  {
    id: 'sql-ch8',
    track: 'sql',
    numberLabel: 'Chapter 8',
    title: 'Joins and Multi-table Operations: Can’t We All Just Get Along?',
    tagline: 'Please go away, Jacques. None of us is interested in your "foreign key."',
    summary:
      'Put your normalized multi-table schema to work! Prepopulate lookup tables automatically with CREATE TABLE ... AS SELECT, keep queries readable with column and table aliases, see how Cartesian/CROSS JOINs behave, and master INNER JOINs: Equijoins, Non-equijoins, and Natural Joins.',
    topics: [
      {
        id: 'sql-ch8-prepopulate-ctas',
        title: 'Prepopulating Lookup Tables & CREATE TABLE ... AS SELECT',
        subtitle: 'Extracting status, profession, seeking, and split interests in one automated SQL move',
        readTimeMinutes: 9,
        pdfPages: '343–354, 378 (PDF pp. 374–385, 409)',
        storyHook:
          'Greg’s old my_contacts table has the same professions, statuses, and interests repeating hundreds of times. Should he type every unique profession by hand into his shiny new 3NF tables? No way—let SQL deduplicate, sort, and prepopulate the new tables automatically!',
        sections: [
          {
            heading: 'Deduplicating lookup columns (and tackling non-atomic interests)',
            body: [
              'Remember GROUP BY from Chapter 6? Running SELECT profession FROM my_contacts GROUP BY profession ORDER BY profession; pulls out every distinct profession in alphabetical order! That works immediately for status, profession, and seeking.',
              'But what about comma-separated interests ("books, sports, music")? First temporarily ALTER my_contacts to add interest1..4, then peel off one interest at a time using SUBSTRING_INDEX(interests, \',\', 1) paired with SUBSTR(interests, LENGTH(interest1) + 2) (skipping the length of the first word PLUS 2 characters for the comma and space!).',
            ],
            tablePreview: {
              title: 'Extracting separated interests into interest1..interest4',
              columns: ['interest1', 'interest2', 'interest3', 'interest4'],
              rows: [
                ['first', 'second', 'third', 'fourth'],
                ['horses', 'pets', null, null],
                ['music', 'fishing', 'books', 'movies'],
                ['music', 'sports', 'books', 'boating'],
                ['music', 'pets', 'books', 'knitting'],
              ],
              caption:
                'After splitting, separate SELECTs can feed each distinct interest into the normalized interests table.',
            },
            codeBlocks: [
              {
                title: 'Extract unique sorted lookup values from my_contacts (Runnable SQL)',
                language: 'sql',
                code: `SELECT profession FROM my_contacts GROUP BY profession ORDER BY profession;
SELECT status FROM my_contacts GROUP BY status ORDER BY status;`,
                explanation:
                  'Notice how GROUP BY must always come BEFORE ORDER BY! These exact queries feed your new normalized profession and status tables.',
                runnable: true,
                expectedOutput:
                  'Sorted unique professions (Artist, Baker, Data Analyst, ...) and statuses (divorced, married, single).',
              },
              {
                title: 'MySQL (Head First SQL): Peel comma-separated interests into 4 columns',
                language: 'sql',
                code: `UPDATE my_contacts SET
  interest1 = SUBSTRING_INDEX(interests, ',', 1),
  interests = SUBSTR(interests, LENGTH(interest1) + 2),
  interest2 = SUBSTRING_INDEX(interests, ',', 1),
  interests = SUBSTR(interests, LENGTH(interest2) + 2),
  interest3 = SUBSTRING_INDEX(interests, ',', 1),
  interests = SUBSTR(interests, LENGTH(interest3) + 2),
  interest4 = interests;`,
                explanation:
                  'MySQL evaluates SET assignments left-to-right so each SUBSTR trims off the word just copied plus ", ".',
                runnable: false,
                expectedOutput:
                  'Comma-separated interests split cleanly into interest1..interest4.',
              },
            ],
          },
          {
            heading: 'Three ways to CREATE, SELECT, and INSERT at (nearly) the same time',
            body: [
              'SQL often gives you multiple paths to the same result—and knowing all three helps you optimize large tables! First, you can CREATE TABLE profession and then run INSERT INTO profession (profession) SELECT ....',
              'Second, you can run CREATE TABLE profession AS SELECT ... and then ALTER TABLE to add an AUTO_INCREMENT id FIRST. Third—in MySQL—you can define id and profession AND populate them in ONE single statement using CREATE TABLE ... (...) AS SELECT ...!',
            ],
            codeBlocks: [
              {
                title: 'Method 1 & Method 2: INSERT...SELECT and CTAS (Runnable SQL)',
                language: 'sql',
                code: `-- Method 1: CREATE TABLE, then INSERT INTO ... SELECT
DROP TABLE IF EXISTS status_lookup;
CREATE TABLE status_lookup (
  status_id INTEGER PRIMARY KEY AUTOINCREMENT,
  status TEXT
);
INSERT INTO status_lookup (status)
SELECT status FROM my_contacts
GROUP BY status
ORDER BY status;

-- Method 2: CREATE TABLE ... AS SELECT (CTAS)
DROP TABLE IF EXISTS profession_ctas;
CREATE TABLE profession_ctas AS
SELECT profession FROM my_contacts
GROUP BY profession
ORDER BY profession;

SELECT * FROM status_lookup;
SELECT * FROM profession_ctas;`,
                explanation:
                  'In Method 1, AUTOINCREMENT generates 1, 2, 3... automatically while INSERT...SELECT fills status. In Method 2 (CTAS), AS funnels SELECT output directly into a brand-new table!',
                runnable: true,
                expectedOutput:
                  'status_lookup (1 divorced, 2 married, 3 single) and profession_ctas (9 sorted professions).',
              },
              {
                title: 'MySQL Method 3: CREATE TABLE with primary key AND AS SELECT in one step',
                language: 'sql',
                code: `CREATE TABLE profession (
  id INT(11) NOT NULL AUTO_INCREMENT PRIMARY KEY,
  profession VARCHAR(20)
) AS
SELECT profession FROM my_contacts
GROUP BY profession
ORDER BY profession;`,
                explanation:
                  'Because id auto-increments automatically, MySQL fills id = 1, 2, 3... and pours the single column returned by SELECT right into profession!',
                runnable: false,
                expectedOutput:
                  'profession table created and populated in one atomic statement.',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: CTAS Everywhere',
              text: 'Method 2 (CREATE TABLE ... AS SELECT, nicknamed CTAS) is the cornerstone of modern cloud ELT in BigQuery, Snowflake, Redshift, and Spark SQL! Note that only MySQL supports Method 3’s hybrid syntax mixing explicit column definitions with AS SELECT—in Postgres, Snowflake, and BigQuery you write plain CREATE TABLE new_tbl AS SELECT ... (or use IDENTITY/SEQUENCE separately).',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Can’t I just skim my_contacts and type each unique profession or interest by hand?',
            a: 'Imagine doing that across 50,000 rows! Every time you typed a new word, you’d have to check whether you’d already added it—and one tiny typo would create duplicate lookup rows. Let SQL do the heavy lifting!',
          },
          {
            q: 'What does the AS keyword do in CREATE TABLE profession AS SELECT ...?',
            a: 'It tells the RDBMS to funnel the output rows of your SELECT query directly into the newly created table as its initial data.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil: In Greg’s interest-peeling query, why do we add + 2 inside SUBSTR(interests, LENGTH(interest1) + 2)?',
          codeSnippet: `UPDATE my_contacts SET
  interest1 = SUBSTRING_INDEX(interests, ',', 1),
  interests = SUBSTR(interests, LENGTH(interest1) + 2);`,
          options: [
            'To skip past the first interest PLUS the 2 extra characters after it (the comma and the space).',
            'Because SQL string indexes start at 2 instead of 1.',
            'To double the length of interest1 before saving it.',
            'To leave a 2-character margin at the end of the column.',
          ],
          answer:
            'To skip past the first interest PLUS the 2 extra characters after it (the comma and the space).',
          explanation:
            'If interests starts with "first, second", Head First SQL skips the length of interest1 plus the 2 characters (", ")—and on page 341 notes you can also pair RIGHT(..., LENGTH(interests) - LENGTH(interest1) - 1) with TRIM() so no leading space lingers!',
        },
        toolbox: [
          'GROUP BY + ORDER BY: Extracts unique, alphabetically sorted lookup values (ORDER BY always goes last).',
          'INSERT INTO ... SELECT: Populates an already-created table from a SELECT query.',
          'CREATE TABLE ... AS SELECT (CTAS): Creates and populates a new table in one statement.',
        ],
      },
      {
        id: 'sql-ch8-aliases',
        title: 'Column & Table Aliases (AS and Shorthand)',
        subtitle: 'Meeting CA and TA in SQL Exposed—so you stop drowning in duplicate names',
        readTimeMinutes: 6,
        pdfPages: '354–356, 376 (PDF pp. 385–387, 407)',
        storyHook:
          '"I’m confused! The word profession appears FIVE times in that one query!" Meet Column Alias (CA) and Table Alias (TA)—two temporary nicknames that keep multi-table SQL clean, readable, and easy on your typing fingers.',
        sections: [
          {
            heading: 'Column Aliases: Renaming output columns temporarily with AS',
            body: [
              'Put AS new_alias right after a column in your SELECT list—for example, SELECT profession AS mc_prof FROM my_contacts. Now you can reference mc_prof in GROUP BY and ORDER BY, and your query result header displays mc_prof.',
              'Crucial rule: a column alias ONLY renames the column in the returned result table—it NEVER alters the column name stored in the actual table on disk!',
            ],
            tablePreview: {
              title: 'Result header: without alias vs with AS mc_prof',
              columns: ['profession (no alias)', 'mc_prof (with AS mc_prof)'],
              rows: [
                ['lawyer', 'lawyer'],
                ['programmer', 'programmer'],
                ['teacher', 'teacher'],
              ],
              caption:
                'The values are identical; only the query result header changes temporarily.',
            },
            codeBlocks: [
              {
                title: 'Using AS for both Column Aliases and Table Aliases (Runnable SQL)',
                language: 'sql',
                code: `SELECT profession AS mc_prof
FROM my_contacts AS mc
GROUP BY mc_prof
ORDER BY mc_prof;`,
                explanation:
                  'AS mc gives my_contacts the short table alias (correlation name) mc, while AS mc_prof labels the output column.',
                runnable: true,
                expectedOutput:
                  'Column header mc_prof listing distinct sorted professions.',
              },
            ],
          },
          {
            heading: 'Table Aliases & the AS Shorthand',
            body: [
              'Once you start joining two, three, or five tables together, typing my_contacts.first_name and profession.profession over and over gets exhausting—and ambiguous when two tables share column names!',
              'Table aliases (technically called **correlation names**) don’t show up in your result set at all; they exist solely inside your query so you can write mc.last_name and p.profession. Even better: the AS keyword is optional! Just put a space and the alias right after the column or table name.',
            ],
            codeBlocks: [
              {
                title: 'Shorthand syntax: omitting AS (Runnable SQL)',
                language: 'sql',
                code: `SELECT profession mc_prof
FROM my_contacts mc
GROUP BY mc_prof
ORDER BY mc_prof;`,
                explanation:
                  'Leaving out AS produces the exact same query behavior. In practice, many teams keep AS for column aliases (to catch missing-comma typos!) and omit AS on table aliases.',
                runnable: true,
                expectedOutput:
                  'Identical result to using AS: column header mc_prof with sorted professions.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch out for missing commas + WHERE alias errors!',
              text: '1) If you forget a comma between two columns in SELECT (SELECT first_name last_name FROM my_contacts), SQL silently treats last_name as an alias for first_name! Writing AS explicitly for columns catches that bug immediately. 2) You CANNOT use a column alias inside a WHERE clause—WHERE runs before SELECT!',
            },
          },
          {
            heading: 'What happens under the hood with aliases?',
            body: [
              'Remember: SQL evaluates FROM and WHERE before it ever creates your SELECT column aliases! That is why GROUP BY and ORDER BY can usually use your column alias (in MySQL, Postgres, and SQLite), whereas WHERE must always refer to the underlying column name.',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Aliases & Correlation Names',
              text: 'In BigQuery, Snowflake, and Spark SQL, explicit AS on column aliases is widely enforced by SQL linters (like SQLFluff) for readability, while short 1–3 letter table aliases (mc, p, ci) make multi-join production pipelines dramatically easier to audit.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Do I have to type AS every single time I create an alias?',
            a: 'No! You can omit AS and simply place the alias after a space (FROM my_contacts mc). Just be careful in SELECT lists so you don’t mistake a missing comma for a column alias!',
          },
          {
            q: 'Wait—when I give a table an alias like AS mc, why doesn’t mc show up in my query results?',
            a: 'Table aliases (correlation names) are strictly for referencing columns inside the query itself (mc.email, p.profession)—especially in joins—while column aliases change the output column headers.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil: Look at SELECT mc.last_name, mc.first_name, p.profession FROM my_contacts AS mc INNER JOIN profession AS p ON mc.prof_id = p.prof_id;. What happens if you forget a comma and accidentally write SELECT last_name first_name FROM my_contacts?',
          options: [
            'SQL treats first_name as a column alias for last_name—returning only 1 column labeled "first_name" containing last names!',
            'SQL automatically concatenates last_name and first_name together.',
            'SQL adds a CROSS JOIN between the two columns.',
            'Nothing changes—commas are optional in SELECT lists.',
          ],
          answer:
            'SQL treats first_name as a column alias for last_name—returning only 1 column labeled "first_name" containing last names!',
          explanation:
            'Because AS is optional for column aliases, omitting a comma between two bare column names silently aliases the first column with the second column’s name—one of the sneakiest SQL bugs around!',
        },
        toolbox: [
          'Column Alias (SELECT col AS alias): Temporarily renames a column in the result set only.',
          'Table Alias / Correlation Name (FROM tbl AS t): Shortens table references inside multi-table queries.',
          'Optional AS: Aliases work with or without AS (keep AS on columns to prevent missing-comma bugs).',
        ],
      },
      {
        id: 'sql-ch8-cartesian-equijoin',
        title: 'Cartesian (CROSS) Joins & INNER JOIN Equijoins',
        subtitle: '...and that’s where little result tables really come from!',
        readTimeMinutes: 9,
        pdfPages: '357–366 (PDF pp. 388–397)',
        storyHook:
          'You’ve split my_contacts into seven clean 3NF tables—now how do you put the pieces back together in a single query? Let’s start with two tiny tables, toys (5 rows) and boys (4–5 rows), to see how CROSS JOIN multiplies rows and how an Equijoin filters them down to real matches!',
        sections: [
          {
            heading: 'The Cartesian Join (CROSS JOIN): Every row × every row',
            body: [
              'A **Cartesian join** (also called a **CROSS JOIN**, Cartesian product, cross product, or "no join") pairs EVERY row from the first table with EVERY row from the second table—with zero filtering condition.',
              'With 5 toys (hula hoop, balsa glider, toy soldiers, harmonica, baseball cards) and 4 boys (Davey, Bobby, Beaver, Richie), CROSS JOIN returns 5 × 4 = 20 rows (or 25 in our sandbox since Timmy is also in boys!). You can even write it without the words CROSS JOIN by separating table names with a comma: FROM toys, boys;.',
            ],
            tablePreview: {
              title: 'CROSS JOIN sample (first 8 of 20 combinations)',
              columns: ['toy', 'boy'],
              rows: [
                ['hula hoop', 'Davey'],
                ['hula hoop', 'Bobby'],
                ['hula hoop', 'Beaver'],
                ['hula hoop', 'Richie'],
                ['balsa glider', 'Davey'],
                ['balsa glider', 'Bobby'],
                ['balsa glider', 'Beaver'],
                ['balsa glider', 'Richie'],
              ],
              caption:
                '5 toys × 4 boys = 20 combinations! Imagine crossing two 1-million-row tables (1 trillion rows!).',
            },
            codeBlocks: [
              {
                title: 'Two ways to write a Cartesian / CROSS JOIN (Runnable SQL)',
                language: 'sql',
                code: `SELECT t.toy, b.boy
FROM toys AS t
CROSS JOIN boys AS b;

-- Equivalent comma syntax ("no join"):
SELECT toys.toy, boys.boy
FROM toys, boys;`,
                explanation:
                  'Each row in toys is combined with every row in boys. Never run an accidental CROSS JOIN on large tables unless you want to hang your database server!',
                runnable: true,
                expectedOutput:
                  'All toy × boy combinations (25 rows in sandbox because boys includes Timmy).',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'The Secret Link Between CROSS JOIN and INNER JOIN',
              text: 'An INNER JOIN is simply a CROSS JOIN with non-matching rows filtered out by an ON condition! Understanding CROSS JOIN first explains instantly why forgetting your ON clause explodes your row count.',
            },
          },
          {
            heading: 'Releasing your INNER JOIN: The Equijoin (=)',
            body: [
              'Look at the toy_id foreign key in the boys table (Davey=3, Bobby=5, Beaver=2, Richie=1, Timmy=NULL). We only want pairs where boys.toy_id EQUALS toys.toy_id!',
              'An **Equijoin** is an INNER JOIN that tests for equality (=) in its ON condition. Notice Timmy (whose toy_id is NULL) drops out of an INNER JOIN automatically—we’ll rescue Timmy with OUTER JOINs in Chapter 10! Let’s also put equijoins to work on Greg’s normalized schema.',
            ],
            tablePreview: {
              title: 'Equijoin result: boys INNER JOIN toys ON boys.toy_id = toys.toy_id',
              columns: ['boy', 'toy'],
              rows: [
                ['Richie', 'hula hoop'],
                ['Beaver', 'balsa glider'],
                ['Davey', 'toy soldiers'],
                ['Bobby', 'baseball cards'],
              ],
              caption:
                'Out of all Cartesian combinations, only the rows where boys.toy_id = toys.toy_id survive.',
            },
            codeBlocks: [
              {
                title: 'Equijoin on boys and toys (Runnable SQL)',
                language: 'sql',
                code: `SELECT boys.boy, toys.toy
FROM boys
INNER JOIN toys
  ON boys.toy_id = toys.toy_id;`,
                explanation:
                  'Each boy’s toy_id foreign key matches the toy_id primary key in toys via =.',
                runnable: true,
                expectedOutput:
                  'Davey -> toy soldiers | Bobby -> baseball cards | Beaver -> balsa glider | Richie -> hula hoop.',
              },
              {
                title: 'Greg’s 3NF Equijoins with Aliases (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS mc_3nf;
CREATE TABLE mc_3nf (contact_id INT PRIMARY KEY, first_name TEXT, last_name TEXT, email TEXT, prof_id INT, zip_code TEXT);
INSERT INTO mc_3nf VALUES
  (1, 'Jillian', 'Anderson', 'jill_anderson@breakneckpizza.com', 1, '94301'),
  (2, 'Anne', 'Toth', 'Anne_Toth@leapinlimos.com', 2, '94105'),
  (3, 'Nigel', 'Funches', 'nigel@clownworld.org', 3, '78701');

DROP TABLE IF EXISTS zip_code_3nf;
CREATE TABLE zip_code_3nf (zip_code TEXT PRIMARY KEY, city TEXT, state TEXT);
INSERT INTO zip_code_3nf VALUES
  ('94301', 'Palo Alto', 'CA'),
  ('94105', 'San Francisco', 'CA'),
  ('78701', 'Austin', 'TX');

SELECT mc.first_name, mc.last_name, mc.email, p.profession, z.state
FROM mc_3nf mc
INNER JOIN profession p ON mc.prof_id = p.prof_id
INNER JOIN zip_code_3nf z ON mc.zip_code = z.zip_code;`,
                explanation:
                  'Notice how clean table aliases (mc, p, z) keep equijoins—and you can even chain multiple INNER JOINs to pull profession and state together in one query!',
                runnable: true,
                expectedOutput:
                  'Jillian Anderson (Technical Writer, CA) | Anne Toth (Artist, CA) | Nigel Funches (Software Engineer, TX).',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Join Explosion & Shuffle Costs',
              text: 'Accidental Cartesian joins are one of the #1 cloud bill explosions in BigQuery and Snowflake! Always verify uniqueness on at least one side of an equijoin, and inspect query plans for Broadcast vs. Shuffle joins when joining billion-row fact tables to dimension tables.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why would I ever want a Cartesian / CROSS JOIN if it just multiplies every row together?',
            a: 'Two big reasons: (1) recognizing accidental Cartesian explosions when you miss an ON condition, and (2) generating all combinations intentionally (like calendar dates × stores) or benchmarking database speed.',
          },
          {
            q: 'What happens if I run SELECT b1.boy, b2.boy FROM boys AS b1 CROSS JOIN boys AS b2;?',
            a: 'You cross-join boys with itself, producing every pair of boys (e.g., 4 × 4 = 16 pairs, or 5 × 5 = 25 in the sandbox) including each boy matched with himself!',
          },
          {
            q: 'Isn’t FROM table1, table2 WHERE table1.id = table2.id shorter than typing INNER JOIN ... ON?',
            a: 'Yes, it’s shorter—and prone to horrible bugs! If you forget the WHERE line in a comma join, it silently turns into a Cartesian explosion. Explicit INNER JOIN ... ON keeps join conditions crystal clear.',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil: Using Greg’s normalized tables my_contacts(contact_id, first_name, last_name, status_id) and status(status_id, status), write the equijoin query returning each contact’s first_name, last_name, and status.',
          options: [
            'SELECT mc.first_name, mc.last_name, s.status FROM my_contacts mc INNER JOIN status s ON mc.status_id = s.status_id;',
            'SELECT mc.first_name, mc.last_name, s.status FROM my_contacts mc CROSS JOIN status s;',
            'SELECT first_name, last_name, status FROM my_contacts INNER JOIN status ON contact_id = status_id;',
            'SELECT mc.first_name, mc.last_name, s.status FROM my_contacts mc INNER JOIN status s ON mc.status_id <> s.status_id;',
          ],
          answer:
            'SELECT mc.first_name, mc.last_name, s.status FROM my_contacts mc INNER JOIN status s ON mc.status_id = s.status_id;',
          explanation:
            'An equijoin matches the foreign key in my_contacts (mc.status_id) to the primary key in status (s.status_id) using = inside ON.',
        },
        toolbox: [
          'CROSS JOIN (Cartesian join): Returns all rows from table1 × table2 with no condition.',
          'INNER JOIN ... ON: Filters combinations down to rows satisfying the join condition.',
          'Equijoin: An INNER JOIN whose ON condition checks for equality (=).',
        ],
      },
      {
        id: 'sql-ch8-nonequi-natural',
        title: 'Non-Equijoins, NATURAL JOIN & Multi-Table Mastery',
        subtitle: 'Finding every toy Beaver DOESN’T own—and letting SQL match identical column names automatically',
        readTimeMinutes: 8,
        pdfPages: '367–377 (PDF pp. 398–408)',
        storyHook:
          'Beaver’s birthday is coming up! Instead of listing the one toy each boy already owns, flip = to <> in your INNER JOIN to find every toy he DOESN’T own—or drop the ON clause completely with NATURAL JOIN when both tables share the exact same key name!',
        sections: [
          {
            heading: 'The Non-Equijoin: INNER JOIN with inequality (<>)',
            body: [
              'An INNER JOIN doesn’t have to use `=`! Any comparison operator works inside ON. A **non-equijoin** tests for inequality (`<>`, `<`, `>`, etc.).',
              'Running ON boys.toy_id <> toys.toy_id pairs each boy (who has a toy_id) with the 4 toys whose toy_id does NOT match his own! Add ORDER BY boys.boy so Beaver’s 4 gift ideas sit neatly together.',
            ],
            tablePreview: {
              title: 'Non-equijoin result (Beaver & Bobby’s missing toys)',
              columns: ['boy', 'toy'],
              rows: [
                ['Beaver', 'hula hoop'],
                ['Beaver', 'toy soldiers'],
                ['Beaver', 'harmonica'],
                ['Beaver', 'baseball cards'],
                ['Bobby', 'hula hoop'],
                ['Bobby', 'balsa glider'],
                ['Bobby', 'toy soldiers'],
                ['Bobby', 'harmonica'],
              ],
              caption:
                'Beaver already owns toy_id 2 (balsa glider), so the non-equijoin returns the other 4 toys; Bobby owns 5 (baseball cards), so he gets the other 4! (16 total rows across Davey, Bobby, Beaver, Richie.)',
            },
            codeBlocks: [
              {
                title: 'Find every toy each boy doesn’t have using a non-equijoin (Runnable SQL)',
                language: 'sql',
                code: `SELECT boys.boy, toys.toy
FROM boys
INNER JOIN toys
  ON boys.toy_id <> toys.toy_id
ORDER BY boys.boy;`,
                explanation:
                  'Testing boys.toy_id <> toys.toy_id keeps every combination except the toy the boy already has! (Note Timmy has toy_id = NULL, and NULL <> anything evaluates to UNKNOWN—so Timmy needs an OUTER JOIN in Chapter 10.)',
                runnable: true,
                expectedOutput:
                  '16 rows: 4 missing toys for each of Beaver, Bobby, Davey, and Richie.',
              },
            ],
          },
          {
            heading: 'The NATURAL JOIN: Matching same-named columns automatically',
            body: [
              'Look at boys(boy_id, boy, toy_id) and toys(toy_id, toy): both tables share the exact same column name toy_id! With a **NATURAL JOIN**, you leave off ON completely and SQL automatically equijoins on every column name the two tables have in common.',
              'That also works on Greg’s tables whenever the foreign key and primary key share a name (such as prof_id, zip_code, or contact_id between my_contacts and contact_interest)—and yes, you can freely combine WHERE, GROUP BY, ORDER BY, SUM, and AVG right alongside joins!',
            ],
            tablePreview: {
              title: 'NATURAL JOIN result: boys NATURAL JOIN toys',
              columns: ['boy', 'toy'],
              rows: [
                ['Richie', 'hula hoop'],
                ['Beaver', 'balsa glider'],
                ['Davey', 'toy soldiers'],
                ['Bobby', 'baseball cards'],
              ],
              caption:
                'Produces the exact same matches as our toy_id equijoin, without typing an ON clause.',
            },
            codeBlocks: [
              {
                title: 'Natural join on boys and toys (Runnable SQL)',
                language: 'sql',
                code: `SELECT boys.boy, toys.toy
FROM boys
NATURAL JOIN toys;`,
                explanation:
                  'SQL detects that toy_id exists in both boys and toys and automatically equijoins on boys.toy_id = toys.toy_id.',
                runnable: true,
                expectedOutput:
                  'Davey -> toy soldiers | Bobby -> baseball cards | Beaver -> balsa glider | Richie -> hula hoop.',
              },
              {
                title: 'Natural join + GROUP BY on Greg’s 3NF schema (Head First SQL reference)',
                language: 'sql',
                code: `SELECT mc.first_name, mc.last_name, ci.interest_id
FROM my_contacts mc
NATURAL JOIN contact_interest ci;

SELECT p.profession
FROM my_contacts mc
INNER JOIN profession p
  ON mc.prof_id = p.prof_id
GROUP BY p.profession
ORDER BY p.profession;`,
                explanation:
                  'First query joins my_contacts and contact_interest automatically on their shared contact_id column. Second shows you can combine INNER JOIN with GROUP BY and ORDER BY effortlessly!',
                runnable: false,
                expectedOutput:
                  'Matching contact-interest IDs; deduplicated sorted professions.',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Beware the NATURAL JOIN silent ambush!',
              text: 'NATURAL JOIN silently joins on ALL columns that happen to share the same name! If both tables later add an updated_at or status column, your NATURAL JOIN will suddenly demand that updated_at matches too—returning 0 rows with zero error message!',
            },
          },
          {
            heading: 'Moving on from Inner Joins to Subqueries',
            body: [
              'You can combine INNER JOIN, NATURAL JOIN, and non-equijoins freely with WHERE, GROUP BY, ORDER BY, and aggregate functions like SUM() and AVG(). Once you master joining multiple tables together, your next superpower is nesting one query inside another!',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Cloud & Data Engineering Bridge: Explicit ON / USING & Subqueries Ahead',
              text: 'Because of the accidental column-collision risk, production engineering teams almost always ban NATURAL JOIN in favor of explicit INNER JOIN ... ON ... (or USING (contact_id)). Now that your inner joins are solid, what if you want to feed one query’s result straight into another? Turn to Chapter 9: Subqueries!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Can you join more than two tables in a single query?',
            a: 'Yes! Simply chain additional INNER JOIN ... ON ... clauses one after another—we’ll put multi-table joins and subqueries to heavy work in Chapters 9 and 10.',
          },
          {
            q: 'I noticed you used GROUP BY and ORDER BY in a join—are WHERE, SUM, and AVG fair game too?',
            a: 'Completely fair game! Everything you learned in Chapters 2 and 6—WHERE, GROUP BY, ORDER BY, SUM, AVG, COUNT, DISTINCT, and LIMIT—works right on top of joined tables.',
          },
          {
            q: 'Wait—what if I want to put one SELECT query INSIDE another query instead of running two separate queries?',
            a: 'That’s not crazy talk at all—that’s called a subquery, and it’s the star of Chapter 9!',
          },
        ],
        exercise: {
          prompt:
            'Sharpen Your Pencil ("Who Does What?"): Match each join description to the right join type: (1) combines two tables sharing a column name without ON, (2) combines two tables where column A <> column B using ON, (3) returns rows equal to table1_rows × table2_rows with no condition.',
          options: [
            '(1) Natural join | (2) Non-equijoin | (3) Cross / Cartesian join',
            '(1) Equijoin | (2) Natural join | (3) Inner join',
            '(1) Cross join | (2) Equijoin | (3) Non-equijoin',
            '(1) Non-equijoin | (2) Outer join | (3) Natural join',
          ],
          answer: '(1) Natural join | (2) Non-equijoin | (3) Cross / Cartesian join',
          explanation:
            'Natural joins match identical column names automatically; non-equijoins use inequality operators like <> inside ON; cross/Cartesian joins return the full product of both tables with no condition.',
        },
        toolbox: [
          'Non-equijoin (ON a.col <> b.col): Inner join testing for inequality or ranges rather than equality.',
          'NATURAL JOIN: Inner join that automatically pairs same-named columns without an ON clause (use cautiously!).',
          'Full SQL composability: Combine joins freely with WHERE, GROUP BY, ORDER BY, aggregates, and LIMIT.',
        ],
      },
    ],
  },
];
