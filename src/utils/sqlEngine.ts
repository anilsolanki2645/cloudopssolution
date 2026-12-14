// Client-side SQLite WebAssembly engine powered by sql.js
// Pre-seeded with relational SQL practice tables so every chapter's queries work immediately!

export interface SqlResultSet {
  columns: string[];
  values: (string | number | null)[][];
}

export interface SqlExecutionResult {
  results: SqlResultSet[];
  rowsModified: number;
  error?: string;
}

interface SqlJsDatabase {
  run: (sql: string) => void;
  exec: (sql: string) => { columns: string[]; values: (string | number | null)[][] }[];
  getRowsModified: () => number;
  close: () => void;
}

interface SqlJsStatic {
  Database: new () => SqlJsDatabase;
}

declare global {
  interface Window {
    initSqlJs?: (config: { locateFile: (file: string) => string }) => Promise<SqlJsStatic>;
  }
}

let sqlModulePromise: Promise<SqlJsStatic> | null = null;
let dbInstance: SqlJsDatabase | null = null;

export const HEAD_FIRST_SQL_SEED = `
-- ============================================================
-- SQL PRACTICE SANDBOX DATABASE (CloudOpsSolution)
-- Includes relational datasets across Chapters 1 through 12!
-- ============================================================

-- Chapter 1, 2, 4, 5, 9: Greg's List my_contacts
CREATE TABLE my_contacts (
  contact_id INTEGER PRIMARY KEY AUTOINCREMENT,
  last_name TEXT NOT NULL,
  first_name TEXT NOT NULL,
  phone TEXT,
  email TEXT,
  gender TEXT,
  birthday TEXT,
  profession TEXT,
  location TEXT,
  zip_code TEXT,
  status TEXT,
  interests TEXT,
  seeking TEXT
);

INSERT INTO my_contacts (last_name, first_name, phone, email, gender, birthday, profession, location, zip_code, status, interests, seeking) VALUES
('Anderson', 'Jillian', '(555) 555-5674', 'jill_anderson@breakneckpizza.com', 'F', '1980-09-05', 'Technical Writer', 'Palo Alto, CA', '94301', 'single', 'kayaking, reptiles', 'relationship, friends'),
('Toth', 'Anne', '(555) 555-2311', 'Anne_Toth@leapinlimos.com', 'F', '1969-11-18', 'Artist', 'San Fran, CA', '94105', 'single', 'acting, dancing', 'relationship'),
('Manson', 'Anne', '(555) 555-3214', 'amanson@baker.com', 'F', '1977-08-09', 'Baker', 'Seattle, WA', '98101', 'single', 'baking, hiking', 'friends'),
('Hardy', 'Anne', '(555) 555-8976', 'anneh@b0tt0msup.com', 'F', '1963-04-18', 'Teacher', 'San Fran, CA', '94105', 'married', 'reading', 'friends'),
('Parker', 'Anne', '(555) 555-4443', 'annep@starbuzzcoffee.com', 'F', '1983-01-10', 'Student', 'San Fran, CA', '94105', 'single', 'coffee, coding', 'relationship'),
('Blunt', 'Anne', '(555) 555-7741', 'anneblunt@breakneckpizza.com', 'F', '1959-10-09', 'Web Designer', 'San Fran, CA', '94105', 'divorced', 'photography', 'friends'),
('Jacobs', 'Anne', '(555) 555-8812', 'anne99@objectville.net', 'F', '1968-02-05', 'Systems Admin', 'San Jose, CA', '95112', 'single', 'databases, linux', 'relationship'),
('Funches', 'Nigel', '(555) 555-6601', 'nigel@clownworld.org', 'M', '1975-06-14', 'Software Engineer', 'Austin, TX', '78701', 'single', 'fishing, SQL', 'relationship'),
('Sullivan', 'Regis', '(555) 555-0098', 'regis@gregslist.com', 'M', '1981-03-22', 'Data Analyst', 'Palo Alto, CA', '94301', 'single', 'cycling, sailing', 'friends');

-- Chapter 1 & 2: doughnut_ratings
CREATE TABLE doughnut_ratings (
  location TEXT,
  time TEXT,
  date TEXT,
  type TEXT,
  rating INTEGER,
  comments TEXT
);

INSERT INTO doughnut_ratings VALUES
('Krispy King', '8:50 am', '9/27', 'plain glazed', 10, 'almost perfect'),
('Duncan''s Donuts', '8:59 am', '8/25', NULL, 6, 'greasy'),
('Starbuzz Coffee', '7:35 pm', '5/24', 'cinnamon cake', 5, 'stale, but tasty'),
('Duncan''s Donuts', '7:03 pm', '4/26', 'jelly', 7, 'not enough jelly');

-- Chapter 2: easy_drinks & drink_info
CREATE TABLE easy_drinks (
  drink_name TEXT,
  main TEXT,
  amount1 REAL,
  second TEXT,
  amount2 REAL,
  directions TEXT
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
('Soda and It', 'soda', 2, 'grape juice', 1, 'shake in cocktail glass, no ice');

CREATE TABLE drink_info (
  drink_name TEXT,
  cost REAL,
  carbs REAL,
  color TEXT,
  ice TEXT,
  calories INTEGER
);

INSERT INTO drink_info VALUES
('Blackthorn', 3.00, 8.4, 'yellow', 'Y', 33),
('Blue Moon', 2.50, 3.2, 'blue', 'Y', 12),
('Oh My Gosh', 3.50, 8.6, 'orange', 'Y', 35),
('Lime Fizz', 2.50, 5.4, 'green', 'Y', 24),
('Kiss on the Lips', 5.50, 42.5, 'purple', 'Y', 171),
('Hot Gold', 3.20, 32.1, 'orange', 'N', 135),
('Lone Tree', 3.60, 4.2, 'red', 'Y', 17),
('Greyhound', 4.00, 14.0, 'yellow', 'Y', 50),
('Indian Summer', 2.80, 7.2, 'brown', 'N', 30),
('Bull Frog', 2.60, 21.5, 'tan', 'Y', 80),
('Soda and It', 3.80, 4.7, 'red', 'N', 19);

-- Chapter 3 & 10: clown_info (includes boss_id for Self Joins)
CREATE TABLE clown_info (
  id INTEGER PRIMARY KEY,
  name TEXT,
  last_seen TEXT,
  appearance TEXT,
  activities TEXT,
  boss_id INTEGER
);

INSERT INTO clown_info VALUES
(1, 'Elsie', 'Cherry Hill Senior Center', 'F, red hair, green dress, huge feet', 'balloons, little car', 3),
(2, 'Pickles', 'Jack Green''s party', 'M, orange hair, blue suit, huge feet', 'mime', 3),
(3, 'Snuggles', 'Ball-Mart', 'F, yellow shirt, baggy red pants', 'horn, umbrella', 10),
(4, 'Mr. Hobo', 'BG Circus', 'M, cigar, black hair, tiny hat', 'violin', 10),
(5, 'Clarabelle', 'Belmont Senior Center', 'F, pink hair, huge flower, blue dress', 'yelling, dancing', 3),
(6, 'Scooter', 'Oakland Hospital', 'M, blue hair, red suit, huge nose', 'balloons', 3),
(7, 'Zippo', 'Millstone Mall', 'F, orange suit, baggy pants', 'dancing', 3),
(8, 'Babe', 'Earl''s Autos', 'F, all pink and sparkly', 'balancing, little car', 3),
(9, 'Bonzo', NULL, 'M, in drag, polka dotted dress', 'singing, dancing', 5),
(10, 'Mister Sniffles', 'Tracy''s', 'M, green and purple suit, pointy nose', 'climbing into tiny car', NULL);

-- Chapter 6: movie_table & cookie_sales
CREATE TABLE movie_table (
  movie_id INTEGER PRIMARY KEY AUTOINCREMENT,
  title TEXT,
  rating TEXT,
  category TEXT,
  purchased TEXT
);

INSERT INTO movie_table (title, rating, category, purchased) VALUES
('Big Adventure', 'G', 'family', '2002-03-06'),
('Greg: The Untold Story', 'PG', 'action', '2001-02-05'),
('Mad Clowns', 'R', 'horror', '1999-11-20'),
('Paraskavedekatriaphobia', 'R', 'horror', '2003-04-19'),
('Rat named Darcy, A', 'G', 'family', '2003-04-19'),
('End of the Line', 'R', 'misc', '2001-02-05'),
('Shiny Things', 'PG', 'drama', '2002-03-06'),
('Take it Back', 'R', 'comedy', '2001-02-05'),
('Shark Bait', 'G', 'misc', '1999-11-20'),
('Angry Pirates', 'PG', 'action', '2003-04-19'),
('Potentially Habitable Planet', 'PG', 'scifi', '2001-02-05');

CREATE TABLE cookie_sales (
  ID INTEGER PRIMARY KEY,
  first_name TEXT,
  sales REAL,
  sale_date TEXT
);

INSERT INTO cookie_sales VALUES
(1, 'Lindsey', 32.02, '2007-03-12'),
(2, 'Nicole', 26.53, '2007-03-12'),
(3, 'Britney', 11.25, '2007-03-12'),
(4, 'Ashley', 18.96, '2007-03-12'),
(5, 'Lindsey', 9.16, '2007-03-11'),
(6, 'Nicole', 1.52, '2007-03-11'),
(7, 'Britney', 43.21, '2007-03-11'),
(8, 'Ashley', 8.05, '2007-03-11'),
(9, 'Lindsey', 17.62, '2007-03-10'),
(10, 'Nicole', 24.19, '2007-03-10'),
(11, 'Britney', 3.40, '2007-03-10'),
(12, 'Ashley', 15.21, '2007-03-10');

-- Chapter 8 & 10: toys & boys + normalized profession/zip_code/status
CREATE TABLE toys (
  toy_id INTEGER PRIMARY KEY,
  toy TEXT
);
INSERT INTO toys VALUES (1, 'hula hoop'), (2, 'balsa glider'), (3, 'toy soldiers'), (4, 'harmonica'), (5, 'baseball cards');

CREATE TABLE boys (
  boy_id INTEGER PRIMARY KEY,
  boy TEXT,
  toy_id INTEGER
);
INSERT INTO boys VALUES (1, 'Davey', 3), (2, 'Bobby', 5), (3, 'Beaver', 2), (4, 'Richie', 1), (5, 'Timmy', NULL);

CREATE TABLE girls (
  girl_id INTEGER PRIMARY KEY,
  girl TEXT,
  toy_id INTEGER
);
INSERT INTO girls VALUES (1, 'Jane', 3), (2, 'Sally', 4), (3, 'Cindy', 1);

CREATE TABLE zip_code (
  zip_code TEXT PRIMARY KEY,
  city TEXT,
  state TEXT
);
INSERT INTO zip_code VALUES
('94301', 'Palo Alto', 'CA'),
('94105', 'San Francisco', 'CA'),
('98101', 'Seattle', 'WA'),
('95112', 'San Jose', 'CA'),
('78701', 'Austin', 'TX');

CREATE TABLE contact_interest (
  contact_id INTEGER,
  interest_id INTEGER
);
INSERT INTO contact_interest VALUES
(1, 1), (1, 2), (1, 3),
(2, 4), (2, 5),
(8, 1), (8, 6), (8, 7),
(9, 2), (9, 8);

CREATE TABLE profession (
  prof_id INTEGER PRIMARY KEY,
  profession TEXT
);
INSERT INTO profession VALUES (1, 'Technical Writer'), (2, 'Artist'), (3, 'Software Engineer'), (4, 'Data Analyst'), (5, 'Web Designer');

-- Chapter 9: Subqueries Recruiting Tables
CREATE TABLE job_current (
  contact_id INTEGER PRIMARY KEY,
  title TEXT,
  salary INTEGER,
  start_date TEXT
);
INSERT INTO job_current VALUES
(1, 'Technical Writer', 80000, '2022-01-15'),
(8, 'Software Engineer', 115000, '2021-06-01'),
(9, 'Data Analyst', 92000, '2023-03-10');

CREATE TABLE job_desired (
  contact_id INTEGER PRIMARY KEY,
  title TEXT,
  salary_low INTEGER,
  salary_high INTEGER,
  available TEXT,
  years_exp INTEGER
);
INSERT INTO job_desired VALUES
(1, 'Web Developer', 90000, 110000, 'Y', 4),
(8, 'Data Engineer', 120000, 145000, 'Y', 6),
(9, 'Data Engineer', 95000, 125000, 'Y', 3);

CREATE TABLE job_listings (
  job_id INTEGER PRIMARY KEY,
  title TEXT,
  salary INTEGER,
  zip TEXT,
  description TEXT
);
INSERT INTO job_listings VALUES
(101, 'Web Developer', 105000, '94301', 'Build modern Flask & SQL dashboards'),
(102, 'Data Engineer', 135000, '78701', 'Cloud ETL pipelines with Python & SQL'),
(103, 'Database Admin', 110000, '94105', 'Manage multi-AZ PostgreSQL & MySQL');

-- Chapter 11: Dataville Savings & Loan Transactions Demo
CREATE TABLE piggy_bank (
  id INTEGER PRIMARY KEY,
  coin TEXT,
  coin_year INTEGER
);
INSERT INTO piggy_bank VALUES (1, 'Q', 1950), (2, 'P', 1972), (3, 'N', 2005), (4, 'Q', 1999), (5, 'D', 1981);

CREATE TABLE bank_accounts (
  account_id INTEGER PRIMARY KEY,
  owner TEXT NOT NULL,
  balance REAL NOT NULL CHECK (balance >= 0)
);
INSERT INTO bank_accounts VALUES (1, 'Greg', 1000.00), (2, 'Nigel', 250.00);
`;

