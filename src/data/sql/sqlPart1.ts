import type { Chapter } from '../../types/curriculum';

export const sqlPart1Chapters: Chapter[] = [
  {
    id: 'sql-intro',
    track: 'sql',
    numberLabel: 'Intro',
    title: 'How Head First SQL Works',
    tagline: "Who says an SQL book can't be stimulating dinner party conversation?",
    summary:
      'Discover the cognitive science behind Head First SQL, how to trick your brain into treating SQL like a hungry tiger, and the exact roadmap from day-one queries to rock-solid table design.',
    topics: [
      {
        id: 'sql-intro-brain-friendly',
        title: 'Brain-Friendly SQL Learning',
        subtitle: 'Why your brain throws away boring textbooks—and what makes SQL stick',
        readTimeMinutes: 5,
        pdfPages: 'xxv–xxviii',
        storyHook:
          'Imagine hiking through the woods when a hungry tiger leaps onto the trail. Neurons fire. Adrenaline surges. Your brain stamps the moment in permanent neon ink: "IMPORTANT—NEVER FORGET!" Now imagine sitting in a warm, quiet, tiger-free library staring at 560 pages of dry SQL syntax. Your brain tries to do you a favor: it dumps the boring stuff straight into the mental trash to save room for real survival hazards—like never snowboarding in shorts.',
        sections: [
          {
            heading: 'Who This Guide Is For (and Who Should Back Away)',
            body: [
              'If you have access to a relational database management system (RDBMS)—whether MySQL, PostgreSQL, Oracle, SQL Server, or our built-in browser SQLite sandbox—and you want to understand and remember how to design tables and write real queries without falling asleep by page two, you are in the right place.',
              'On the other hand, if you are already a seasoned database architect hunting for a dry alphabetized reference manual, or if you believe a serious technical subject cannot use humor, stories, and anthropomorphized data types, you might prefer a root canal to mixing stripes with plaid.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Dinner Party vs. Lecture Hall',
              text: 'In cognitive studies, learners scored up to 40% higher on post-learning tests when material spoke to them in a personalized, conversational style rather than a formal academic lecture. Your brain perks up whenever it feels like it is in a real conversation.',
            },
          },
          {
            heading: 'Five Principles That Turn Your Brain On',
            body: [
              'Learning SQL is not about cramming disconnected keywords into short-term memory. Based on cognitive science, neurobiology, and educational psychology, Head First SQL wires concepts into multiple brain regions at once:',
              '1. Make it visual: Images are far more memorable than walls of text (producing up to an 89% improvement in transfer studies), especially when explanations sit directly beside the diagrams and tables they describe.',
              '2. Use a conversational style: Stories about dating sticky notes, doughnuts, and runaway clowns beat dry abstractions every time.',
              '3. Think more deeply: Unless you actively flex your neurons on puzzles and exercises, nothing much sticks.',
              '4. Grab—and hold—your attention: Novelty, surprise, and unexpected visuals convince your brain that this material is out of the ordinary.',
              '5. Touch your emotions: You remember what you care about—whether that is curiosity, a groan at a bad pun, or the "I rule!" rush of cracking a tricky query.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Can a learning guide with jokes, clowns, and doughnut ratings really teach serious production SQL?',
            a: 'Yes! Your brain does not care whether a concept wears a suit and tie or a polka-dot clown outfit—it cares about pattern recognition, emotion, and active problem solving. Real engineers still write the exact same CREATE TABLE, SELECT, UPDATE, and JOIN statements underneath.',
          },
          {
            q: 'Do I have to memorize every SQL keyword before writing my first query?',
            a: 'Not at all. Understanding beats memorization every time. Once you grasp why a statement is shaped the way it is, your fingers remember it naturally.',
          },
        ],
        exercise: {
          prompt:
            'Why does Head First SQL pair sticky-note stories, annotated table previews, and puzzles instead of giving you a 500-page keyword encyclopedia?',
          options: [
            'Because SQL only has about five commands total.',
            'Because visual, emotional, and active problem-solving tasks trigger multiple brain pathways so your brain stores SQL like a real-world event instead of filtering it out as background noise.',
            'Because technical books are not allowed to include real SQL syntax.',
            'Because encyclopedias only work for Oracle databases.',
          ],
          answer:
            'Because visual, emotional, and active problem-solving tasks trigger multiple brain pathways so your brain stores SQL like a real-world event instead of filtering it out as background noise.',
          explanation:
            'Your brain actively filters out dry, repetitive text as low-priority noise. Combining visuals, conversational stories, and hands-on challenges convinces your brain the material actually matters.',
        },
        toolbox: [
          'Visual Encoding',
          'Conversational Active Recall',
          'Emotional Engagement',
          'Novelty & Curiosity',
        ],
      },
      {
        id: 'sql-intro-metacognition',
        title: 'Metacognition: Thinking About Thinking',
        subtitle: 'How to bend your brain into submission without brute-force cramming',
        readTimeMinutes: 5,
        pdfPages: 'xxix–xxxi',
        storyHook:
          'Most of us were ordered to learn in school, yet rarely taught how to learn. If you want to absorb SQL deeply without burning out, you need metacognition—paying attention to how you pay attention—so your brain treats SQL like a hungry tiger rather than wallpaper.',
        sections: [
          {
            heading: 'The Slow Way vs. The Brain-Activity Way',
            body: [
              'There are two ways to force new facts into long-term memory. The slow, tedious way is sheer repetition: pound the same syntax into your head until your brain finally sighs, "Fine, they keep staring at this, I guess it must be important."',
              'The faster, deeper way is to spike overall brain activity across multiple senses and hemispheres. Placing annotations right next to tables forces your brain to connect words and structure. Solving challenges—even groaning at a joke—creates emotional hooks that lock concepts in place.',
            ],
            callout: {
              type: 'brain-tip',
              title: 'Make This Your Last Challenging Task Before Bed',
              text: 'Much of the transfer from short-term to long-term memory happens after you close the screen and sleep. If you cram unrelated distractions immediately afterward, part of what you just learned gets overwritten.',
            },
          },
          {
            heading: 'What YOU Can Do to Make SQL Stick',
            body: [
              '• Slow down: The more you truly understand, the less you have to memorize.',
              '• Do the exercises yourself: Reading someone else\'s query solution is like watching someone else lift weights at the gym—they get stronger, not you.',
              '• Never skip "There are no Dumb Questions": Those Q&As are not filler; they hold core edge cases and gotchas.',
              '• Drink plenty of water and listen to your brain: Dehydration and overload silently tank retention. When you catch yourself skimming the same paragraph twice, take a break.',
              '• Talk about it out loud and build something real: Explaining a WHERE clause out loud lights up a different brain region and exposes fuzzy spots instantly.',
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why do I keep seeing the same SQL concepts pop up in multiple chapters?',
            a: 'Intentional redundancy! Unlike reference manuals, learning guides reinforce crucial ideas (like NULL behavior or primary keys) in different contexts so you actually remember them months later.',
          },
          {
            q: 'What if a "Brain Power" prompt does not have one single rigid answer?',
            a: 'Evaluating tradeoffs—like deciding whether to split an address into two columns or one—forces higher-order judgment, which builds far stronger recall than passive multiple choice.',
          },
        ],
        exercise: {
          prompt:
            'You are partway through Chapter 2 and notice you have read the same paragraph about LIKE wildcards three times without absorbing it. According to Head First metacognition principles, what is the smartest next move?',
          options: [
            'Push through faster without stopping so you finish the chapter tonight.',
            'Skip all exercises and "There are no Dumb Questions" boxes to save mental energy.',
            'Recognize your brain is overloaded, take a short break with a glass of water, and return fresh—or try talking the query out loud.',
            'Memorize the ASCII table instead.',
          ],
          answer:
            'Recognize your brain is overloaded, take a short break with a glass of water, and return fresh—or try talking the query out loud.',
          explanation:
            'Once your brain hits overload, trying to shove more syntax in actually hurts retention. Pausing, hydrating, and speaking concepts aloud engages fresh neural pathways.',
        },
        toolbox: [
          'Metacognition',
          'Intentional Redundancy',
          'Active Problem Solving',
          'Sleep Memory Consolidation',
        ],
      },
      {
        id: 'sql-intro-readme',
        title: 'Read Me: Your SQL Learning Roadmap',
        subtitle: 'Syntax first, smart design second, advanced queries third—and lean examples all the way',
        readTimeMinutes: 4,
        pdfPages: 'xxxii–xxxiii',
        storyHook:
          'This is a structured learning journey, not an A-to-Z dictionary. You cannot design brilliant normalized tables until you have actually typed CREATE TABLE, inserted rows, and felt the pain of querying messy data yourself.',
        sections: [
          {
            heading: 'Start at the Beginning and Follow the Three-Act Arc',
            body: [
              'Head First SQL intentionally unfolds in three phases. First, you learn core SQL syntax right away (CREATE, INSERT, SELECT, DELETE, UPDATE) so you can get your hands dirty inside a real database immediately.',
              'Second, once syntax feels natural, you dive into smart table design—atomicity, First Normal Form, Primary Keys, and table transformations—because now you can see firsthand why sloppy schemas make queries painful.',
              'Third, you scale up to multi-table joins, subqueries, constraints, views, and security.',
            ],
            codeBlocks: [
              {
                title: 'Your First Tiny Taste of SQL',
                language: 'sql',
                code: "SELECT 'Hello, Hungry Tiger!' AS message;",
                runnable: true,
                explanation:
                  'We keep every example as lean as possible so you never wade through 200 lines of boilerplate just to see two lines of SQL in action.',
                expectedOutput: 'message: Hello, Hungry Tiger!',
              },
            ],
          },
          {
            heading: 'Standard SQL, MySQL, and Your Interactive Sandbox',
            body: [
              'Every RDBMS—Standard SQL, MySQL, Oracle, MS SQL Server, PostgreSQL, and SQLite—shares the same 95% daily core, with small dialect quirks around the edges.',
              'The original Head First SQL book uses Standard SQL with a nod toward MySQL. In this interactive CloudOpsSolution workspace, runnable SQL code blocks execute live right in your browser via SQLite (sql.js), and we will clearly flag the handful of places where MySQL syntax (like CREATE DATABASE, DESC, or AUTO_INCREMENT) differs from SQLite or cloud warehouses.',
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Why Lean Examples Matter',
              text: 'Real production scripts can run hundreds of lines long, but learning examples are stripped down to the exact SQL clause you are mastering right now. Once you master this 95% core, looking up any RDBMS-specific function takes seconds.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Will the SQL I learn here work if my job uses PostgreSQL, Snowflake, or SQL Server instead of MySQL?',
            a: 'Over 95% of it works identically! SELECT, WHERE, AND, OR, LIKE, BETWEEN, IN, INSERT, UPDATE, DELETE, and Primary Keys are universal ANSI SQL. Where dialects diverge (like date formatting, string escaping, or auto-increment keywords), we call out the exact differences.',
          },
          {
            q: 'Are the exercises and "Sharpen Your Pencil" prompts optional?',
            a: 'Nope! They are core curriculum. Some cement recall, some stretch understanding, and some train you to apply SQL on your own.',
          },
        ],
        exercise: {
          prompt:
            'Why does Head First SQL teach basic INSERT and SELECT statements in Chapters 1–2 BEFORE teaching formal database normalization in Chapter 4?',
          options: [
            'Because normalization is an outdated concept nobody uses anymore.',
            'Because you need hands-on fluency with SQL syntax first—and experiencing messy queries makes the value of smart table design crystal clear.',
            'Because MySQL cannot run CREATE TABLE until you run SELECT first.',
            'Because Chapter 4 only applies to non-relational spreadsheets.',
          ],
          answer:
            'Because you need hands-on fluency with SQL syntax first—and experiencing messy queries makes the value of smart table design crystal clear.',
          explanation:
            'Once you have struggled to query multi-valued fields like interests or messy locations, rules like atomicity and Primary Keys suddenly make total practical sense.',
        },
        toolbox: [
          'Standard SQL 95% Core',
          'Syntax-Then-Design Arc',
          'Lean Examples',
          'MySQL & SQLite Awareness',
        ],
      },
    ],
  },
  {
    id: 'sql-ch1',
    track: 'sql',
    numberLabel: 'Chapter 1',
    title: 'Data and Tables: A Place for Everything',
    tagline: "Don't you just hate losing things—like car keys, coupons, or your application's data?",
    summary:
      "Transform Greg's overflowing pile of dating sticky notes into structured databases and tables, pick the right SQL data types, peek at schemas with DESC, rebuild tables with DROP TABLE, master INSERT variations, and control NULL with NOT NULL and DEFAULT.",
    topics: [
      {
        id: 'sql-ch1-defining-data',
        title: 'Defining Your Data & Categories',
        subtitle: "From Greg's chaotic sticky notes to databases, tables, columns, and rows",
        readTimeMinutes: 7,
        pdfPages: '1–16',
        storyHook:
          'Greg knows a lot of lonely single people and loves playing matchmaker. Until recently, he tracked everyone—names, birthdays, jobs, interests, emails—on sticky notes taped all over his desk. Last week he started helping folks find new jobs too, and his sticky-note system is collapsing fast. How do we rescue Greg before he loses his contacts?',
        sections: [
          {
            heading: 'Cutting Sticky Notes into Columns and Rows',
            body: [
              'Look closely at four of Greg\'s sticky notes. Every single note contains the same categories of information: First Name, Last Name, Birthday, Profession, Location, Status, Email, Interests, and Seeking.',
              'If you sliced each sticky note into separate scraps and laid one person\'s scraps across a table in a horizontal line, that horizontal line is a row (also called a record). Stack another sticky note\'s scraps right underneath it, and every vertical stack of matching information becomes a column (also called a field).',
            ],
            tablePreview: {
              title: "Greg's Sticky Notes Organized as a Table",
              columns: [
                'last_name',
                'first_name',
                'email',
                'birthday',
                'profession',
                'location',
                'status',
                'interests',
                'seeking',
              ],
              rows: [
                [
                  'Branson',
                  'Ann',
                  'annie@boards-r-us.com',
                  '7-1-1962',
                  'Aeronautical Engineer',
                  'San Antonio, TX',
                  'Single, but involved',
                  'RPG, Programming',
                  'New Job',
                ],
                [
                  'Hamilton',
                  'Jamie',
                  'dontbother@yahoo.com',
                  '9-10-1966',
                  'System Administrator',
                  'Sunnyvale, CA',
                  'Single',
                  'Hiking, Writing',
                  'Friends, Women to date',
                ],
                [
                  'Soukup',
                  'Alan',
                  'fprose@yahoo.com',
                  '12-2-1975',
                  'Aeronautical Engineer',
                  'San Antonio, TX',
                  'Married',
                  'RPG, Programming',
                  'Nothing',
                ],
                [
                  'Mendoza',
                  'Angelina',
                  'angel79@gmail.com',
                  '8-19-1979',
                  'Unix System Administrator',
                  'San Francisco, CA',
                  'Married',
                  'Acting, Dancing',
                  'New Job',
                ],
              ],
              caption:
                'Every category becomes a column; every sticky note becomes a single row (record).',
            },
          },
          {
            heading: "What's Inside a Database?",
            body: [
              'A database is the top-level container that holds your tables and other SQL structures related to those tables. Every time you search Google, check IMDb, buy groceries, or get a speeding ticket, an application queries a database.',
              'All tables inside the same database should be connected around a shared theme. For instance, a snack-tracking database named my_snacks might contain a doughnuts table alongside tables for cookies or chips.',
            ],
            tablePreview: {
              title: 'doughnuts (inside the my_snacks database)',
              columns: ['location', 'time', 'date', 'type', 'rating', 'comments'],
              rows: [
                ['Krispy King', '8:56 am', '4/25', 'jelly-filled', 9, 'not enough jelly'],
                ['Duncan\'s Donuts', '10:35 pm', '4/25', 'jelly', 5, 'stale, but tasty'],
              ],
              caption:
                'Tables inside a database usually have lowercase names and group related facts cleanly.',
            },
            callout: {
              type: 'anatomy',
              title: 'Columns vs. Rows (Fields vs. Records)',
              text: 'A column (or field) stores one specific kind of data across all entries—like Single, Married, Divorced in status. A row (or record) holds all the column values describing a single thing—like one person on Greg\'s list.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'I already track tables like this in Excel. How is an SQL database different?',
            a: 'Spreadsheets are great for small manual grids and quick formulas, but SQL databases enforce strict data types per column, prevent unauthorized access per database, scale to millions of rows without choking, and let you query, update, and connect multiple tables programmatically.',
          },
          {
            q: 'Do column and table names have to be lowercase?',
            a: 'Not strictly required by SQL, which is case-insensitive for keywords, but keeping table and column names lowercase with underscores avoids confusion across operating systems and databases.',
          },
        ],
        exercise: {
          prompt:
            'Suppose you are designing two tables inside an online_store_db database: product_info and shopping_cart. Which set of columns belongs in shopping_cart?',
          options: [
            'book_title, author, isbn, publication_year',
            'product_id, customer_id, quantity, total_cost',
            'first_name, last_name, bank_balance, pin_number',
            'doughnut_name, doughnut_type, rating, comments',
          ],
          answer: 'product_id, customer_id, quantity, total_cost',
          explanation:
            'Just like the book solution on page 16, product_info holds catalog attributes (name, size, cost), whereas shopping_cart connects a customer to chosen products with quantities and totals.',
        },
        toolbox: ['Database Container', 'Table', 'Column (Field)', 'Row (Record)'],
      },
      {
        id: 'sql-ch1-create-db-table',
        title: 'CREATE DATABASE, USE & CREATE TABLE',
        subtitle: 'Taking command at the SQL prompt and building doughnut_list and my_contacts',
        readTimeMinutes: 8,
        pdfPages: '17–23',
        storyHook:
          'Enough sticky-note origami—time to open an SQL console and boss your RDBMS around. First we build a database container for Greg (gregs_list), step inside it, and define tables for both doughnuts and Greg\'s contacts.',
        sections: [
          {
            heading: 'Creating and Selecting Your Database',
            body: [
              'In a server-based RDBMS like MySQL, all tables live inside a database. You create one with CREATE DATABASE gregs_list; and switch into it with USE gregs_list; before creating any tables.',
              'Notice three SQL habits right away: (1) SQL keywords like CREATE DATABASE and USE are capitalized by convention so commands stand out from your names, (2) spaces are illegal in names so we connect words with underscores (gregs_list, not greg\'s_list—apostrophes have a special meaning in SQL!), and (3) every statement ends with a semicolon (;).',
            ],
            codeBlocks: [
              {
                title: 'MySQL: Create and Enter gregs_list',
                language: 'sql',
                code: 'CREATE DATABASE gregs_list;\nUSE gregs_list;',
                runnable: false,
                explanation:
                  'CREATE DATABASE creates the empty container; USE tells your RDBMS that every subsequent table command belongs inside gregs_list.',
                expectedOutput: 'Query OK, 1 row affected (0.01 sec)\nDatabase changed',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'MySQL vs. SQLite (and Your Browser Sandbox)',
              text: 'MySQL and SQL Server use CREATE DATABASE and USE db_name to switch databases on a server. Our interactive browser playground runs SQLite (sql.js), where your current session is already a single database—so you skip CREATE DATABASE / USE and start straight at CREATE TABLE!',
            },
          },
          {
            heading: 'Setting the Table: doughnut_list and my_contacts',
            body: [
              'Let\'s put CREATE TABLE to work on doughnut_list, a simple two-column table storing doughnut names and styles (filled, ring, cruller). Inside the parentheses, each column has a name followed by its data type, separated by commas—with NO comma after the very last column.',
              'Next, we scale the exact same pattern up to Greg\'s 9-column my_contacts table. Watch the column names carefully: last_name VARCHAR(30) is a completely different column from lastname VARCHAR(30)!',
            ],
            codeBlocks: [
              {
                title: 'Create doughnut_list (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS doughnut_list;
CREATE TABLE doughnut_list
(
  doughnut_name VARCHAR(10),
  doughnut_type VARCHAR(6)
);
PRAGMA table_info(doughnut_list);`,
                runnable: true,
                explanation:
                  'VARCHAR(10) means "variable character text up to 10 characters long." Notice there is no comma after the final column before );.',
                expectedOutput:
                  'Columns: doughnut_name (VARCHAR(10)), doughnut_type (VARCHAR(6))',
              },
              {
                title: "Create Greg's my_contacts Table (Runnable SQL)",
                language: 'sql',
                code: `CREATE TABLE IF NOT EXISTS my_contacts
(
  last_name VARCHAR(30),
  first_name VARCHAR(20),
  email VARCHAR(50),
  birthday DATE,
  profession VARCHAR(50),
  location VARCHAR(50),
  status VARCHAR(20),
  interests VARCHAR(100),
  seeking VARCHAR(100)
);
PRAGMA table_info(my_contacts);`,
                runnable: true,
                explanation:
                  'Every column from Greg\'s sticky notes gets a clean underscore name, a data type, and an estimated maximum character length. (Using IF NOT EXISTS keeps the pre-seeded sandbox data intact!)',
                expectedOutput:
                  'Lists the columns of my_contacts (9 columns when created fresh; 11 including contact_id and gender in the pre-seeded sandbox)',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why do I need to create a database container if I only have one table?',
            a: 'SQL organizes permissions and security around databases. Granting or revoking user access to a whole database is far cleaner than managing individual permissions across dozens of tables.',
          },
          {
            q: 'Do I have to capitalize CREATE TABLE, or will lowercase work?',
            a: 'SQL is case-insensitive for keywords, so create table works fine. Capitalizing keywords is a best practice so commands visually jump off the page from lowercase table and column names.',
          },
          {
            q: "Why couldn't we name the database greg's_list with an apostrophe?",
            a: 'The single quote (apostrophe) is reserved to mark the start and end of text strings in SQL. Using it in a database or table name creates endless syntax headaches.',
          },
          {
            q: 'What if I prefer camelCase like gregsList and myContacts instead of underscores?',
            a: 'You can use camelCase, as long as you stay 100% consistent across all tables and columns. Most SQL teams prefer snake_case (gregs_list, my_contacts) because some systems ignore case in identifiers.',
          },
        ],
        exercise: {
          prompt:
            'Look at Greg\'s sticky note heading "Last Name" vs. the SQL column "last_name" in CREATE TABLE my_contacts. Why must we change "Last Name" to "last_name" (or similar) before running CREATE TABLE?',
          options: [
            'Because SQL rejects spaces inside unquoted column names and treats "last" and "name" as separate tokens; also, omitting the underscore later (lastname) refers to a different column.',
            'Because SQL columns can never exceed 8 characters.',
            'Because uppercase letters cause a syntax error in MySQL.',
            'Because column names must always start with an underscore.',
          ],
          answer:
            'Because SQL rejects spaces inside unquoted column names and treats "last" and "name" as separate tokens; also, omitting the underscore later (lastname) refers to a different column.',
          explanation:
            'From page 20–22: spaces break unquoted SQL identifiers, and capitalization + underscores keep multi-word names consistent and typo-free.',
        },
        toolbox: [
          'CREATE DATABASE',
          'USE',
          'CREATE TABLE',
          'Snake-Case Naming',
          'Semicolon (;)',
        ],
      },
      {
        id: 'sql-ch1-data-types',
        title: 'SQL Data Types: VARCHAR, INT, DEC, DATE, CHAR & BLOB',
        subtitle: 'Picking the right container so SQL stores numbers, dates, and text without mucking them up',
        readTimeMinutes: 8,
        pdfPages: '23–26',
        storyHook:
          'You just built my_contacts with VARCHAR and DATE. Easy, right? Wait—what happens if you add a doughnut price column as VARCHAR? Values stored as VARCHAR are treated as text, so you cannot add, subtract, or average them! Time to meet the rest of the SQL data type crew.',
        sections: [
          {
            heading: 'Take a Meeting with the Core SQL Data Types',
            body: [
              'Each SQL data type specializes in protecting one specific kind of value:',
              '• VARCHAR(n): Flexible text up to 255 characters (larger limits in newer engines); adapts to the actual length of your string.',
              '• CHAR(n) / CHARACTER(n): Rigid, fixed-length text—ideal when every entry has the exact same length, like gender CHAR(1) ("M"/"F") or two-letter state CHAR(2) ("CA", "TX").',
              '• BLOB (and TEXT): Built for large gobs of data beyond 255 characters—like long user comments or binary blobs.',
              '• INT / INTEGER: Whole numbers only (positive, zero, or negative)—no fractions allowed!',
              '• DEC(m, d) / DECIMAL(m, d): Exact decimal numbers where m is total digits and d is digits after the decimal point (e.g., DEC(5,2) stores up to 999.99, DEC(6,2) stores 5678.39).',
              '• DATE vs. DATETIME / TIMESTAMP vs. TIME: DATE stores calendar dates without times; DATETIME stores both date and time (great for scheduled future meetings); TIMESTAMP usually captures the current event time; TIME stores time of day without a date.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Data Type Names Vary Across RDBMSs!',
              text: 'There is no single universal standard for every data type name. MySQL uses DEC, INT, DATETIME, and BLOB; PostgreSQL prefers NUMERIC, TEXT, and BYTEA; SQLite uses dynamic affinity (INTEGER, TEXT, REAL). Always double-check your engine\'s manual.',
            },
          },
          {
            heading: 'Which Data Type Fits Best? (Head First Solutions)',
            body: [
              'Choosing the right data type shrinks disk storage and unlocks fast math and string operations. Notice a classic beginner trap below: why is phone_number stored as CHAR(10) instead of INT? Because you will never add or divide phone numbers, and numeric types drop leading zeros!',
            ],
            tablePreview: {
              title: 'Which Data Type? — Chapter 1 Reference Solutions',
              columns: ['Column Name', 'Description', 'Example', 'Best Choice of Data Type'],
              rows: [
                ['price', 'The cost of an item for sale', '5678.39', 'DEC(6,2)'],
                ['zip_code', 'Five to 10 characters', '90210-0010', 'VARCHAR(10)'],
                ['atomic_weight', 'Atomic weight up to 6 decimal places', '4.002602', 'DEC(10,6)'],
                ['comments', 'Large block of text, > 255 chars', 'Long meeting note...', 'BLOB (or TEXT)'],
                ['quantity', 'How many items in stock', '239', 'INT'],
                ['tax_rate', 'A percentage', '3.755', 'DEC(4,3)'],
                ['book_title', 'A text string', 'Head First SQL', 'VARCHAR(50)'],
                ['gender', 'One character, either M or F', 'M', 'CHAR(1)'],
                ['phone_number', 'Ten digits, no punctuation', '2105552367', 'CHAR(10)'],
                ['state', 'Two-character state abbreviation', 'TX, CA', 'CHAR(2)'],
                ['anniversary', 'Month, day, year', '11/22/2006', 'DATE'],
                ['games_won', 'Integer count of games won', '15', 'INT'],
                ['meeting_time', 'A time and day for a future event', '10:30 a.m. 4/12/2020', 'DATETIME'],
              ],
              caption:
                'Note: On page 26, zip_code uses VARCHAR(10) because 5-digit and 9-digit+hyphen ZIPs vary in length, whereas phone_number uses CHAR(10) because 10-digit US numbers are fixed-width text.',
            },
            codeBlocks: [
              {
                title: 'Store Inventory Table Using Mixed Data Types (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS store_item;
CREATE TABLE store_item
(
  book_title VARCHAR(50),
  price DEC(6,2),
  quantity INT,
  state CHAR(2),
  release_date DATE
);
INSERT INTO store_item VALUES ('Head First SQL', 44.95, 239, 'CA', '2007-08-01');
SELECT book_title, price, quantity, price * quantity AS inventory_value FROM store_item;`,
                runnable: true,
                explanation:
                  'Because price is DEC and quantity is INT, SQL can multiply price * quantity directly inside a SELECT query!',
                expectedOutput:
                  'book_title: Head First SQL | price: 44.95 | quantity: 239 | inventory_value: 10743.05',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Why not just make every text column a BLOB so I never worry about character limits?',
            a: 'BLOBs eat far more storage space and slow down your database as it grows. Worse, many databases prohibit standard string functions and indexing directly on BLOB columns.',
          },
          {
            q: 'Why bother with INT and DEC if VARCHAR can hold digits too?',
            a: 'Storage efficiency and math! Choosing numeric types keeps your table smaller, sorts numbers numerically instead of alphabetically (so 10 > 2 instead of "10" < "2"), and enables arithmetic.',
          },
        ],
        exercise: {
          prompt:
            'Which SQL data type is the BEST choice for storing a 10-digit US phone number like 0105552367 (no dashes) and why?',
          options: [
            'INT, because phone numbers only contain digits 0–9.',
            'CHAR(10), because every US phone number is fixed at 10 characters, you never do math on it, and text preserves leading zeros.',
            'DEC(10,0), so it can hold large numbers accurately.',
            'BLOB, because phone numbers can exceed 255 digits.',
          ],
          answer:
            'CHAR(10), because every US phone number is fixed at 10 characters, you never do math on it, and text preserves leading zeros.',
          explanation:
            'From page 26: even though a phone number looks numeric, you never perform mathematical operations on it, and an INT would strip any leading zero.',
        },
        toolbox: ['VARCHAR(n)', 'CHAR(n)', 'INT', 'DEC(m,d)', 'DATE / DATETIME', 'BLOB'],
      },
      {
        id: 'sql-ch1-desc-drop',
        title: 'Peeking & Rebuilding: DESC and DROP TABLE',
        subtitle: 'Inspecting your table structure, hitting ERROR 1050, and rebuilding cleanly with DROP TABLE',
        readTimeMinutes: 7,
        pdfPages: '27–33',
        storyHook:
          'You created my_contacts—awesome! Now you want to check your column names and suddenly realize: "Oops! I forgot a gender column for Greg\'s dating matches!" Can you just edit CREATE TABLE and run it again? Wait until your RDBMS yells back.',
        sections: [
          {
            heading: 'Inspecting Your Table with DESC (DESCRIBE)',
            body: [
              'In MySQL, DESC my_contacts; (short for DESCRIBE my_contacts;) displays every column\'s name, data type, whether NULL values are permitted, key status, and default value.',
              'Remember: DESC shows the structure (blueprint) of the table, NOT the rows of data inside it.',
            ],
            codeBlocks: [
              {
                title: 'MySQL: Inspect Structure with DESC',
                language: 'sql',
                code: 'DESC my_contacts;',
                runnable: false,
                explanation:
                  'In MySQL, DESC returns a summary grid of Field, Type, Null, Key, Default, and Extra.',
                expectedOutput:
                  'last_name (varchar(30), YES) ... seeking (varchar(100), YES) — 9 rows in set',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'DESC in MySQL vs. PRAGMA in SQLite',
              text: 'SQLite does not support the DESC table_name; shortcut (in SQL, DESC also means descending sort order!). In SQLite, run PRAGMA table_info(my_contacts); to inspect columns, types, and NOT NULL constraints.',
            },
          },
          {
            heading: 'You Cannot Recreate an Existing Table—Use DROP TABLE First',
            body: [
              'In the Chapter 1 SQL Magnets challenge, trying to re-run CREATE TABLE my_contacts with a new gender CHAR(1) column triggers: ERROR 1050 (42S01): Table \'my_contacts\' already exists.',
              'Because my_contacts has no data in it yet, the quickest fix is to erase the old table with DROP TABLE my_contacts; and run the updated CREATE TABLE statement.',
            ],
            codeBlocks: [
              {
                title: 'MySQL: Drop and Recreate my_contacts with gender CHAR(1)',
                language: 'sql',
                code: `DROP TABLE my_contacts;

CREATE TABLE my_contacts
(
  last_name VARCHAR(30),
  first_name VARCHAR(20),
  email VARCHAR(50),
  gender CHAR(1),
  birthday DATE,
  profession VARCHAR(50),
  location VARCHAR(50),
  status VARCHAR(20),
  interests VARCHAR(100),
  seeking VARCHAR(100)
);`,
                runnable: false,
                explanation:
                  'In MySQL, once DROP TABLE removes the empty table, you can recreate my_contacts with the new gender CHAR(1) column.',
                expectedOutput: 'Query OK, 0 rows affected',
              },
              {
                title: 'Practice DROP & Rebuild on a Draft Table (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS my_contacts_draft;
CREATE TABLE my_contacts_draft (last_name VARCHAR(30), first_name VARCHAR(20));

-- Forgot gender? Drop the empty draft and rebuild it:
DROP TABLE my_contacts_draft;
CREATE TABLE my_contacts_draft
(
  last_name VARCHAR(30),
  first_name VARCHAR(20),
  email VARCHAR(50),
  gender CHAR(1),
  birthday DATE,
  profession VARCHAR(50),
  location VARCHAR(50),
  status VARCHAR(20),
  interests VARCHAR(100),
  seeking VARCHAR(100)
);
PRAGMA table_info(my_contacts_draft);`,
                runnable: true,
                explanation:
                  'Using a draft table lets you practice DROP TABLE + CREATE TABLE + PRAGMA table_info safely without erasing the pre-seeded my_contacts dataset!',
                expectedOutput: '10 columns including gender (CHAR(1))',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'DROP TABLE Is Irreversible!',
              text: 'DROP TABLE deletes the table AND every single row stored inside it—with zero "Are you sure?" prompt! Later in Chapter 4 we will learn ALTER TABLE to modify populated tables without wiping your data.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Why is there no comma after the last column (seeking VARCHAR(100))?',
            a: 'The closing parenthesis ) tells the RDBMS the column list has ended. Adding a trailing comma right before ); causes a syntax error.',
          },
          {
            q: 'What if my table ALREADY has valuable data in it when I realize I forgot a column?',
            a: 'Do NOT use DROP TABLE! In Chapter 4 and Chapter 5 you will use ALTER TABLE to add or modify columns without destroying existing records.',
          },
          {
            q: 'Is typing long CREATE TABLE commands over and over at the prompt annoying?',
            a: 'Yes! Keep your SQL scripts in a plain-text editor (not Word, which injects invisible formatting characters!) so you can tweak a line and paste cleanly.',
          },
        ],
        exercise: {
          prompt:
            'In Chapter 1\'s "Who Am I?" costume party, one attendee brags: "I can dispose of your unwanted tables" and another says "I can give you a peek at your table format." Which two SQL commands are speaking?',
          options: [
            'DELETE TABLE and SHOW TABLE',
            'DROP TABLE and DESC',
            'REMOVE TABLE and SELECT *',
            'USE DATABASE and CREATE TABLE',
          ],
          answer: 'DROP TABLE and DESC',
          explanation:
            'From page 33 & 51: DROP TABLE disposes of unwanted tables (structure + data), and DESC gives you a peek at your table format.',
        },
        toolbox: ['DESC / DESCRIBE', 'PRAGMA table_info', 'DROP TABLE', 'Plain-Text Editor'],
      },
      {
        id: 'sql-ch1-insert-select',
        title: 'INSERT INTO Variations & Peeking with SELECT *',
        subtitle: 'Loading sticky-note rows, avoiding ERROR 1136, and handling incomplete records',
        readTimeMinutes: 8,
        pdfPages: '34–43',
        storyHook:
          'Your shiny new my_contacts table is standing by—completely empty. Time to move Greg\'s sticky notes inside! Let\'s add Jillian Anderson, dodge the classic comma and quote bugs that baffle beginners, and figure out what to do with Pat\'s half-blank sticky note.',
        sections: [
          {
            heading: 'Anatomy of INSERT INTO & Quoting Rules',
            body: [
              'An INSERT INTO statement specifies the target table, an optional column list in parentheses, the keyword VALUES, and the matching list of values in parentheses.',
              'Order and data-type formatting both matter: values for VARCHAR, CHAR, DATE, and BLOB columns MUST be wrapped in single quotes (\'Anderson\', \'1980-09-05\'), while numeric values for INT and DEC columns NEVER wear quotes (3, 3.50).',
            ],
            codeBlocks: [
              {
                title: 'Insert Full Contact & Numeric Doughnut Purchase (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS doughnut_purchases;
CREATE TABLE doughnut_purchases
(
  donut_type VARCHAR(20),
  dozens INT,
  topping VARCHAR(20),
  price DEC(4,2)
);
INSERT INTO doughnut_purchases (donut_type, dozens, topping, price)
VALUES ('jelly', 3, 'sprinkles', 3.50);

SELECT * FROM doughnut_purchases;`,
                runnable: true,
                explanation:
                  "Notice 'jelly' and 'sprinkles' use single quotes, while 3 (INT) and 3.50 (DEC) have NO quotes.",
                expectedOutput: 'jelly | 3 | sprinkles | 3.5',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Why Three Different Typos Trigger the Same Error',
              text: "In MySQL, forgetting one value, forgetting one column name, or forgetting a comma between 'Technical Writer' and 'Palo Alto, CA' (SQL concatenates adjacent strings!) ALL raise ERROR 1136 (21S01): Column count doesn't match value count at row 1. Always count both lists carefully!",
            },
          },
          {
            heading: 'Three Official INSERT Variations & SELECT *',
            body: [
              '1. Changing column order: You can list columns in any order you like, as long as the values follow that exact same order.',
              '2. Omitting column names: You can drop the column list completely if—and only if—you supply every column\'s value in the exact order used in CREATE TABLE.',
              '3. Leaving columns out: For incomplete records—like Pat the Postal Worker, whose sticky note is missing a last name, gender, and birthday—list ONLY the columns you have! SQL fills the omitted columns with NULL.',
              'To inspect the rows inside your table (unlike DESC, which only shows columns), run SELECT * FROM my_contacts;.',
            ],
            codeBlocks: [
              {
                title: 'Three INSERT Variations + SELECT * Peek (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS my_contacts_ch1;
CREATE TABLE my_contacts_ch1
(
  last_name VARCHAR(30),
  first_name VARCHAR(20),
  email VARCHAR(50),
  gender CHAR(1),
  birthday DATE,
  profession VARCHAR(50),
  location VARCHAR(50),
  status VARCHAR(20),
  interests VARCHAR(100),
  seeking VARCHAR(100)
);

-- Variation 1: Standard full column list
INSERT INTO my_contacts_ch1
(last_name, first_name, email, gender, birthday, profession, location, status, interests, seeking)
VALUES
('Anderson', 'Jillian', 'jill_anderson@breakneckpizza.com', 'F', '1980-09-05', 'Technical Writer', 'Palo Alto, CA', 'Single', 'Kayaking, Reptiles', 'Relationship, Friends');

-- Variation 2: Omitting column names (must supply ALL 10 values in CREATE TABLE order)
INSERT INTO my_contacts_ch1
VALUES
('Funyon', 'Steve', 'steve@onionflavoredrings.com', 'M', '1970-04-01', 'Punk', 'Grover''s Mill, NJ', 'Single', 'smashing the state', 'compatriots, guitar players');

-- Variation 3: Leaving unknown columns out (Pat the Postal Worker)
INSERT INTO my_contacts_ch1 (first_name, email, profession, location)
VALUES ('Pat', 'patpost@breakneckpizza.com', 'Postal Worker', 'Princeton, NJ');

SELECT first_name, last_name, gender, birthday, profession FROM my_contacts_ch1;`,
                runnable: true,
                explanation:
                  'Pat is inserted cleanly without a last_name, gender, or birthday—those unassigned columns hold NULL. (We use a Chapter 1 table copy here so the pre-seeded my_contacts table stays intact.)',
                expectedOutput:
                  "Jillian Anderson ('F', 1980-09-05) | Steve Funyon ('M', 1970-04-01) | Pat (NULL, NULL, NULL)",
              },
            ],
            tablePreview: {
              title: 'my_contacts After Inserting Jillian and Pat',
              columns: ['last_name', 'first_name', 'email', 'gender', 'birthday', 'profession', 'location'],
              rows: [
                ['Anderson', 'Jillian', 'jill_anderson@breakneckpizza.com', 'F', '1980-09-05', 'Technical Writer', 'Palo Alto, CA'],
                [null, 'Pat', 'patpost@breakneckpizza.com', null, null, 'Postal Worker', 'Princeton, NJ'],
              ],
              caption: 'Unassigned columns from Pat\'s partial INSERT default to NULL.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: "Why did my INSERT with 'Technical Writer' 'Palo Alto, CA' (missing comma) say the column count didn't match?",
            a: "In SQL, two string literals separated only by whitespace are treated as one combined string! So 10 columns received only 9 values—one missing comma triggers the exact same mismatch error.",
          },
          {
            q: 'Does SELECT * FROM my_contacts modify anything in the table?',
            a: 'Nope! SELECT is strictly read-only—it just displays the rows and columns stored in your table.',
          },
        ],
        exercise: {
          prompt:
            'Look at this broken statement:\nINSERT INTO my_contacts (last_name, first_name, email, gender, birthday, profession, location, status, interests, seeking) VALUES (\'Anderson\', \'Jillian\', \'jill_anderson@breakneckpizza.com\', \'F\', \'1980-09-05\', \'Technical Writer\', \'Single\', \'Kayaking, Reptiles\', \'Relationship, Friends\');\nWhat is wrong?',
          options: [
            'The birthday needs no single quotes because numbers never wear quotes.',
            'It lists 10 columns including location, but only supplies 9 values (the location value is missing).',
            'You cannot insert two hobbies into interests.',
            'There must be a comma after seeking.',
          ],
          answer:
            'It lists 10 columns including location, but only supplies 9 values (the location value is missing).',
          explanation:
            "From page 39–40: location is in the column list, yet 'Palo Alto, CA' was accidentally skipped in VALUES, causing a column/value count mismatch.",
        },
        toolbox: [
          'INSERT INTO ... VALUES',
          'Reordered Column Inserts',
          'Partial Column Inserts',
          'SELECT * FROM',
        ],
      },
      {
        id: 'sql-ch1-null-default',
        title: 'NULL, NOT NULL, and DEFAULT',
        subtitle: 'Confessions of a NULL, locking out blanks with NOT NULL, and auto-filling defaults',
        readTimeMinutes: 7,
        pdfPages: '44–51',
        storyHook:
          'When we skipped Pat\'s last name, NULL mysteriously showed up in the table. Is NULL just a fancy word for zero? An empty string? Nothing at all? Time for an exclusive SQL Exposed interview with NULL itself—and two ways to keep NULL out when you don\'t want it.',
        sections: [
          {
            heading: 'SQL Exposed: Confessions of a NULL',
            body: [
              'Let\'s set the record straight: NULL is NOT zero (0), and NULL is NOT an empty string (\'\', which is still a valid text string of length zero). NULL is an undefined value.',
              'Think of NULL as the inside of an unopened box. You have no idea what is inside—it might even be empty—so you can NEVER say one unopened box equals another unopened box. That is why in SQL, NULL never equals NULL!',
            ],
            callout: {
              type: 'watch-out',
              title: 'NULL Is Undefined—Never Equals 0, \'\', or NULL',
              text: 'Because NULL means "unknown/undefined," comparing two NULLs with = does NOT return true. We will learn the special IS NULL keyword for finding NULLs in Chapter 2.',
            },
          },
          {
            heading: 'Taming NULL with NOT NULL and DEFAULT',
            body: [
              'If twenty people named Pat land in my_contacts with NULL last names, finding the right Pat becomes a nightmare. By adding NOT NULL after a column\'s data type in CREATE TABLE, SQL rejects any INSERT that tries to leave that column NULL.',
              'Even better: if a column usually takes a standard value (like a $1.00 doughnut price), pair NOT NULL with DEFAULT 1.00. Whenever an INSERT omits doughnut_cost, SQL automatically fills in 1.00!',
            ],
            codeBlocks: [
              {
                title: 'NOT NULL and DEFAULT on doughnut_list (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS doughnut_list;
CREATE TABLE doughnut_list
(
  doughnut_name VARCHAR(10) NOT NULL,
  doughnut_type VARCHAR(6) NOT NULL,
  doughnut_cost DEC(3,2) NOT NULL DEFAULT 1.00
);

INSERT INTO doughnut_list VALUES ('Blooberry', 'filled', 2.00);
INSERT INTO doughnut_list (doughnut_name, doughnut_type) VALUES ('Cinnamondo', 'ring');
INSERT INTO doughnut_list (doughnut_name, doughnut_type) VALUES ('Rockstar', 'cruller');
INSERT INTO doughnut_list (doughnut_name, doughnut_type) VALUES ('Carameller', 'cruller');
INSERT INTO doughnut_list VALUES ('Appleblush', 'filled', 1.40);

SELECT * FROM doughnut_list;`,
                runnable: true,
                explanation:
                  'Cinnamondo, Rockstar, and Carameller omit doughnut_cost, so SQL automatically fills in the DEFAULT 1.00.',
                expectedOutput:
                  'Blooberry (2.00), Cinnamondo (1.00), Rockstar (1.00), Carameller (1.00), Appleblush (1.40)',
              },
            ],
            tablePreview: {
              title: 'doughnut_list with DEFAULT 1.00 Applied',
              columns: ['doughnut_name', 'doughnut_type', 'doughnut_cost'],
              rows: [
                ['Blooberry', 'filled', '2.00'],
                ['Cinnamondo', 'ring', '1.00'],
                ['Rockstar', 'cruller', '1.00'],
                ['Carameller', 'cruller', '1.00'],
                ['Appleblush', 'filled', '1.40'],
              ],
              caption: 'Rows omitting doughnut_cost automatically receive 1.00 from DEFAULT.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Should I put NOT NULL on EVERY column in my_contacts?',
            a: 'Think carefully! Only add NOT NULL to columns you always guarantee will have data (like first_name, last_name, or email if required). If you mark every single column NOT NULL, you will never be able to save partial sticky notes like Pat\'s!',
          },
          {
            q: 'Does a DEFAULT value have to match the column\'s data type?',
            a: 'Yes! A DEC(3,2) column expects a numeric default like 1.00 (no quotes), while a VARCHAR column expects a single-quoted default like \'Single\'.',
          },
        ],
        exercise: {
          prompt:
            'Given:\nCREATE TABLE doughnut_list (\n  doughnut_name VARCHAR(10) NOT NULL,\n  doughnut_type VARCHAR(6) NOT NULL,\n  doughnut_cost DEC(3,2) NOT NULL DEFAULT 1.00\n);\nWhat happens when you run:\nINSERT INTO doughnut_list (doughnut_name, doughnut_type) VALUES (\'Rockstar\', \'cruller\');',
          options: [
            'SQL throws an error because doughnut_cost is NOT NULL and no value was supplied.',
            'SQL inserts NULL into doughnut_cost.',
            'SQL succeeds and sets doughnut_cost to 1.00 automatically.',
            'SQL sets doughnut_cost to 0.',
          ],
          answer: 'SQL succeeds and sets doughnut_cost to 1.00 automatically.',
          explanation:
            'When a column has DEFAULT 1.00 and an INSERT omits that column, the RDBMS supplies 1.00 before checking the NOT NULL constraint.',
        },
        toolbox: ['NULL (Undefined)', 'Empty String (\'\') vs NULL', 'NOT NULL', 'DEFAULT'],
      },
    ],
  },
  {
    id: 'sql-ch2',
    track: 'sql',
    numberLabel: 'Chapter 2',
    title: 'The SELECT Statement: Gifted Data Retrieval',
    tagline: 'SELECT * FROM gifts WHERE contents = "expensive"; — wait, check those quotes!',
    summary:
      'Query easy_drinks and my_contacts using SELECT and WHERE, escape apostrophes without hanging your prompt, project specific columns, filter with comparison operators, combine rules with AND/OR/NOT, find NULLs via IS NULL, and match patterns or sets with LIKE, BETWEEN, and IN.',
    topics: [
      {
        id: 'sql-ch2-select-where',
        title: 'SELECT * & WHERE with easy_drinks and my_contacts',
        subtitle: 'Finding Anne from San Fran without reading hundreds of rows by hand',
        readTimeMinutes: 8,
        pdfPages: '53–64',
        storyHook:
          'Greg finally got all his sticky notes into my_contacts and scored two concert tickets! He wants to invite an Anne he met in San Francisco, so he runs SELECT * FROM my_contacts; and starts scanning line by line... four Annes later (including one involved with Tim and one who wants a cowpoke), he still hasn\'t checked the rest of his huge table! There has to be a smarter way.',
        sections: [
          {
            heading: 'Letting WHERE Do the Searching (and What * Really Means)',
            body: [
              'Instead of squinting through every row, add a WHERE clause to tell your RDBMS which rows to keep: SELECT * FROM my_contacts WHERE first_name = \'Anne\';.',
              'The star (*) in SELECT * literally means "all columns in the table." (In SQL lingo, always pronounce * as "star," never "asterisk"—"SELECT star from my_contacts" rolls right off the tongue!).',
            ],
            codeBlocks: [
              {
                title: 'Filtering my_contacts by first_name (Runnable SQL)',
                language: 'sql',
                code: "SELECT last_name, first_name, email, location\nFROM my_contacts\nWHERE first_name = 'Anne';",
                runnable: true,
                explanation:
                  'SQL checks every row in my_contacts: if first_name matches Anne, that row is returned.',
                expectedOutput:
                  '6 rows (Anne Toth, Anne Manson, Anne Hardy, Anne Parker, Anne Blunt, Anne Jacobs)',
              },
            ],
          },
          {
            heading: 'Name That Drink: Building and Querying easy_drinks',
            body: [
              'The Head First Lounge needs bartenders to query two-ingredient recipes quickly from the easy_drinks table inside the drinks database.',
              'Notice the golden WHERE quoting rule demonstrated by "Name That Drink": text columns (VARCHAR, CHAR, DATE, BLOB) MUST use single quotes (\'Sprite\'), while numeric columns (DEC, INT) NEVER use quotes (amount2 = 6). Never use unquoted text (main = soda throws an error!) or double quotes ("orange juice").',
            ],
            tablePreview: {
              title: 'easy_drinks (Head First Lounge)',
              columns: ['drink_name', 'main', 'amount1', 'second', 'amount2', 'directions'],
              rows: [
                ['Blackthorn', 'tonic water', 1.5, 'pineapple juice', 1, 'stir with ice, strain into cocktail glass with lemon twist'],
                ['Blue Moon', 'soda', 1.5, 'blueberry juice', 0.75, 'stir with ice, strain into cocktail glass with lemon twist'],
                ['Oh My Gosh', 'peach nectar', 1, 'pineapple juice', 1, 'stir with ice, strain into shot glass'],
                ['Lime Fizz', 'Sprite', 1.5, 'lime juice', 0.75, 'stir with ice, strain into cocktail glass'],
                ['Kiss on the Lips', 'cherry juice', 2, 'apricot nectar', 7, 'serve over ice with straw'],
                ['Hot Gold', 'peach nectar', 3, 'orange juice', 6, 'pour hot orange juice in mug and add peach nectar'],
                ['Lone Tree', 'soda', 1.5, 'cherry juice', 0.75, 'stir with ice, strain into cocktail glass'],
                ['Greyhound', 'soda', 1.5, 'grapefruit juice', 5, 'serve over ice, stir well'],
                ['Indian Summer', 'apple juice', 2, 'hot tea', 6, 'add juice to mug and top off with hot tea'],
                ['Bull Frog', 'iced tea', 1.5, 'lemonade', 5, 'serve over ice with lime slice'],
                ['Soda and It', 'soda', 2, 'grape juice', 1, 'shake in cocktail glass, no ice'],
              ],
              caption: 'amount1 and amount2 are measured in ounces.',
            },
            codeBlocks: [
              {
                title: 'MySQL: Create drinks Database & easy_drinks Table (Book Solution p. 117)',
                language: 'sql',
                code: `CREATE DATABASE drinks;
USE drinks;

CREATE TABLE easy_drinks
(
  drink_name VARCHAR(16),
  main VARCHAR(20),
  amount1 DEC(3,1),
  second VARCHAR(20),
  amount2 DEC(4,2),
  directions VARCHAR(250)
);

INSERT INTO easy_drinks VALUES
('Blackthorn', 'tonic water', 1.5, 'pineapple juice', 1, 'stir with ice, strain into cocktail glass with lemon twist'),
('Blue Moon', 'soda', 1.5, 'blueberry juice', 0.75, 'stir with ice, strain into cocktail glass with lemon twist'),
('Oh My Gosh', 'peach nectar', 1, 'pineapple juice', 1, 'stir with ice, strain into shot glass'),
('Lime Fizz', 'Sprite', 1.5, 'lime juice', 0.75, 'stir with ice, strain into cocktail glass'),
('Kiss on the Lips', 'cherry juice', 2, 'apricot nectar', 7, 'serve over ice with straw'),
('Hot Gold', 'peach nectar', 3, 'orange juice', 6, 'pour hot orange juice in mug and add peach nectar'),
('Lone Tree', 'soda', 1.5, 'cherry juice', 0.75, 'stir with ice, strain into cocktail glass'),
('Greyhound', 'soda', 1.5, 'grapefruit juice', 5, 'serve over ice, stir well'),
('Indian Summer', 'apple juice', 2, 'hot tea', 6, 'add juice to mug and top off with hot tea'),
('Bull Frog', 'iced tea', 1.5, 'lemonade', 5, 'serve over ice with lime slice'),
('Soda and It', 'soda', 2, 'grape juice', 1, 'shake in cocktail glass, no ice');`,
                runnable: false,
                explanation:
                  'In MySQL, you create and select the drinks database first. Our browser sandbox already has easy_drinks pre-seeded with all 11 recipes!',
              },
              {
                title: 'Query Pre-Seeded easy_drinks Without Quotes on Numbers (Runnable SQL)',
                language: 'sql',
                code: 'SELECT drink_name, amount2 FROM easy_drinks WHERE amount2 = 6;',
                runnable: true,
                explanation:
                  'Because amount2 is numeric (DEC/REAL), we compare amount2 = 6 without single quotes.',
                expectedOutput: 'Hot Gold (6) | Indian Summer (6)',
              },
            ],
            callout: {
              type: 'watch-out',
              title: "Don't Rely on Forgiving Quotes Around Numbers!",
              text: "Queries like WHERE amount1 = '1.5' or amount2 < '1' only appear to work because some RDBMSs silently forgive quotes around numbers and cast them. It is still bad SQL—never quote DEC or INT values!",
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Is the * in SELECT * the exact same character as an asterisk on my keyboard?',
            a: 'Yes (Shift + 8), though SQL developers always call it "star" because "SELECT star from..." sounds much cleaner than "SELECT asterisk from...".',
          },
          {
            q: 'Are there other special wildcard characters besides * in the SELECT column list?',
            a: 'Star (*) is the only special column-selection character you need right now. Later you will see % and _ inside WHERE ... LIKE clauses.',
          },
        ],
        exercise: {
          prompt:
            'In the "Name That Drink" drill (page 60–63), which query fails outright with a syntax/column error?',
          options: [
            "SELECT * FROM easy_drinks WHERE main = 'Sprite';",
            'SELECT * FROM easy_drinks WHERE amount2 = 6;',
            'SELECT * FROM easy_drinks WHERE main = soda;',
            "SELECT * FROM easy_drinks WHERE main > 'soda';",
          ],
          answer: 'SELECT * FROM easy_drinks WHERE main = soda;',
          explanation:
            'Because soda is unquoted, SQL looks for a column named soda rather than the text string \'soda\'—throwing an "Unknown column / no such column" error!',
        },
        toolbox: ['SELECT *', 'FROM', 'WHERE', 'Text Single Quotes vs Numeric Values'],
      },
      {
        id: 'sql-ch2-escaping-quotes',
        title: 'Escaping Single Quotes & String Formatting',
        subtitle: "Rescuing Greg from Steve Funyon's Grover's Mill apostrophe trap",
        readTimeMinutes: 6,
        pdfPages: '65–70',
        storyHook:
          'Greg meets Steve Funyon—a punk guitarist from Grover\'s Mill, NJ—and types INSERT INTO my_contacts VALUES (... \'Grover\'s Mill, NJ\' ...);. Suddenly his SQL console refuses to run! He keeps hitting Enter and typing semicolons, and every new line just mocks him with \'>. What went wrong?',
        sections: [
          {
            heading: 'When Good Single Quotes Go Bad',
            body: [
              'SQL treats single quotes (\') as fences marking where a text string begins and ends. Inside \'Grover\'s Mill, NJ\', the apostrophe in Grover\'s tricks SQL into thinking the string ended right after Grover!',
              'Everything after that becomes broken SQL syntax, and the final closing quote opens a brand-new string—so the RDBMS sits there waiting forever for one more closing single quote.',
            ],
            callout: {
              type: 'brain-tip',
              title: "Stuck at the '> Prompt in MySQL?",
              text: "If your terminal keeps printing '> even after you type ;, type a single quote followed by a semicolon (';) and hit Enter. You will get an error, escape the hanging string, and get your normal prompt back!",
            },
          },
          {
            heading: 'Two Ways to Escape an Apostrophe',
            body: [
              'You tell SQL "this apostrophe is part of the text, not the end of the string" by escaping it. Head First SQL teaches two methods, and both work inside INSERT and WHERE clauses:',
              '1. Backslash escape (\\\' — MySQL style): \'Grover\\\'s Mill, NJ\' (the book authors find this easier to spot visually).',
              '2. Doubled single quote (\'\' — ANSI Standard SQL): \'Grover\'\'s Mill, NJ\' (portable across MySQL, PostgreSQL, SQL Server, Oracle, and SQLite!).',
            ],
            codeBlocks: [
              {
                title: "MySQL Backslash Escaping (\\')",
                language: 'sql',
                code: "SELECT * FROM my_contacts\nWHERE location = 'Grover\\'s Mill, NJ';",
                runnable: false,
                explanation:
                  "MySQL recognizes \\' inside single-quoted text as a literal apostrophe.",
                expectedOutput: "Returns Steve Funyon in Grover's Mill, NJ",
              },
              {
                title: "Portable ANSI SQL & SQLite Escaping ('') (Runnable SQL)",
                language: 'sql',
                code: `DELETE FROM my_contacts WHERE email = 'steve@onionflavoredrings.com';
INSERT INTO my_contacts
(last_name, first_name, email, gender, birthday, profession, location, status, interests, seeking)
VALUES
('Funyon', 'Steve', 'steve@onionflavoredrings.com', 'M', '1970-04-01', 'Punk', 'Grover''s Mill, NJ', 'Single', 'smashing the state', 'compatriots, guitar players');

SELECT last_name, first_name, location
FROM my_contacts
WHERE location = 'Grover''s Mill, NJ';`,
                runnable: true,
                explanation:
                  "Using two single quotes ('') is the ANSI SQL standard—it works in MySQL AND in SQLite (sql.js), PostgreSQL, Oracle, and SQL Server.",
                expectedOutput: "Funyon | Steve | Grover's Mill, NJ",
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: "Always Prefer '' for Cross-Database Portability",
              text: "While MySQL supports \\', standard SQL engines—including SQLite, PostgreSQL, SQL Server, and Snowflake—reject \\' or treat the backslash literally! Using '' works everywhere.",
            },
          },
        ],
        dumbQuestions: [
          {
            q: "Why don't we just wrap SQL text values in double quotes like \"Grover's Mill, NJ\" to avoid apostrophe clashes?",
            a: 'Because when you embed SQL inside a programming language like PHP, Python, or JavaScript, you often wrap the entire SQL command in double quotes—leaving single quotes cleanly dedicated to SQL strings. (Also, ANSI SQL reserves double quotes for column/table identifiers, not strings!)',
          },
          {
            q: 'Do I have to escape apostrophes in SELECT ... WHERE clauses too, or only in INSERT?',
            a: 'Both! Any time a literal text value contains an apostrophe—in INSERT, SELECT WHERE, UPDATE SET, or DELETE WHERE—you must escape it.',
          },
        ],
        exercise: {
          prompt:
            "Which WHERE clause correctly finds contacts living in Grover's Mill, NJ using portable ANSI Standard SQL (compatible with MySQL, PostgreSQL, and SQLite)?",
          options: [
            "WHERE location = 'Grover's Mill, NJ';",
            "WHERE location = 'Grover''s Mill, NJ';",
            "WHERE location = 'Grover\"s Mill, NJ';",
            'WHERE location = Grover\'s Mill, NJ;',
          ],
          answer: "WHERE location = 'Grover''s Mill, NJ';",
          explanation:
            "Doubling the apostrophe ('') escapes the single quote cleanly across ANSI SQL, MySQL, PostgreSQL, and SQLite. Single-quoting 'Grover's...' without escaping breaks the string.",
        },
        toolbox: [
          "Escaping Quotes ('' and \\')",
          "Hanging Prompt ('>)",
          'ANSI SQL String Portability',
        ],
      },
      {
        id: 'sql-ch2-specific-columns',
        title: 'Selecting Specific Columns & Combining Conditions (AND)',
        subtitle: 'Ditching wrapped SELECT * clutter and hunting the best glazed doughnut with AND',
        readTimeMinutes: 7,
        pdfPages: '71–82',
        storyHook:
          'Every time you run SELECT * on a wide table, columns wrap across lines into an unreadable mess—especially when all you wanted was someone\'s email! Worse, suppose you are starving and want the highest-rated plain glazed doughnut out of 10,000 rows in doughnut_ratings. You need column precision AND multi-condition filtering.',
        sections: [
          {
            heading: 'Naming Specific Columns Instead of *',
            body: [
              'Replace * with a comma-separated list of just the columns you need: SELECT drink_name, main, second FROM easy_drinks WHERE main = \'soda\';.',
              'Selecting only the columns you need does more than keep your screen tidy—as tables grow into millions of rows, returning fewer columns dramatically speeds up queries and cuts network overhead for web apps.',
            ],
            codeBlocks: [
              {
                title: 'Project Only Needed Columns from easy_drinks (Runnable SQL)',
                language: 'sql',
                code: "SELECT drink_name, main, second\nFROM easy_drinks\nWHERE main = 'soda';",
                runnable: true,
                explanation:
                  'Instead of dumping all 6 columns including lengthy directions, SQL returns just drink_name, main, and second.',
                expectedOutput:
                  'Blue Moon (blueberry juice) | Lone Tree (cherry juice) | Greyhound (grapefruit juice) | Soda and It (grape juice)',
              },
            ],
          },
          {
            heading: 'Combining Conditions with AND in doughnut_ratings',
            body: [
              'Without AND, finding a 10/10 plain glazed doughnut requires two separate queries—one for type = \'plain glazed\' and one for rating = 10—and manually cross-checking hundreds of results.',
              'With AND, both conditions must be true for a row to qualify: SELECT location FROM doughnut_ratings WHERE type = \'plain glazed\' AND rating = 10;. And Greg can finally pinpoint San Fran Annes in one shot too!',
            ],
            tablePreview: {
              title: 'doughnut_ratings Sample Table',
              columns: ['location', 'time', 'date', 'type', 'rating', 'comments'],
              rows: [
                ['Starbuzz Coffee', '7:43 am', '4/23', 'cinnamon glazed', 6, 'too much spice'],
                ["Duncan's Donuts", '8:56 am', '8/25', 'plain glazed', 5, 'greasy'],
                ["Duncan's Donuts", '7:58 pm', '4/26', 'jelly', 6, 'stale, but tasty'],
                ['Starbuzz Coffee', '10:35 pm', '4/24', 'plain glazed', 7, 'warm, but not hot'],
                ['Krispy King', '9:39 pm', '9/26', 'jelly', 6, 'not enough jelly'],
                ['Starbuzz Coffee', '7:48 am', '4/23', 'rocky road', 10, 'marshmallows!'],
                ['Krispy King', '8:56 am', '11/25', 'plain glazed', 8, 'maple syrup glaze'],
                ['Starbuzz Coffee', '9:12 am', '11/28', 'plain glazed', 10, 'fresh from fryer'],
              ],
              caption: 'Starbuzz Coffee hits rating 10 on plain glazed!',
            },
            codeBlocks: [
              {
                title: 'Find the Best Plain Glazed Doughnut with AND (Runnable SQL)',
                language: 'sql',
                code: `SELECT location, rating, comments
FROM doughnut_ratings
WHERE type = 'plain glazed'
  AND rating = 10;`,
                runnable: true,
                explanation:
                  'AND requires BOTH type = \'plain glazed\' and rating = 10 to be true against the pre-seeded doughnut_ratings table.',
                expectedOutput: 'Krispy King | 10 | almost perfect',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Many Ways to Get a Kiss on the Lips',
              text: 'If you ever wonder whether SELECTing different columns or filtering on different attributes gives the same row, try querying easy_drinks for main = \'cherry juice\', amount2 = 7, or directions = \'serve over ice with straw\'—they all return Kiss on the Lips!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'If I really DO need every column in a table, should I list every column name or use *?',
            a: 'If you genuinely want all columns during exploration, SELECT * is totally fine. Only switch to explicit column names when you want to trim extra columns (and in production apps where table schemas might evolve).',
          },
          {
            q: 'I copied a query out of Microsoft Word and got weird SQL syntax errors even though it looked perfect. Why?',
            a: 'Rich editors and web pages hide invisible "gremlin" characters (like smart curly quotes ‘’ or non-breaking spaces). Always paste SQL through a plain-text editor like Notepad, VS Code, or TextEdit in plain-text mode.',
          },
        ],
        exercise: {
          prompt:
            'Greg wants ONLY the email addresses of single people living in San Fran, CA whose first_name is Anne. Which query nails it?',
          options: [
            "SELECT * FROM my_contacts WHERE first_name = 'Anne' OR location = 'San Fran, CA';",
            "SELECT email FROM my_contacts WHERE first_name = 'Anne' AND location = 'San Fran, CA' AND status = 'Single';",
            "SELECT email FROM my_contacts WHERE first_name = 'Anne';",
            "SELECT first_name, location FROM my_contacts WHERE status = 'Single';",
          ],
          answer:
            "SELECT email FROM my_contacts WHERE first_name = 'Anne' AND location = 'San Fran, CA' AND status = 'Single';",
          explanation:
            'From page 81–82: Selecting only email trims the noise, and chaining AND ensures all three criteria (first_name, location, and status) hold at the same time.',
        },
        toolbox: ['Column Projection', 'AND Operator', 'Plain-Text Gremlin Check'],
      },
      {
        id: 'sql-ch2-comparison-operators',
        title: 'Comparison Operators (=, <>, <, <=, >, >=)',
        subtitle: 'Filtering numeric ranges and alphabetical text boundaries in drink_info',
        readTimeMinutes: 7,
        pdfPages: '83–91',
        storyHook:
          'The Head First Lounge wants to push high-margin, low-calorie drinks to boost profits—anything costing at least $3.50 with fewer than 50 calories. Using = alone would force you to guess every exact price and calorie count by hand. Enter SQL\'s six comparison operators!',
        sections: [
          {
            heading: 'Six Comparison Operators on Numeric Data (drink_info)',
            body: [
              'SQL gives you six comparison operators: = (equal), <> (not equal), < (less than), <= (less than or equal to), > (greater than), and >= (greater than or equal to).',
              'In drink_info, querying WHERE cost >= 3.5 AND calories < 50 finds Oh My Gosh ($3.50, 35 cal), Lone Tree ($3.60, 17 cal), and Soda and It ($3.80, 19 cal)—including $3.50 because of >=, while excluding Greyhound (50 cal) because < 50 is strict!',
            ],
            tablePreview: {
              title: 'drink_info (Cost & Nutrition)',
              columns: ['drink_name', 'cost', 'carbs', 'color', 'ice', 'calories'],
              rows: [
                ['Blackthorn', 3, 8.4, 'yellow', 'Y', 33],
                ['Blue Moon', 2.5, 3.2, 'blue', 'Y', 12],
                ['Oh My Gosh', 3.5, 8.6, 'orange', 'Y', 35],
                ['Lime Fizz', 2.5, 5.4, 'green', 'Y', 24],
                ['Kiss on the Lips', 5.5, 42.5, 'purple', 'Y', 171],
                ['Hot Gold', 3.2, 32.1, 'orange', 'N', 135],
                ['Lone Tree', 3.6, 4.2, 'red', 'Y', 17],
                ['Greyhound', 4, 14, 'yellow', 'Y', 50],
                ['Indian Summer', 2.8, 7.2, 'brown', 'N', 30],
                ['Bull Frog', 2.6, 21.5, 'tan', 'Y', 80],
                ['Soda and It', 3.8, 4.7, 'red', 'N', 19],
              ],
              caption: 'Notice numeric columns cost, carbs, and calories are stored without currency symbols or units.',
            },
            codeBlocks: [
              {
                title: 'Filter Profitable Low-Calorie Drinks in drink_info (Runnable SQL)',
                language: 'sql',
                code: `SELECT drink_name, cost, calories
FROM drink_info
WHERE cost >= 3.5 AND calories < 50;`,
                runnable: true,
                explanation:
                  'cost >= 3.5 includes $3.50 and higher; calories < 50 excludes Greyhound (which has exactly 50 calories).',
                expectedOutput:
                  'Oh My Gosh (3.5, 35) | Lone Tree (3.6, 17) | Soda and It (3.8, 19)',
              },
            ],
          },
          {
            heading: 'Alphabetical Text Comparisons with < and >=',
            body: [
              'Comparison operators are not limited to numbers! When used on VARCHAR or CHAR columns, SQL compares strings alphabetically.',
              'Want every drink whose name begins with the letter "L"? Ask for everything from \'L\' up to (but not including) \'M\': WHERE drink_name >= \'L\' AND drink_name < \'M\';.',
            ],
            codeBlocks: [
              {
                title: 'Alphabetical Text Range Query (Runnable SQL)',
                language: 'sql',
                code: "SELECT drink_name\nFROM drink_info\nWHERE drink_name >= 'L'\n  AND drink_name < 'M';",
                runnable: true,
                explanation:
                  "Every string starting with 'L' falls alphabetically between 'L' (inclusive) and 'M' (exclusive).",
                expectedOutput: 'Lime Fizz | Lone Tree',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Brain Power: Why Not Combine amount1 = 1.5 AND amount1 = 2?',
              text: 'If you tried finding drinks with more than 1 oz of soda using WHERE amount1 = 1.5 AND amount1 = 2, you would get zero rows! A single cell in a row cannot equal 1.5 and 2 simultaneously. Use amount1 > 1 (or OR) instead.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Does the column name ALWAYS have to go on the left side of the comparison operator?',
            a: 'No—SQL evaluates 3.5 <= cost identically to cost >= 3.5, and many engines also accept != as a synonym for standard <>. Putting the column on the left simply reads most naturally.',
          },
        ],
        exercise: {
          prompt:
            'Using the 11-row drink_info table above, what does this query return?\nSELECT cost FROM drink_info WHERE ice = \'Y\' AND color = \'yellow\' AND calories > 33;',
          options: [
            '3 and 4 (Blackthorn and Greyhound)',
            '4 only (Greyhound, because Blackthorn has exactly 33 calories, not > 33)',
            '3 only (Blackthorn)',
            'No results',
          ],
          answer: '4 only (Greyhound, because Blackthorn has exactly 33 calories, not > 33)',
          explanation:
            'From page 89–90: Both Blackthorn and Greyhound are yellow with ice = \'Y\', but Blackthorn has 33 calories and fails the strict > 33 test, leaving only Greyhound ($4.00).',
        },
        toolbox: ['=', '<>', '< / <=', '> / >=', 'Alphabetical Text Comparisons'],
      },
      {
        id: 'sql-ch2-and-or-isnull',
        title: 'AND vs. OR and Finding NULLs with IS NULL',
        subtitle: 'Truth-table traps in doughnut_ratings and why calories = NULL always fails',
        readTimeMinutes: 8,
        pdfPages: '92–99',
        storyHook:
          'A customer walks up to the bar wanting a drink with cherry juice in it—whether cherry juice is the main ingredient OR the second ingredient. If you write WHERE main = \'cherry juice\' AND second = \'cherry juice\', you get zero drinks (what cocktail lists cherry juice twice?!). Meanwhile, someone else is hunting missing nutrition facts and cannot figure out why calories = NULL returns nothing!',
        sections: [
          {
            heading: 'The Difference Between AND and OR',
            body: [
              'Remember this rule forever: Use AND when ALL conditions must be true; use OR when ANY condition can be true.',
              'To find every drink containing cherry juice in easy_drinks, use OR: WHERE main = \'cherry juice\' OR second = \'cherry juice\';—which finds both Kiss on the Lips (main) and Lone Tree (second).',
            ],
            tablePreview: {
              title: 'doughnut_ratings Truth-Table Test Set (Page 96)',
              columns: ['location', 'time', 'date', 'type', 'rating', 'comments'],
              rows: [
                ['Krispy King', '8:50 am', '9/27', 'plain glazed', 10, 'almost perfect'],
                ["Duncan's Donuts", '8:59 am', '8/25', null, 6, 'greasy'],
                ['Starbuzz Coffee', '7:35 pm', '5/24', 'cinnamon cake', 5, 'stale, but tasty'],
                ["Duncan's Donuts", '7:03 pm', '4/26', 'jelly', 7, 'not enough jelly'],
              ],
              caption:
                'Notice how WHERE location = \'Snappy Bagel\' OR rating = 10 still returns \'plain glazed\' because the second half of OR is true!',
            },
            codeBlocks: [
              {
                title: 'Combine Main or Second Ingredient with OR (Runnable SQL)',
                language: 'sql',
                code: "SELECT drink_name, main, second\nFROM easy_drinks\nWHERE main = 'cherry juice'\n   OR second = 'cherry juice';",
                runnable: true,
                explanation:
                  'OR returns a row whenever either the left condition OR the right condition (or both) evaluates to true.',
                expectedOutput: 'Kiss on the Lips | Lone Tree',
              },
            ],
          },
          {
            heading: 'Use IS NULL to Find NULLs (Never = NULL!)',
            body: [
              'Suppose Holiday and Dragon Breath are added to drink_info with missing values (Holiday has NULL cost and color; Dragon Breath has NULL calories).',
              'If you run WHERE calories = NULL, WHERE calories = 0, or WHERE calories = \'NULL\', you get ZERO rows! Why? Because NULL is an undefined value—nothing can equal NULL, it is not zero, and it is a keyword rather than the text string \'NULL\'.',
              'The ONLY way to match NULL directly in a WHERE clause is with the keywords IS NULL (or IS NOT NULL for non-null rows).',
            ],
            tablePreview: {
              title: 'drink_info Rows with Missing (NULL) Values',
              columns: ['drink_name', 'cost', 'carbs', 'color', 'ice', 'calories'],
              rows: [
                ['Holiday', null, 14, null, 'Y', 50],
                ['Dragon Breath', 2.9, 7.2, 'brown', 'N', null],
              ],
              caption: 'NULL stands in for unknown cost, color, and calories.',
            },
            codeBlocks: [
              {
                title: 'Finding NULLs Properly with IS NULL (Runnable SQL)',
                language: 'sql',
                code: `DELETE FROM drink_info WHERE drink_name IN ('Holiday', 'Dragon Breath');
INSERT INTO drink_info VALUES
('Holiday', NULL, 14, NULL, 'Y', 50),
('Dragon Breath', 2.9, 7.2, 'brown', 'N', NULL);

-- WRONG: calories = NULL returns 0 rows!
-- RIGHT:
SELECT drink_name, calories
FROM drink_info
WHERE calories IS NULL;`,
                runnable: true,
                explanation:
                  'IS NULL checks whether the column holds an undefined NULL marker rather than attempting an equality comparison.',
                expectedOutput: 'Dragon Breath | NULL',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Write = NULL in a WHERE Clause!',
              text: 'Because NULL means "unknown," even NULL = NULL evaluates to unknown (not true). Always write column IS NULL or column IS NOT NULL.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Can I combine more than one AND and OR inside the same WHERE clause?',
            a: 'Yes! You can chain as many AND and OR conditions as you like—just use parentheses () whenever you mix AND and OR so SQL evaluates them in the exact grouping you intend.',
          },
          {
            q: 'If I cannot directly match NULL with =, can I still see NULL in query results indirectly?',
            a: 'Yes! Run SELECT calories FROM drink_info WHERE drink_name = \'Dragon Breath\'; and SQL filters by drink_name and outputs NULL in the calories cell.',
          },
        ],
        exercise: {
          prompt:
            'Look at the 4-row doughnut_ratings table above (where Krispy King has plain glazed with rating 10, and Snappy Bagel does not exist in the table). What does this query return?\nSELECT type FROM doughnut_ratings WHERE location = \'Snappy Bagel\' OR rating = 10;',
          options: [
            'No results, because Snappy Bagel is not in the table.',
            'plain glazed, because OR only needs ONE condition to be true and rating = 10 matches Krispy King.',
            'cinnamon cake and jelly.',
            'An error because Snappy Bagel is missing.',
          ],
          answer:
            'plain glazed, because OR only needs ONE condition to be true and rating = 10 matches Krispy King.',
          explanation:
            'From page 96: Even though location = \'Snappy Bagel\' is false for every row, OR passes any row where rating = 10 is true—returning plain glazed.',
        },
        toolbox: ['OR Operator', 'AND vs OR Truth Tables', 'IS NULL', 'IS NOT NULL'],
      },
      {
        id: 'sql-ch2-like-between-in-not',
        title: 'LIKE Wildcards (% and _), BETWEEN, IN / NOT IN, and NOT',
        subtitle: 'Pattern matching with wildcards, range checks, set lists, and negations',
        readTimeMinutes: 9,
        pdfPages: '100–116',
        storyHook:
          'Greg is exhausted typing WHERE location = \'San Fran, CA\' OR location = \'San Jose, CA\' OR location = \'Oakland, CA\'... for every city in California! Meanwhile, Amanda wants a shortcut for her "little black book" of dates so she can filter out the boring and pathetic ones without writing 10 ORs.',
        sections: [
          {
            heading: 'LIKE and Its Two Wildcards: % and _',
            body: [
              'Instead of listing every California city with OR, Greg uses LIKE with a wildcard: WHERE location LIKE \'%CA\';.',
              'LIKE pairs with two wildcard characters:',
              '• % (percent sign): matches ANY number of unknown characters (zero, one, or many). \'%CA\' matches anything ending in CA; \'%im\' matches Jim, Tim, Slim, and Ephraim.',
              '• _ (underscore): matches EXACTLY ONE unknown character. \'_im\' matches Jim, Tim, and Kim, but NOT Slim or Timmy.',
            ],
            codeBlocks: [
              {
                title: 'LIKE Wildcard Searches (% and _) (Runnable SQL)',
                language: 'sql',
                code: `-- Contacts in any California city ending in CA
SELECT first_name, last_name, location
FROM my_contacts
WHERE location LIKE '%CA';

-- Words with 'i' as the 2nd character (Lime Fizz, Kiss on the Lips)
SELECT drink_name
FROM drink_info
WHERE drink_name LIKE '_i%';`,
                runnable: true,
                explanation:
                  "'%CA' matches any prefix ending in CA; '_i%' requires any 1 character, then 'i', then anything after.",
                expectedOutput:
                  '7 California contacts (Jillian Anderson, Anne Toth, Anne Hardy, Anne Parker, Anne Blunt, Anne Jacobs, Regis Sullivan) | Lime Fizz & Kiss on the Lips',
              },
            ],
          },
          {
            heading: 'BETWEEN for Inclusive Ranges (Order Matters!)',
            body: [
              'To find drinks between 30 and 60 calories inclusive, replace WHERE calories >= 30 AND calories <= 60; with the cleaner BETWEEN keyword: WHERE calories BETWEEN 30 AND 60;.',
              'Watch out for two details: (1) BETWEEN is ALWAYS inclusive of both endpoints (equivalent to >= and <=, NOT > and <), and (2) the smaller value MUST come first! WHERE calories BETWEEN 60 AND 30 returns zero rows because nothing is both >= 60 and <= 30. BETWEEN works alphabetically on text too (BETWEEN \'G\' AND \'P\').',
            ],
            codeBlocks: [
              {
                title: 'Range Filtering with BETWEEN (Runnable SQL)',
                language: 'sql',
                code: "SELECT drink_name, calories\nFROM drink_info\nWHERE calories BETWEEN 30 AND 60;",
                runnable: true,
                explanation:
                  'Includes drinks at exactly 30 (Indian Summer) and 50 (Greyhound), up through 60 inclusive.',
                expectedOutput:
                  'Blackthorn (33) | Oh My Gosh (35) | Greyhound (50) | Indian Summer (30) | Holiday (50)',
              },
            ],
          },
          {
            heading: 'IN, NOT IN, and NOT on Amanda\'s black_book',
            body: [
              'Greg\'s friend Amanda tracks her dates in black_book. Instead of chaining rating = \'innovative\' OR rating = \'fabulous\' OR ..., she checks membership in a set with IN: WHERE rating IN (\'innovative\', \'fabulous\', \'delightful\', \'pretty good\');.',
              'Want the exact opposite list? Use NOT IN! You can also combine NOT with BETWEEN, LIKE, and IS NULL—putting NOT right after WHERE (e.g., WHERE NOT carbs BETWEEN 3 AND 5;), with NOT IN being the famous friendly exception where NOT can go before IN.',
            ],
            tablePreview: {
              title: "Amanda's black_book",
              columns: ['date_name', 'rating'],
              rows: [
                ['Alex', 'innovative'],
                ['James', 'boring'],
                ['Ian', 'fabulous'],
                ['Boris', 'ho hum'],
                ['Melvin', 'plebian'],
                ['Eric', 'pathetic'],
                ['Anthony', 'delightful'],
                ['Sammy', 'pretty good'],
                ['Ivan', 'dismal'],
                ['Vic', 'ridiculous'],
              ],
              caption: 'IN selects the 4 good dates; NOT IN returns the 6 bad ones.',
            },
            codeBlocks: [
              {
                title: 'Querying black_book with IN, NOT IN, and NOT (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS black_book;
CREATE TABLE black_book
(
  date_name VARCHAR(20),
  rating VARCHAR(20)
);

INSERT INTO black_book VALUES
('Alex', 'innovative'), ('James', 'boring'), ('Ian', 'fabulous'),
('Boris', 'ho hum'), ('Melvin', 'plebian'), ('Eric', 'pathetic'),
('Anthony', 'delightful'), ('Sammy', 'pretty good'),
('Ivan', 'dismal'), ('Vic', 'ridiculous');

-- Good dates
SELECT date_name FROM black_book
WHERE rating IN ('innovative', 'fabulous', 'delightful', 'pretty good');

-- Bad dates with NOT IN (and excluding A/B names with NOT LIKE)
SELECT date_name FROM black_book
WHERE rating NOT IN ('innovative', 'fabulous', 'delightful', 'pretty good')
  AND NOT date_name LIKE 'I%';`,
                runnable: true,
                explanation:
                  'IN matches any value inside the list; NOT IN returns everything outside the list (while NOT LIKE \'I%\' skips Ian/Ivan).',
                expectedOutput:
                  'Good: Alex, Ian, Anthony, Sammy | Bad (not I%): James, Boris, Melvin, Eric, Vic',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Watch Case Sensitivity and BETWEEN Bounds!',
              text: "In SQLite, LIKE is case-insensitive for ASCII letters by default while = and IN are case-sensitive; in MySQL default collations, both are case-insensitive. And always verify your lower bound comes first in BETWEEN (30 AND 60, never 60 AND 30)!",
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'You said NOT always goes right after WHERE—why does NOT IN put NOT after the column name?',
            a: 'NOT IN is a special SQL exception! Even better, WHERE NOT main IN (\'soda\', \'iced tea\') AND WHERE main NOT IN (\'soda\', \'iced tea\') both work and give identical results.',
          },
          {
            q: 'How do you negate IS NULL—is it NOT col IS NULL or col IS NOT NULL?',
            a: 'Both work in SQL, though col IS NOT NULL reads much more naturally.',
          },
        ],
        exercise: {
          prompt:
            'Rewrite this query cleanly WITHOUT using NOT (from the Chapter 2 simplification exercise, pages 113–115):\nSELECT drink_name FROM drink_info WHERE NOT carbs BETWEEN 3 AND 5;',
          options: [
            'SELECT drink_name FROM drink_info WHERE carbs < 3 AND carbs > 5;',
            'SELECT drink_name FROM drink_info WHERE carbs < 3 OR carbs > 5;',
            'SELECT drink_name FROM drink_info WHERE carbs <= 3 OR carbs >= 5;',
            'SELECT drink_name FROM drink_info WHERE carbs BETWEEN 5 AND 3;',
          ],
          answer: 'SELECT drink_name FROM drink_info WHERE carbs < 3 OR carbs > 5;',
          explanation:
            'Because BETWEEN 3 AND 5 is inclusive (3 <= carbs <= 5), its opposite is strictly outside those bounds: carbs < 3 OR carbs > 5 (using OR, since no number can be both < 3 and > 5!).',
        },
        toolbox: ['LIKE', '% Wildcard', '_ Wildcard', 'BETWEEN ... AND ...', 'IN / NOT IN', 'NOT'],
      },
    ],
  },
  {
    id: 'sql-ch3',
    track: 'sql',
    numberLabel: 'Chapter 3',
    title: 'DELETE and UPDATE: A Change Will Do You Good',
    tagline: "Next time will you please try to take it easy with that DELETE statement?",
    summary:
      'Track Dataville\'s roaming clowns in clown_info, discover why table insertion order can never be trusted, safely remove records with DELETE FROM ... WHERE, see why the INSERT-DELETE two-step breaks down, and update columns and prices in place with UPDATE ... SET.',
    topics: [
      {
        id: 'sql-ch3-clown-tracking',
        title: 'Clown Tracking (clown_info) & Why Row Order Isn\'t History',
        subtitle: 'Tracking Dataville clowns and learning why the "last row" is never guaranteed to be newest',
        readTimeMinutes: 7,
        pdfPages: '119–128',
        storyHook:
          'Dataville is crawling with clowns—Pickles, Snuggles, Mr. Hobo, Clarabelle, Zippo, Bonzo, Sniffles—and volunteers track every sighting in clown_info. Whenever a clown moves or changes clothes, volunteers simply INSERT a new row. Soon Zippo has six rows, including identical duplicates! Can you just grab the last row to find where Zippo is right now?',
        sections: [
          {
            heading: 'Tracking Clowns in clown_info',
            body: [
              'Here is the original 10-row clown_info table keeping track of each clown\'s name, last_seen location, appearance, and activities. Notice Bonzo\'s last_seen is blank (NULL) and Sniffles was spotted at Tracy\'s (requiring escaped quotes!).',
              'As volunteers enter new sightings ("Zippo spotted singing", "Snuggles now wearing baggy blue pants", "Mr. Hobo last seen at party for Eric Gray"), inserting brand-new rows leaves old stale sightings—and exact duplicate rows—piling up in the table.',
            ],
            tablePreview: {
              title: 'clown_info (Initial Sightings)',
              columns: ['name', 'last_seen', 'appearance', 'activities'],
              rows: [
                ['Elsie', 'Cherry Hill Senior Center', 'F, red hair, green dress, huge feet', 'balloons, little car'],
                ['Pickles', "Jack Green's party", 'M, orange hair, blue suit, huge feet', 'mime'],
                ['Snuggles', 'Ball-Mart', 'F, yellow shirt, baggy red pants', 'horn, umbrella'],
                ['Mr. Hobo', 'BG Circus', 'M, cigar, black hair, tiny hat', 'violin'],
                ['Clarabelle', 'Belmont Senior Center', 'F, pink hair, huge flower, blue dress', 'yelling, dancing'],
                ['Scooter', 'Oakland Hospital', 'M, blue hair, red suit, huge nose', 'balloons'],
                ['Zippo', 'Millstone Mall', 'F, orange suit, baggy pants', 'dancing'],
                ['Babe', "Earl's Autos", 'F, all pink and sparkly', 'balancing, little car'],
                ['Bonzo', null, 'M, in drag, polka dotted dress', 'singing, dancing'],
                ['Sniffles', "Tracy's", 'M, green and purple suit, pointy nose', null],
              ],
              caption: 'Starting state of clown_info before volunteers insert extra sighting rows.',
            },
            codeBlocks: [
              {
                title: 'Spot Duplicate Zippo Sightings in clown_info (Runnable SQL)',
                language: 'sql',
                code: `DELETE FROM clown_info WHERE id > 10;
INSERT INTO clown_info (name, last_seen, appearance, activities) VALUES
('Zippo', 'Millstone Mall', 'F, orange suit, baggy pants', 'dancing, singing'),
('Zippo', 'Millstone Mall', 'F, orange suit, baggy pants', 'dancing, singing');

SELECT id, name, last_seen, activities
FROM clown_info
WHERE name = 'Zippo';`,
                runnable: true,
                explanation:
                  'Inserting extra sightings with explicit column names keeps the pre-seeded boss_id hierarchy intact while demonstrating how duplicate Zippo rows pile up.',
                expectedOutput: '3 Zippo rows (1 dancing, 2 identical dancing, singing)',
              },
            ],
          },
          {
            heading: 'Why You Can NEVER Assume the Last Row Is Newest',
            body: [
              'Even if everyone promises to only INSERT new rows, you still cannot count on the last row in the table being the latest sighting:',
              '• Volunteers split stacks of paper reports and enter them out of chronological order.',
              '• Two volunteers type sightings at the same time.',
              '• Internally, your RDBMS and column indexes can reorganize where rows sit on disk!',
              'Plus, duplicate rows waste storage and slow down every SELECT as tables grow. Our goal right now: keep ONE clean, current row per clown.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Tables Have No Guaranteed Chronological Order',
              text: 'Never rely on "the bottom row" of a table being the most recently inserted record. If you genuinely need sighting history, add a date/time column (or sort explicitly with ORDER BY later!).',
            },
          },
        ],
        dumbQuestions: [
          {
            q: "Wait—aren't there times we DO want to keep historical sightings instead of throwing old rows away?",
            a: 'Absolutely! Keeping a full movement history is super useful—as long as each row includes a date/timestamp column telling you WHEN it happened. Without a timestamp, stale rows just create confusion.',
          },
          {
            q: 'What if the developer before me left me a badly designed table full of duplicate rows?',
            a: 'Welcome to real-world SQL! Cleaning up messy legacy tables is half the job—first with DELETE and UPDATE in this chapter, and later with normalized keys and joins.',
          },
        ],
        exercise: {
          prompt:
            'A field report arrives: "Sniffles seen climbing into tiny car" (and looking at clown_info, Sniffles was last seen at Tracy\'s wearing a green and purple suit with a pointy nose). Which INSERT statement properly logs the full report in ANSI SQL / SQLite?',
          options: [
            "INSERT INTO clown_info VALUES ('Sniffles', 'Tracy's', 'M, green and purple suit, pointy nose', 'climbing into tiny car');",
            "INSERT INTO clown_info VALUES ('Sniffles', 'Tracy''s', 'M, green and purple suit, pointy nose', 'climbing into tiny car');",
            "INSERT INTO clown_info (name, activities) VALUES ('Sniffles', 'climbing into tiny car');",
            "INSERT INTO clown_info VALUES ('Sniffles', 'Tracy''s', 'climbing into tiny car');",
          ],
          answer:
            "INSERT INTO clown_info VALUES ('Sniffles', 'Tracy''s', 'M, green and purple suit, pointy nose', 'climbing into tiny car');",
          explanation:
            "From page 122–124: You must carry over Sniffles's unchanged location and appearance AND escape the apostrophe in Tracy's ('' in ANSI SQL / SQLite, or \\' in MySQL).",
        },
        toolbox: [
          'clown_info Tracking',
          'Duplicate Row Hazards',
          'Unordered Table Principle',
        ],
      },
      {
        id: 'sql-ch3-delete-rules',
        title: 'DELETE FROM ... WHERE Rules & Avoiding Accidental Wipes',
        subtitle: 'Why DELETE kills whole rows, BE the DELETE traps, and always running SELECT first',
        readTimeMinutes: 8,
        pdfPages: '129–134, 140–143',
        storyHook:
          'Time to sweep out old Zippo and Mr. Hobo sightings using DELETE! Careful though—one sloppy WHERE clause (like OR instead of AND, or forgetting WHERE completely) will wipe Scooter, Bonzo, or your entire database off the map.',
        sections: [
          {
            heading: 'The Golden Rules of DELETE',
            body: [
              'DELETE removes whole rows that match a WHERE clause: DELETE FROM clown_info WHERE activities = \'dancing\';.',
              'Remember these four rules before touching DELETE:',
              '1. You CANNOT delete a single column value with DELETE—it ALWAYS removes the entire row.',
              '2. Your WHERE clause works identically to SELECT WHERE (supporting =, <>, AND, OR, LIKE, IN, BETWEEN, and IS NULL).',
              '3. Deleting without a WHERE clause—DELETE FROM your_table;—empties EVERY row from the table!',
              '4. Golden safety habit: ALWAYS test your WHERE clause with SELECT * first so you see every row on the chopping block before pulling the trigger.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Run SELECT Before Every DELETE!',
              text: 'Because SELECT and DELETE share the exact same WHERE syntax, running SELECT * FROM clown_info WHERE ... first shows you the exact rows that DELETE will erase—catching wild bugs before they destroy data.',
            },
          },
          {
            heading: 'BE the DELETE: Classic WHERE Traps',
            body: [
              'Suppose Mr. Hobo now has rows at BG Circus, Dickson Park, Oakland Hospital, Party for Eric Gray, and finally Tracy\'s—and we want to delete ONLY his old rows without harming anyone else. Watch how easy it is to misfire:',
              '• WHERE last_seen = \'Oakland Hospital\': Also wipes out Scooter!',
              '• WHERE activities = \'violin\': Wipes ALL Mr. Hobo rows—including the newest one!',
              '• WHERE last_seen = \'Oakland Hospital\' AND last_seen = \'Dickson Park\': Deletes NOTHING, because one row cannot have two different last_seen strings at once!',
              '• WHERE last_seen = \'Oakland Hospital\' OR last_seen = \'Dickson Park\': Deletes Scooter and Bonzo too!',
              '• Clean fix: DELETE FROM clown_info WHERE name = \'Mr. Hobo\' AND last_seen <> \'Tracy\'\'s\'; (keep only the latest sighting!).',
            ],
            codeBlocks: [
              {
                title: 'Safe SELECT-Then-DELETE Workflow (Runnable SQL)',
                language: 'sql',
                code: `-- Ensure there is a stale duplicate sighting to clean up
INSERT INTO clown_info (name, last_seen, appearance, activities)
VALUES ('Zippo', 'Millstone Mall', 'F, orange suit, baggy pants', 'dancing, stale');

-- Step 1: Preview which rows match!
SELECT id, name, last_seen, activities FROM clown_info
WHERE name = 'Zippo' AND activities = 'dancing, stale';

-- Step 2: Now run the exact same WHERE with DELETE
DELETE FROM clown_info
WHERE name = 'Zippo' AND activities = 'dancing, stale';

SELECT id, name, last_seen, activities FROM clown_info WHERE name = 'Zippo';`,
                runnable: true,
                explanation:
                  'Testing with SELECT confirms only the stale row is targeted before DELETE runs—leaving Zippo\'s seeded row (id = 7) safe for Chapter 10 self-joins!',
                expectedOutput: 'Original Zippo row preserved cleanly after deleting the stale row',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'Is there any difference in how WHERE works in SELECT vs. DELETE?',
            a: 'None at all! The WHERE logic is 100% identical—the only difference is that SELECT reads a copy of matching rows without changing the table, while DELETE permanently removes every matching row.',
          },
          {
            q: 'If I want to erase just one cell (like Bonzo\'s location) without deleting the whole row, can DELETE do it?',
            a: 'No! DELETE always wipes full rows. To blank out a single column in a row, you use UPDATE ... SET col = NULL (coming right up!).',
          },
        ],
        exercise: {
          prompt:
            'In "BE the DELETE" (pages 141–142), what happens when you run:\nDELETE FROM clown_info WHERE last_seen = \'Oakland Hospital\' AND last_seen = \'Dickson Park\';',
          options: [
            'It deletes every row from either Oakland Hospital or Dickson Park.',
            'It deletes nothing at all, because a single row cannot equal both Oakland Hospital AND Dickson Park at the same time.',
            'It deletes only Mr. Hobo and Scooter.',
            'It throws a syntax error.',
          ],
          answer:
            'It deletes nothing at all, because a single row cannot equal both Oakland Hospital AND Dickson Park at the same time.',
          explanation:
            'From page 142: AND requires both conditions to hold on the same row simultaneously. Since last_seen only stores one location per row, zero rows match.',
        },
        toolbox: [
          'DELETE FROM ... WHERE',
          'Full-Row Deletion Rule',
          'SELECT-Before-DELETE Safety Check',
          'No-WHERE Wipe Hazard',
        ],
      },
      {
        id: 'sql-ch3-insert-delete-vs-update',
        title: 'The INSERT–DELETE Two-Step vs. UPDATE ... SET',
        subtitle: 'Avoiding the drink_info pricing bug and changing data in place with UPDATE',
        readTimeMinutes: 8,
        pdfPages: '135–139, 144–148',
        storyHook:
          'When Clarabelle started dancing instead of yelling, you could INSERT her new row and DELETE her old one. When the lounge wanted to bump $2.50 drinks to $3.50 and $3.50 drinks to $4.50, doing INSERT–DELETE in the wrong order accidentally bumped $2.50 Blue Moon all the way to $4.50! There has to be a one-step way to change existing rows.',
        sections: [
          {
            heading: 'Why INSERT–DELETE Gets Painful Fast',
            body: [
              'Even upgraded to a three-step safety plan (SELECT old row -> INSERT new row -> DELETE old row), modifying data by inserting and deleting is clunky and error-prone.',
              'Look at the classic drink_info puzzle (page 137–139): "Raise $2.50 drinks to $3.50, and $3.50 drinks to $4.50." If you change $2.50 Blue Moon and Lime Fizz to $3.50 FIRST, they suddenly match WHERE cost = 3.5—so the second step hikes them again to $4.50! You have to change $3.50 -> $4.50 BEFORE $2.50 -> $3.50.',
            ],
          },
          {
            heading: 'UPDATE Is the New INSERT–DELETE',
            body: [
              'Instead of deleting rows and re-inserting everything that didn\'t change, UPDATE edits columns right inside existing rows!',
              'Here is the anatomy: UPDATE table_name SET column_name = new_value WHERE condition;. Notice the two equal signs do completely different jobs: in SET type = \'glazed\', = means assignment ("change it to this"); in WHERE type = \'plain glazed\', = means comparison ("does it currently match?").',
            ],
            codeBlocks: [
              {
                title: 'Update doughnut_ratings and drink_info in Place (Runnable SQL)',
                language: 'sql',
                code: `-- Rename 'plain glazed' to 'glazed'
UPDATE doughnut_ratings
SET type = 'glazed'
WHERE type = 'plain glazed';

-- Change yellow drinks to gold in drink_info
UPDATE drink_info
SET color = 'gold'
WHERE color = 'yellow';

SELECT drink_name, color FROM drink_info WHERE color = 'gold';`,
                runnable: true,
                explanation:
                  'UPDATE touches only the matching rows and only the columns listed in SET—leaving every other column intact.',
                expectedOutput: 'Blackthorn (gold) | Greyhound (gold)',
              },
            ],
            callout: {
              type: 'watch-out',
              title: 'Omit WHERE in UPDATE and EVERY Row Changes!',
              text: 'If you run UPDATE doughnut_ratings SET type = \'glazed\'; without a WHERE clause, every cinnamon glazed, jelly, and rocky road doughnut in the entire table gets overwritten as glazed! Always test your WHERE with SELECT first.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Can an UPDATE statement have more than one SET clause?',
            a: 'No—you only write SET once, and list multiple column = value changes separated by commas inside that single SET clause.',
          },
          {
            q: 'Why not just write WHERE location = \'Krispy King\' instead of WHERE type = \'plain glazed\' when updating Krispy King\'s glazed doughnut?',
            a: 'On a tiny 4-row sample table both happen to hit the same row, but on a 10,000-row table WHERE location = \'Krispy King\' would wrongly overwrite every jelly and cruller doughnut from Krispy King too!',
          },
        ],
        exercise: {
          prompt:
            'In drink_info, Oh My Gosh currently costs $3.50 while Blue Moon and Lime Fizz cost $2.50. You need to raise $2.50 drinks to $3.50 and $3.50 drinks to $4.50. Why MUST you update the $3.50 drink to $4.50 BEFORE updating the $2.50 drinks to $3.50?',
          options: [
            'Because SQL refuses to increase prices unless the highest price runs first.',
            'Because if you change $2.50 -> $3.50 first, Blue Moon and Lime Fizz now have cost = 3.5 and get caught by the second step—jumping to $4.50!',
            'Because UPDATE can only modify one row per query.',
            'Because DEC(4,2) rounds 2.50 down otherwise.',
          ],
          answer:
            'Because if you change $2.50 -> $3.50 first, Blue Moon and Lime Fizz now have cost = 3.5 and get caught by the second step—jumping to $4.50!',
          explanation:
            'From page 139: Changing the larger value ($3.50 -> $4.50) first moves Oh My Gosh out of the $3.50 bucket before Blue Moon and Lime Fizz move into it.',
        },
        toolbox: [
          'INSERT–DELETE Two-Step',
          'UPDATE ... SET ... WHERE',
          'Assignment vs Comparison (=)',
          'Order-of-Updates Trap',
        ],
      },
      {
        id: 'sql-ch3-updating-math',
        title: 'Multi-Column Updates & Arithmetic in SET (cost = cost + 1)',
        subtitle: 'Preserving partial appearance strings, multi-column SETs, and bulk price math',
        readTimeMinutes: 7,
        pdfPages: '149–158',
        storyHook:
          'Five new clown sightings just arrived, and the lounge wants to hike the price of Blue Moon, Oh My Gosh, and Lime Fizz by $1.00 each. Do you have to write three separate UPDATE statements with hardcoded prices? Not when SQL can do math directly inside SET!',
        sections: [
          {
            heading: 'Updating Multiple Columns & Keeping Existing Details',
            body: [
              'When Snuggles swaps into baggy blue pants, watch out: if you write SET appearance = \'baggy blue pants\', you accidentally wipe out \'F, yellow shirt\'! Include the preserved text too: SET appearance = \'F, yellow shirt, baggy blue pants\'.',
              'Need to change two columns on one row? Separate pairs with commas in a single SET clause: SET last_seen = \'Tracy\'\'s\', activities = \'climbing into tiny car\'.',
            ],
            codeBlocks: [
              {
                title: 'Clean Clown Sighting Updates (Runnable SQL)',
                language: 'sql',
                code: `-- Keep existing details when updating Snuggles's outfit
UPDATE clown_info
SET appearance = 'F, yellow shirt, baggy blue pants'
WHERE name = 'Snuggles';

-- Update Mr. Hobo's latest sighting safely
UPDATE clown_info
SET last_seen = 'Eric Gray''s Party'
WHERE name = 'Mr. Hobo'
  AND last_seen = 'BG Circus';

SELECT name, last_seen, appearance FROM clown_info WHERE name IN ('Snuggles', 'Mr. Hobo');`,
                runnable: true,
                explanation:
                  'Notice how we preserve Snuggles\'s gender and shirt color inside SET, and escape the apostrophe in Eric Gray\'s Party.',
                expectedOutput:
                  "Snuggles (Ball-Mart, F, yellow shirt, baggy blue pants) | Mr. Hobo (Eric Gray's Party)",
              },
            ],
          },
          {
            heading: 'Arithmetic Inside SET: cost = cost + 1',
            body: [
              'Because cost is a numeric column, you can add, subtract, multiply, or divide using its existing value right inside SET!',
              'To raise Blue Moon, Oh My Gosh, and Lime Fizz by $1.00 each—even when Blue Moon starts at $2.50 and Oh My Gosh starts at $3.50—one single UPDATE handles all three without overwriting anything twice.',
            ],
            tablePreview: {
              title: 'drink_info After Price & Color Updates (Page 139)',
              columns: ['drink_name', 'cost', 'carbs', 'color', 'ice', 'calories'],
              rows: [
                ['Blackthorn', 3, 8.4, 'gold', 'Y', 33],
                ['Blue Moon', 3.5, 3.2, 'blue', 'Y', 12],
                ['Oh My Gosh', 4.5, 8.6, 'orange', 'Y', 35],
                ['Lime Fizz', 3.5, 5.4, 'green', 'Y', 24],
                ['Kiss on the Lips', 5.5, 42.5, 'purple', 'Y', 170],
                ['Hot Gold', 3.2, 32.1, 'orange', 'N', 135],
                ['Lone Tree', 3.6, 4.2, 'red', 'Y', 17],
                ['Greyhound', 4, 14, 'gold', 'Y', 50],
                ['Indian Summer', 2.8, 7.2, 'brown', 'N', 30],
                ['Bull Frog', 2.6, 21.5, 'tan', 'Y', 80],
                ['Soda and It', 3.8, 4.7, 'red', 'N', 19],
              ],
              caption: 'Blue Moon ($3.50), Oh My Gosh ($4.50), and Lime Fizz ($3.50) each increased by $1.00.',
            },
            codeBlocks: [
              {
                title: 'Bulk Arithmetic Price Hike with SET cost = cost + 1 (Runnable SQL)',
                language: 'sql',
                code: `UPDATE drink_info
SET cost = cost + 1
WHERE drink_name = 'Blue Moon'
   OR drink_name = 'Oh My Gosh'
   OR drink_name = 'Lime Fizz';

SELECT drink_name, cost
FROM drink_info
WHERE drink_name IN ('Blue Moon', 'Oh My Gosh', 'Lime Fizz');`,
                runnable: true,
                explanation:
                  'SQL reads each matching row\'s current cost, adds 1, and writes the new total back—zero risk of double-bumping!',
                expectedOutput: 'Blue Moon (3.5) | Oh My Gosh (4.5) | Lime Fizz (3.5)',
              },
            ],
            callout: {
              type: 'brain-tip',
              title: 'Multiply for Sales Tax, Divide for Discounts!',
              text: 'You can use +, -, *, and / in SET—like SET cost = cost * 1.08 to bake an 8% tax into every item—plus string functions like UPPER() and LOWER() you will meet soon.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Besides addition (+), what other math operations work inside UPDATE ... SET?',
            a: 'Subtraction (-), multiplication (*), and division (/) all work with any numeric value—for example, multiplying every price by a tax rate like cost * 1.07.',
          },
          {
            q: 'Are there functions like cost + 1 for text columns too?',
            a: 'Plenty! For instance, UPPER(column) converts text values to uppercase and LOWER(column) converts them to lowercase.',
          },
        ],
        exercise: {
          prompt:
            'Snuggles currently has appearance = \'F, yellow shirt, baggy red pants\'. You get a report: "Snuggles now wearing baggy blue pants." What happens if you run:\nUPDATE clown_info SET appearance = \'baggy blue pants\' WHERE name = \'Snuggles\';',
          options: [
            'SQL appends baggy blue pants to the end of the existing text automatically.',
            'SQL replaces the entire appearance cell with \'baggy blue pants\', accidentally erasing \'F, yellow shirt,\'!',
            'SQL throws an error because appearance is missing \'F\'.',
            'SQL only updates the word red to blue.',
          ],
          answer:
            "SQL replaces the entire appearance cell with 'baggy blue pants', accidentally erasing 'F, yellow shirt,'!",
          explanation:
            "From page 152: SET overwrites the entire column value, so you must include 'F, yellow shirt, baggy blue pants'—a huge clue that packing 3 attributes into 1 column is bad table design (Chapter 4!).",
        },
        toolbox: [
          'Multi-Column SET',
          'Self-Referencing Math (cost = cost + 1)',
          'Tax/Discount Arithmetic (*, -, /)',
          'UPPER() / LOWER() Teaser',
        ],
      },
    ],
  },
  {
    id: 'sql-ch4',
    track: 'sql',
    numberLabel: 'Chapter 4',
    title: 'Smart Table Design: Why Be Normal?',
    tagline: "...and then Mummy called me her good little helper. Okay, that's just not normal.",
    summary:
      'Discover what "relational" really means, design atomic columns using fish_info and fish_records, follow First Normal Form (1NF) and the four Primary Key rules, auto-number records with AUTO_INCREMENT, inspect schemas via SHOW CREATE TABLE, and upgrade populated tables with ALTER TABLE.',
    topics: [
      {
        id: 'sql-ch4-atomic-data',
        title: 'Atomic Data Rules & fish_info vs. fish_records',
        subtitle: 'Why how you query your data shapes how finely you split your columns',
        readTimeMinutes: 9,
        pdfPages: '159–174',
        storyHook:
          'Meet Mark, an ichthyologist studying record-setting fish, and Jack, a writer for Reel and Creel magazine. Mark stores location as "Bordentown, NJ" in one column (fish_info). Jack splits body of water and state into separate columns (fish_records). Who designed the better table? Trick question—it depends on how they use it!',
        sections: [
          {
            heading: 'Two Fishy Tables: Purpose Drives Table Design',
            body: [
              'Mark only queries fish by species or common name to inspect weights and habitats—he rarely filters by state, so searching New Jersey forces him into WHERE location LIKE \'%NJ\'. Jack, writing magazine stories grouped by state and angler, needs state in its own column so he can write WHERE state = \'NJ\';.',
              'That is the secret behind "Relational" in RDBMS: your columns must relate cleanly to describe ONE thing in a way that makes your real-world queries short, fast, and unambiguous. Compare a pizza delivery driver (who wants the whole street address in one atomic address column) vs. a realtor (who needs street_number and street_name separated so they can search all houses for sale on SQL Street!).',
            ],
            tablePreview: {
              title: "Mark's fish_info vs. Jack's fish_records (Pages 160–161)",
              columns: ['common', 'species (Mark)', 'location', 'state (Jack)', 'weight', 'angler (Jack)'],
              rows: [
                ['bass, largemouth', 'M. salmoides', 'Montgomery Lake, GA', 'GA', '22 lb 4 oz', 'George Perry'],
                ['walleye', 'S. vitreus', 'Old Hickory Lake, TN', 'TN', '25 lb 0 oz', 'Mabry Harper'],
                ['trout, cutthroat', 'O. Clarki', 'Pyramid Lake, NV', 'NV', '41 lb 0 oz', 'John Skimmerhorn'],
                ['perch, yellow', 'P. Flavescens', 'Bordentown, NJ', 'NJ', '4 lb 3 oz', 'C.C. Abbot'],
                ['bluegill', 'L. Macrochirus', 'Ketona Lake, AL', 'AL', '4 lb 12 oz', 'T.S. Hudson'],
                ['gar, longnose', 'L. Osseus', 'Trinity River, TX', 'TX', '50 lb 5 oz', 'Townsend Miller'],
                ['crappie, white', 'P. annularis', 'Enid Dam, MS', 'MS', '5 lb 3 oz', 'Fred Bright'],
                ['pickerel, grass', 'E. americanus', 'Dewart Lake, IN', 'IN', '1 lb 0 oz', 'Mike Berg'],
                ['goldfish', 'C. auratus', 'Lake Hodges, CA', 'CA', '6 lb 10 oz', 'Florentino Abena'],
                ['salmon, chinook', 'O. Tshawytscha', 'Kenai River, AK', 'AK', '97 lb 4 oz', 'Les Anderson'],
              ],
              caption:
                'Mark stores 4 columns (common, species, location, weight); Jack breaks out first_name, last_name, location, state, and date (7 columns).',
            },
            codeBlocks: [
              {
                title: 'Comparing New Jersey Queries on fish_info vs. fish_records (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS fish_info;
CREATE TABLE fish_info (common VARCHAR(50), species VARCHAR(50), location VARCHAR(50), weight VARCHAR(20));
INSERT INTO fish_info VALUES
('bass, largemouth', 'M. salmoides', 'Montgomery Lake, GA', '22 lb 4 oz'),
('perch, yellow', 'P. Flavescens', 'Bordentown, NJ', '4 lb 3 oz');

DROP TABLE IF EXISTS fish_records;
CREATE TABLE fish_records (first_name VARCHAR(20), last_name VARCHAR(20), common VARCHAR(50), location VARCHAR(50), state CHAR(2), weight VARCHAR(20), date VARCHAR(15));
INSERT INTO fish_records VALUES
('George', 'Perry', 'bass, largemouth', 'Montgomery Lake', 'GA', '22 lb 4 oz', '6/2/1932'),
('C.C.', 'Abbot', 'perch, yellow', 'Bordentown', 'NJ', '4 lb 3 oz', '5/1/1865');

-- Mark needs LIKE:
SELECT common, location FROM fish_info WHERE location LIKE '%NJ';
-- Jack gets exact equality:
SELECT first_name, last_name, common FROM fish_records WHERE state = 'NJ';`,
                runnable: true,
                explanation:
                  'Separating state lets Jack write a clean, exact state = \'NJ\' query instead of relying on wildcard pattern matching.',
                expectedOutput:
                  'Mark: perch, yellow (Bordentown, NJ) | Jack: C.C. Abbot (perch, yellow)',
              },
            ],
          },
          {
            heading: 'The Two Official Rules of Atomic Data',
            body: [
              'Atomic data means data broken down into the smallest pieces you actually need—no smaller, no larger. Ask three questions: (1) What is the ONE thing my table describes? (2) How will I query it? (3) Are my columns atomic enough for short, clean queries?',
              'Official Rule 1: A column with atomic data CANNOT hold several values of the same type in one cell (e.g., my_contacts.interests = \'Kayaking, Reptiles\' or clown_info.activities = \'balloons, little car\' violates Rule 1!).',
              'Official Rule 2: A table with atomic data CANNOT have multiple columns holding the same type of data (e.g., easy_drinks having main/amount1 and second/amount2—both are ingredients!—violates Rule 2!). Meanwhile, doughnut_ratings and fish_info follow both rules.',
            ],
            callout: {
              type: 'brain-tip',
              title: "Don't Over-Split Into Sub-Atomic Dust",
              text: 'Do NOT split dates into month, day, and year columns or split addresses into house numbers unless your queries actually filter by house number or month alone. Extra unused columns waste space and complicate queries.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: "Wait—why shouldn't I store BOTH a full_address column AND separate street/city/state columns just in case?",
            a: 'Duplicating the same data bloats disk space and creates an update nightmare: every time someone moves, you have to remember to update multiple columns (or risk out-of-sync data)!',
          },
          {
            q: 'Is there anything wrong with using LIKE if I leave state inside location?',
            a: 'LIKE works for casual lookups, but on complex strings it risks false matches (imagine a street named "NJ Ave" in Texas!) and usually cannot use fast equality indexes.',
          },
        ],
        exercise: {
          prompt:
            'Look back at the tables from Chapters 1–4 (pages 173–174): my_contacts (interests/seeking), easy_drinks (main/second), doughnut_ratings, clown_info (activities), and fish_info. Which table violates Atomic Data Rule 2 (multiple columns of the same type)?',
          options: [
            'doughnut_ratings, because it has both time and date.',
            'easy_drinks, because main and second (along with amount1 and amount2) represent two columns storing the same kind of data—ingredients.',
            'fish_info, because location holds both city and state.',
            'my_contacts, because it has both first_name and last_name.',
          ],
          answer:
            'easy_drinks, because main and second (along with amount1 and amount2) represent two columns storing the same kind of data—ingredients.',
          explanation:
            'From page 174: my_contacts and clown_info violate Rule 1 (multiple values jammed into one cell), whereas easy_drinks violates Rule 2 (repeating ingredient columns—what happens when a drink has 3 ingredients?!).',
        },
        toolbox: [
          'Atomic Data',
          'Atomic Rule 1 (Single Value per Cell)',
          'Atomic Rule 2 (No Repeating Columns)',
          '3-Step Table Design Checklist',
        ],
      },
      {
        id: 'sql-ch4-first-normal-form',
        title: 'First Normal Form (1NF) & Why Be Normal?',
        subtitle: 'Benefits of normal tables, atomic clowns, and the two pillars of 1NF',
        readTimeMinutes: 7,
        pdfPages: '174–177, 180–181, 195',
        storyHook:
          'Imagine your data consultancy explodes overnight and you hire five new SQL developers. If your tables follow universal normalization standards, they understand your schema in minutes—and your database shrinks and speeds up at the same time!',
        sections: [
          {
            heading: 'Why Be Normal? (And How Close Are We?)',
            body: [
              'Making your tables normal delivers two instant wins: (1) normal tables eliminate duplicate data, slashing database disk size, and (2) scanning less redundant data makes your queries measurably faster.',
              'Good news: once your columns hold atomic data (following Atomic Rules 1 and 2), you are already halfway to First Normal Form (1NF)!',
            ],
            callout: {
              type: 'anatomy',
              title: 'The Two Rules of First Normal Form (1NF)',
              text: '1. Every row of data must contain atomic values (no multi-value lists in a single cell, no repeating columns).\n2. Every row of data must have a unique identifier, known as a Primary Key.',
            },
          },
          {
            heading: 'Fixing Duplicate Rows with a Unique ID',
            body: [
              'Suppose two completely different customers happen to both be named John Brown and live in the same state—their rows look identical! Adding a unique ID column gives each John Brown his own unmistakable identity, turning the table into valid 1NF.',
              'Meanwhile, how would we normalize clown_info? Split appearance into focused atomic columns (gender, hair_color, outfit), split multiple activities into separate rows or dedicated columns/tables, and break location into name, street, city, and state if needed.',
            ],
            tablePreview: {
              title: 'Distinguishing Two Identical Names with an id Primary Key (Page 180)',
              columns: ['id', 'first_name', 'last_name'],
              rows: [
                [1, 'John', 'Brown'],
                [2, 'Petrillo', 'Franken'],
                [3, 'Maria', 'Esme'],
                [4, 'John', 'Brown'],
              ],
              caption: 'Rows 1 and 4 share the exact same name—only the id Primary Key tells them apart!',
            },
            codeBlocks: [
              {
                title: 'Two John Browns in 1NF with a Primary Key (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS customers_1nf;
CREATE TABLE customers_1nf
(
  id INT NOT NULL,
  first_name VARCHAR(20) NOT NULL,
  last_name VARCHAR(30) NOT NULL,
  PRIMARY KEY (id)
);

INSERT INTO customers_1nf VALUES
(1, 'John', 'Brown'),
(2, 'John', 'Brown');

SELECT * FROM customers_1nf WHERE id = 2;`,
                runnable: true,
                explanation:
                  'Without id, you could never delete or update just the second John Brown without hitting both!',
                expectedOutput: 'id: 2 | first_name: John | last_name: Brown',
              },
            ],
          },
        ],
        dumbQuestions: [
          {
            q: 'You called it "First" Normal Form. Does that mean there is a Second and Third Normal Form too?',
            a: 'Yes! Second Normal Form (2NF) and Third Normal Form (3NF) layer stricter rules onto 1NF—and you will master both in Chapter 7.',
          },
          {
            q: 'Were ANY of our tables in Chapters 1–3 already in 1NF?',
            a: 'No! Even though doughnut_ratings and fish_info have atomic columns, none of our earlier tables had a designated Primary Key yet.',
          },
          {
            q: 'Wait—is the comments column in doughnut_ratings really atomic?',
            a: 'Great catch! Freeform human notes ("stale, but tasty") aren\'t atomic, and that\'s okay as long as you do not need structured queries against individual words inside comments.',
          },
        ],
        exercise: {
          prompt:
            'Mark\'s fish_info table (common, species, location, weight) has atomic values for Mark\'s queries, yet it is NOT in First Normal Form (1NF). Why?',
          options: [
            'Because weight includes both pounds and ounces.',
            'Because fish_info lacks a Primary Key column guaranteeing every row is uniquely identifiable.',
            'Because species names contain a period.',
            'Because 1NF forbids VARCHAR columns.',
          ],
          answer:
            'Because fish_info lacks a Primary Key column guaranteeing every row is uniquely identifiable.',
          explanation:
            'From page 177 & 181: Atomic columns only get you halfway to 1NF. To reach 1NF, every row must also have a Primary Key.',
        },
        toolbox: [
          'Normalization',
          'First Normal Form (1NF)',
          'Atomic + Primary Key',
          'Disambiguating Duplicate Rows',
        ],
      },
      {
        id: 'sql-ch4-primary-keys-autoinc',
        title: 'PRIMARY KEY Rules & AUTO_INCREMENT',
        subtitle: 'The 4 rules of Primary Keys, synthetic IDs vs. SSNs, and the Brady family experiment',
        readTimeMinutes: 9,
        pdfPages: '178–191',
        storyHook:
          'Sure, every row needs a Primary Key—so why not just use first_name? Because two Johns exist. Why not Social Security Numbers? Because identity thieves would love to hack your table! Let\'s learn the four official Primary Key rules and let SQL number rows automatically.',
        sections: [
          {
            heading: 'The Four Rules of Every Primary Key',
            body: [
              'A Primary Key uniquely identifies each record in a table, and every Primary Key must obey four strict rules:',
              '1. A Primary Key CANNOT be NULL (if two rows were NULL, they would not be unique!).',
              '2. A Primary Key MUST be given a value when the record is inserted.',
              '3. A Primary Key MUST be compact (store only what is needed for uniqueness—no multi-sentence keys!).',
              '4. Primary Key values CANNOT change (changing a PK risks colliding with an existing key and breaks references from other tables!).',
              'Because natural data like names or emails can change or repeat—and SSNs are toxic privacy risks—your safest choice is often a synthetic (made-up) integer ID column like contact_id or id.',
            ],
            callout: {
              type: 'watch-out',
              title: 'Never Use SSNs as Primary Keys!',
              text: 'If your database is ever breached, storing customer Social Security Numbers as keys hands attackers everything they need for identity theft. Stick to meaningless surrogate integers like contact_id.',
            },
          },
          {
            heading: 'AUTO_INCREMENT and the Brady Family Experiment',
            body: [
              'Manually tracking 1, 2, 3... on every INSERT is tedious. In MySQL, adding AUTO_INCREMENT to contact_id INT NOT NULL AUTO_INCREMENT, ... PRIMARY KEY (contact_id) makes SQL automatically assign 1, 2, 3... on each new row.',
              'Look closely at what happened in the Chapter 4 Brady family experiment (pages 189–190) when inserting into your_table:',
              '• Passing NULL for id -> SUCCEEDS! AUTO_INCREMENT overrides NULL and assigns 1 (Marcia).',
              '• Passing 1 for Jan -> FAILS! Duplicate key 1 (we lost Jan—Marcia, Marcia, Marcia!).',
              '• Passing \'\' (in MySQL) or omitting id completely (Cindy) -> SUCCEEDS! SQL auto-increments to 2 (Bobby) and 3 (Cindy).',
              '• Passing 99 for Peter -> SUCCEEDS! Explicitly supplying 99 overwrites the auto-increment value to 99 (and future inserts continue at 100!).',
            ],
            tablePreview: {
              title: 'your_table After the Brady INSERT Experiment (Page 190)',
              columns: ['id', 'first_name', 'last_name'],
              rows: [
                [1, 'Marcia', 'Brady'],
                [2, 'Bobby', 'Brady'],
                [3, 'Cindy', 'Brady'],
                [99, 'Peter', 'Brady'],
              ],
              caption: 'Jan Brady failed because id = 1 was already taken by Marcia!',
            },
            codeBlocks: [
              {
                title: 'MySQL: CREATE TABLE my_contacts with AUTO_INCREMENT PK',
                language: 'sql',
                code: `CREATE TABLE my_contacts
(
  contact_id INT NOT NULL AUTO_INCREMENT,
  last_name VARCHAR(30) DEFAULT NULL,
  first_name VARCHAR(20) DEFAULT NULL,
  email VARCHAR(50) DEFAULT NULL,
  gender CHAR(1) DEFAULT NULL,
  birthday DATE DEFAULT NULL,
  profession VARCHAR(50) DEFAULT NULL,
  location VARCHAR(50) DEFAULT NULL,
  status VARCHAR(20) DEFAULT NULL,
  interests VARCHAR(100) DEFAULT NULL,
  seeking VARCHAR(100) DEFAULT NULL,
  PRIMARY KEY (contact_id)
);`,
                runnable: false,
                explanation:
                  'MySQL pairs INT NOT NULL AUTO_INCREMENT with PRIMARY KEY (contact_id) at the bottom of the column list.',
                expectedOutput: 'Query OK, 0 rows affected',
              },
              {
                title: 'SQLite Brady Family Experiment (Runnable SQL)',
                language: 'sql',
                code: `DROP TABLE IF EXISTS your_table;
CREATE TABLE your_table
(
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  first_name VARCHAR(20),
  last_name VARCHAR(30)
);

INSERT INTO your_table (id, first_name, last_name) VALUES (NULL, 'Marcia', 'Brady');
-- Next line would FAIL with UNIQUE constraint failed: your_table.id:
-- INSERT INTO your_table (id, first_name, last_name) VALUES (1, 'Jan', 'Brady');
INSERT INTO your_table (first_name, last_name) VALUES ('Bobby', 'Brady');
INSERT INTO your_table (first_name, last_name) VALUES ('Cindy', 'Brady');
INSERT INTO your_table (id, first_name, last_name) VALUES (99, 'Peter', 'Brady');

SELECT * FROM your_table;`,
                runnable: true,
                explanation:
                  'In SQLite, INTEGER PRIMARY KEY AUTOINCREMENT replaces MySQL\'s INT NOT NULL AUTO_INCREMENT + PRIMARY KEY. Passing NULL or omitting id auto-numbers 1, 2, 3, and explicit 99 jumps the counter!',
                expectedOutput: '1 Marcia | 2 Bobby | 3 Cindy | 99 Peter',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'Auto-Numbering Across SQL Dialects',
              text: 'MySQL writes INT NOT NULL AUTO_INCREMENT; SQLite writes INTEGER PRIMARY KEY AUTOINCREMENT (must be INTEGER, no underscore!); PostgreSQL uses SERIAL or GENERATED ALWAYS AS IDENTITY; SQL Server uses IDENTITY(1,1). Note also: SQLite rejects \'\' for an INTEGER PRIMARY KEY, so omitting the column or passing NULL is cleaner everywhere!',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'Wait—if id is defined as NOT NULL, why did INSERT INTO your_table (id, ...) VALUES (NULL, \'Marcia\', \'Brady\') succeed?',
            a: 'Because AUTO_INCREMENT intercepts the NULL before validation and substitutes the next integer (1)! If AUTO_INCREMENT were NOT on that column, passing NULL would throw an error.',
          },
          {
            q: 'Natural keys (like a car VIN) vs. synthetic keys (like id = 1, 2, 3)—which side wins?',
            a: 'Both work! Natural keys have real-world meaning when guaranteed compact and permanent (rare in practice—even emails change), while synthetic integer IDs never change and never expose private data.',
          },
        ],
        exercise: {
          prompt:
            'In the Brady family experiment (pages 189–190), Marcia got id = 1 via NULL. Why did INSERT INTO your_table (id, first_name, last_name) VALUES (1, \'Jan\', \'Brady\'); fail while Peter (id = 99) succeeded?',
          options: [
            'Because AUTO_INCREMENT never allows explicit integers at all.',
            'Because Primary Keys must be unique: id = 1 was already assigned to Marcia, whereas 99 was unused.',
            'Because Jan is shorter than Marcia.',
            'Because you must always pass NULL to an AUTO_INCREMENT column.',
          ],
          answer:
            'Because Primary Keys must be unique: id = 1 was already assigned to Marcia, whereas 99 was unused.',
          explanation:
            'From page 190: You CAN supply an explicit integer to an AUTO_INCREMENT primary key as long as it does not collide with an existing key. Trying to reuse 1 violates uniqueness!',
        },
        toolbox: [
          'PRIMARY KEY',
          '4 Primary Key Rules',
          'Synthetic vs Natural Keys',
          'AUTO_INCREMENT / AUTOINCREMENT',
        ],
      },
      {
        id: 'sql-ch4-show-alter-pk',
        title: 'SHOW CREATE TABLE & Adding a PK with ALTER TABLE',
        subtitle: 'Inspecting existing schemas and upgrading populated tables without DROP TABLE',
        readTimeMinutes: 8,
        pdfPages: '182–194',
        storyHook:
          '"Wait a second!" Greg panics. "I already have 50 contacts loaded in my_contacts! You cannot seriously expect me to DROP TABLE and re-type 50 records just to add contact_id!" Good news: you never have to throw your data away—SHOW CREATE TABLE lets you inspect the past, and ALTER TABLE upgrades your table in place.',
        sections: [
          {
            heading: 'Time-Saving Inspection with SHOW CREATE TABLE',
            body: [
              'Forgot the exact CREATE TABLE code you ran three weeks ago? In MySQL, SHOW CREATE TABLE my_contacts; prints back a complete CREATE TABLE statement capable of recreating your exact table structure (minus the data).',
              'You will notice backticks (`last_name`) wrapped around every identifier and MySQL table options like ENGINE=MyISAM DEFAULT CHARSET=latin1 at the end. Backticks even let you use reserved SQL keywords like `select` as column names—though doing so makes queries miserable to read, so avoid it!',
              'Other handy MySQL SHOW commands: SHOW COLUMNS FROM tablename;, SHOW CREATE DATABASE dbname;, SHOW INDEX FROM tablename;, and SHOW WARNINGS;.',
            ],
            codeBlocks: [
              {
                title: 'MySQL: SHOW CREATE TABLE my_contacts',
                language: 'sql',
                code: 'SHOW CREATE TABLE my_contacts;',
                runnable: false,
                explanation:
                  'Prints the exact DDL statement needed to rebuild my_contacts, complete with column defaults and character set.',
                expectedOutput:
                  'CREATE TABLE `my_contacts` (`last_name` varchar(30) default NULL, ... ) ENGINE=MyISAM DEFAULT CHARSET=latin1',
              },
            ],
          },
          {
            heading: 'Adding an AUTO_INCREMENT Primary Key via ALTER TABLE',
            body: [
              'To rescue Greg\'s 50-row my_contacts table without dropping a single record, we borrow ALTER TABLE from Chapter 5:',
              'ALTER TABLE my_contacts ADD COLUMN contact_id INT NOT NULL AUTO_INCREMENT FIRST, ADD PRIMARY KEY (contact_id);',
              'Look at what MySQL does in one command: FIRST places contact_id ahead of last_name as the very first column, AUTO_INCREMENT automatically backfills 1 through 50 across all existing rows, and ADD PRIMARY KEY locks in uniqueness!',
            ],
            tablePreview: {
              title: 'my_contacts After ALTER TABLE Adds contact_id FIRST (Page 193)',
              columns: ['contact_id', 'last_name', 'first_name', 'email'],
              rows: [
                [1, 'Anderson', 'Jillian', 'jill_anderson@yahoo.com'],
                [2, 'Joffe', 'Kevin', 'kj@simuduck.com'],
                [3, 'Newsome', 'Amanda', 'aman2luv@yahoo.com'],
                [4, 'Garcia', 'Ed', 'ed99@mysoftware.com'],
                [5, 'Roundtree', 'Jo-Ann', 'jojo@yahoo.com'],
                [6, 'Briggs', 'Chris', 'cbriggs@mmail.com'],
              ],
              caption: 'Existing rows get auto-numbered 1..50; the next INSERT receives 51.',
            },
            codeBlocks: [
              {
                title: 'MySQL: Add contact_id Primary Key In Place',
                language: 'sql',
                code: `ALTER TABLE my_contacts
ADD COLUMN contact_id INT NOT NULL AUTO_INCREMENT FIRST,
ADD PRIMARY KEY (contact_id);`,
                runnable: false,
                explanation:
                  'FIRST positions contact_id at column #1, and AUTO_INCREMENT populates IDs for all 50 existing rows automatically.',
                expectedOutput:
                  'Query OK, 50 rows affected (0.04 sec) — Records: 50 Duplicates: 0 Warnings: 0',
              },
              {
                title: 'SQLite: Inspect Schema via sqlite_master & Add a Column (Runnable SQL)',
                language: 'sql',
                code: `-- SQLite's equivalent of SHOW CREATE TABLE:
SELECT sql FROM sqlite_master WHERE type = 'table' AND name = 'my_contacts';

-- Practice ALTER TABLE ... ADD COLUMN on a copy so my_contacts stays clean:
DROP TABLE IF EXISTS contacts_legacy;
CREATE TABLE contacts_legacy (last_name VARCHAR(30), first_name VARCHAR(20), email VARCHAR(50));
ALTER TABLE contacts_legacy ADD COLUMN phone VARCHAR(15);
PRAGMA table_info(contacts_legacy);`,
                runnable: true,
                explanation:
                  'SQLite reads DDL from sqlite_master instead of SHOW CREATE TABLE, and appends new columns via ALTER TABLE ... ADD COLUMN (adding a PRIMARY KEY post-creation in SQLite requires creating a new PK table and copying rows via INSERT INTO ... SELECT).',
                expectedOutput: 'Shows CREATE TABLE DDL for my_contacts, then adds phone column to contacts_legacy',
              },
            ],
            callout: {
              type: 'cloud-bridge',
              title: 'ALTER TABLE Differences: MySQL vs. SQLite',
              text: 'MySQL supports ADD COLUMN ... FIRST and ADD PRIMARY KEY (...) directly on populated tables. SQLite supports ALTER TABLE ... ADD COLUMN (appended at the end), while retrofitting a new PRIMARY KEY onto an existing SQLite table uses the 3-step create-new-table -> copy rows -> swap names pattern.',
            },
          },
        ],
        dumbQuestions: [
          {
            q: 'What are those weird backtick (`) marks in SHOW CREATE TABLE output? Do I have to keep them?',
            a: 'Backticks tell MySQL "treat what is inside as a table or column name, even if it happens to be a reserved keyword like `select`." You can safely strip them out when writing clean column names.',
          },
          {
            q: 'Once ALTER TABLE fills IDs 1 to 50, what contact_id will the very next INSERT get?',
            a: '51! Each new INSERT automatically gets one higher than the highest ID assigned so far (so if the highest was 23, the next gets 24).',
          },
        ],
        exercise: {
          prompt:
            'Greg already has 50 contacts stored in my_contacts (without a primary key) and runs:\nALTER TABLE my_contacts ADD COLUMN contact_id INT NOT NULL AUTO_INCREMENT FIRST, ADD PRIMARY KEY (contact_id);\nWhat happens to those 50 existing rows?',
          options: [
            'All 50 rows are deleted and must be re-inserted.',
            'contact_id is added as the very first column, all 50 existing rows are automatically numbered 1 through 50, and contact_id becomes the Primary Key.',
            'contact_id is added at the end of the table with NULL in all 50 rows.',
            'MySQL refuses to add a Primary Key to a non-empty table.',
          ],
          answer:
            'contact_id is added as the very first column, all 50 existing rows are automatically numbered 1 through 50, and contact_id becomes the Primary Key.',
          explanation:
            'From page 193: FIRST places contact_id ahead of all existing columns, and AUTO_INCREMENT automatically assigns sequential numbers 1..50 across all 50 pre-existing records.',
        },
        toolbox: [
          'SHOW CREATE TABLE',
          'Backticks (`)',
          'SHOW COLUMNS / INDEX / WARNINGS',
          'ALTER TABLE ... ADD COLUMN ... FIRST',
          'ADD PRIMARY KEY',
        ],
      },
    ],
  },
];
