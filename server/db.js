const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Ensure data directory exists
const dataDir = path.join(__dirname, '..', 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const dbPath = process.env.DATABASE_URL || path.join(dataDir, 'agrirent.db');
const db = new Database(dbPath);

// Enable WAL mode for better concurrency
db.pragma('journal_mode = WAL');

// Initialize database schema
function initDatabase() {
  // Users table - using phone as primary login
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      phone TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT NOT NULL CHECK(role IN ('farmer','owner')),
      email TEXT,
      location TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Listings table
  db.exec(`
    CREATE TABLE IF NOT EXISTS listings (
      id TEXT PRIMARY KEY,
      owner_id TEXT NOT NULL,
      title TEXT NOT NULL,
      category TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      price_unit TEXT DEFAULT 'acre' CHECK(price_unit IN ('acre', 'hour')),
      location TEXT NOT NULL,
      latitude REAL,
      longitude REAL,
      status TEXT DEFAULT 'available' CHECK(status IN ('available', 'rented', 'maintenance')),
      images TEXT DEFAULT '[]',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(owner_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Rental Requests table
  db.exec(`
    CREATE TABLE IF NOT EXISTS requests (
      id TEXT PRIMARY KEY,
      listing_id TEXT NOT NULL,
      farmer_id TEXT NOT NULL,
      owner_id TEXT NOT NULL,
      start_date TEXT NOT NULL,
      start_time TEXT,
      acres REAL,
      message TEXT,
      status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'rejected', 'completed', 'cancelled')),
      total_price REAL,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY(listing_id) REFERENCES listings(id) ON DELETE CASCADE,
      FOREIGN KEY(farmer_id) REFERENCES users(id) ON DELETE CASCADE,
      FOREIGN KEY(owner_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Migration: Remove end_date column if it exists (SQLite doesn't support DROP COLUMN)
  const hasEndDate = db.prepare(`PRAGMA table_info(requests)`).all().some(col => col.name === 'end_date');
  if (hasEndDate) {
    // Recreate table without end_date
    db.exec(`
      CREATE TABLE requests_new (
        id TEXT PRIMARY KEY,
        listing_id TEXT NOT NULL,
        farmer_id TEXT NOT NULL,
        owner_id TEXT NOT NULL,
        start_date TEXT NOT NULL,
        start_time TEXT,
        acres REAL,
        message TEXT,
        status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'rejected', 'completed', 'cancelled')),
        total_price REAL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(listing_id) REFERENCES listings(id) ON DELETE CASCADE,
        FOREIGN KEY(farmer_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(owner_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    db.exec(`
      INSERT INTO requests_new (id, listing_id, farmer_id, owner_id, start_date, start_time, acres, message, status, total_price, created_at)
      SELECT id, listing_id, farmer_id, owner_id, start_date, NULL, NULL, message, status, total_price, created_at FROM requests
    `);
    db.exec(`DROP TABLE requests`);
    db.exec(`ALTER TABLE requests_new RENAME TO requests`);
  }

  // Migration: Add 'completed' status to requests if not present
  const requestsSchema = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='requests'").get();
  if (requestsSchema && !requestsSchema.sql.includes("'completed'")) {
    db.exec(`
      CREATE TABLE requests_new (
        id TEXT PRIMARY KEY,
        listing_id TEXT NOT NULL,
        farmer_id TEXT NOT NULL,
        owner_id TEXT NOT NULL,
        start_date TEXT NOT NULL,
        start_time TEXT,
        acres REAL,
        message TEXT,
        status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'rejected', 'completed', 'cancelled')),
        total_price REAL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(listing_id) REFERENCES listings(id) ON DELETE CASCADE,
        FOREIGN KEY(farmer_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(owner_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    db.exec(`
      INSERT INTO requests_new (id, listing_id, farmer_id, owner_id, start_date, start_time, acres, message, status, total_price, created_at)
      SELECT id, listing_id, farmer_id, owner_id, start_date, start_time, acres, message, status, total_price, created_at FROM requests
    `);
    db.exec(`DROP TABLE requests`);
    db.exec(`ALTER TABLE requests_new RENAME TO requests`);
  }

  // Migration: Add 'cancelled' status to requests if not present
  const reqSchema2 = db.prepare("SELECT sql FROM sqlite_master WHERE type='table' AND name='requests'").get();
  if (reqSchema2 && !reqSchema2.sql.includes("'cancelled'")) {
    db.exec(`
      CREATE TABLE requests_new (
        id TEXT PRIMARY KEY,
        listing_id TEXT NOT NULL,
        farmer_id TEXT NOT NULL,
        owner_id TEXT NOT NULL,
        start_date TEXT NOT NULL,
        start_time TEXT,
        acres REAL,
        message TEXT,
        status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'accepted', 'rejected', 'completed', 'cancelled')),
        total_price REAL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(listing_id) REFERENCES listings(id) ON DELETE CASCADE,
        FOREIGN KEY(farmer_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY(owner_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);
    db.exec(`
      INSERT INTO requests_new (id, listing_id, farmer_id, owner_id, start_date, start_time, acres, message, status, total_price, created_at)
      SELECT id, listing_id, farmer_id, owner_id, start_date, start_time, acres, message, status, total_price, created_at FROM requests
    `);
    db.exec(`DROP TABLE requests`);
    db.exec(`ALTER TABLE requests_new RENAME TO requests`);
  }

  // Migration: Add new columns if they don't exist (for backward compatibility)
  try {
    db.exec(`ALTER TABLE requests ADD COLUMN start_time TEXT`);
  } catch (e) { /* Column already exists */ }
  try {
    db.exec(`ALTER TABLE requests ADD COLUMN acres REAL`);
  } catch (e) { /* Column already exists */ }

  // Create indexes for better performance
  db.exec(`CREATE INDEX IF NOT EXISTS idx_listings_owner ON listings(owner_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_listings_status ON listings(status)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_listings_category ON listings(category)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_requests_farmer ON requests(farmer_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_requests_owner ON requests(owner_id)`);
  db.exec(`CREATE INDEX IF NOT EXISTS idx_requests_listing ON requests(listing_id)`);

  console.log('Database initialized successfully');
}

initDatabase();

module.exports = db;