function loadSqlJsScript(): Promise<void> {
  if (typeof window.initSqlJs === 'function') {
    return Promise.resolve();
  }
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>('script[data-sqljs="true"]');
    if (existing) {
      existing.addEventListener('load', () => resolve());
      existing.addEventListener('error', () => reject(new Error('Failed to load sql.js script')));
      return;
    }
    const script = document.createElement('script');
    script.src = '/sql-wasm-browser.js';
    script.async = true;
    script.dataset.sqljs = 'true';
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load /sql-wasm-browser.js'));
    document.head.appendChild(script);
  });
}

async function getSqlModule(): Promise<SqlJsStatic> {
  if (!sqlModulePromise) {
    sqlModulePromise = (async () => {
      await loadSqlJsScript();
      if (!window.initSqlJs) {
        throw new Error('sql.js initializer missing on window');
      }
      return window.initSqlJs({
        locateFile: () => '/sql-wasm-browser.wasm',
      });
    })();
  }
  return sqlModulePromise;
}

export async function getSeededDatabase(forceReset = false): Promise<SqlJsDatabase> {
  if (dbInstance && !forceReset) {
    return dbInstance;
  }
  if (dbInstance && forceReset) {
    dbInstance.close();
    dbInstance = null;
  }
  const SQL = await getSqlModule();
  const db = new SQL.Database();
  db.run(HEAD_FIRST_SQL_SEED);
  dbInstance = db;
  return db;
}

export async function executeSqlQuery(query: string): Promise<SqlExecutionResult> {
  try {
    const db = await getSeededDatabase(false);
    const trimmed = query.trim();
    if (!trimmed) {
      return { results: [], rowsModified: 0 };
    }
    const results = db.exec(trimmed);
    const rowsModified = db.getRowsModified();
    return { results, rowsModified };
  } catch (err) {
    return {
      results: [],
      rowsModified: 0,
      error: err instanceof Error ? err.message : String(err),
    };
  }
}

export async function listTablesWithCounts(): Promise<{ name: string; count: number }[]> {
  try {
    const db = await getSeededDatabase(false);
    const tablesRes = db.exec(
      "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name;"
    );
    if (!tablesRes.length) return [];
    const names = tablesRes[0].values.map((row) => String(row[0]));
    return names.map((name) => {
      const cntRes = db.exec(`SELECT COUNT(*) FROM "${name.replace(/"/g, '""')}"`);
      const count = Number(cntRes[0]?.values[0]?.[0] ?? 0);
      return { name, count };
    });
  } catch {
    return [];
  }
}

const DISALLOWED_SANDBOX_SQL = /\b(INSERT|UPDATE|DELETE|DROP|ALTER|CREATE|ATTACH|DETACH|PRAGMA|VACUUM|REPLACE)\b/i;

/**
 * Executes a bounded read-only SQL query against an isolated, disposable in-memory SQLite fixture.
 * Always closes the temporary database so student edits never mutate shared state.
 */
export async function executeIsolatedFixtureQuery(
  seedSql: string,
  query: string
): Promise<SqlExecutionResult> {
  const trimmed = query.trim();
  if (!trimmed) {
    return { results: [], rowsModified: 0, error: 'Please enter a SELECT query before running.' };
  }
  if (trimmed.length > 4000) {
    return { results: [], rowsModified: 0, error: 'Query exceeds the 4,000-character sandbox limit.' };
  }
  if (DISALLOWED_SANDBOX_SQL.test(trimmed)) {
    return {
      results: [],
      rowsModified: 0,
      error: 'Read-only sandbox: only SELECT / WITH queries are allowed against the synthetic fixture.',
    };
  }

  let tempDb: SqlJsDatabase | null = null;
  try {
    const SQL = await getSqlModule();
    tempDb = new SQL.Database();
    tempDb.run(seedSql);
    const rawResults = tempDb.exec(trimmed);
    const bounded = rawResults.map((res) => ({
      columns: res.columns,
      values: res.values.slice(0, 100),
    }));
    return { results: bounded, rowsModified: 0 };
  } catch (err) {
    return {
      results: [],
      rowsModified: 0,
      error: err instanceof Error ? err.message : String(err),
    };
  } finally {
    if (tempDb) {
      tempDb.close();
    }
  }
}
