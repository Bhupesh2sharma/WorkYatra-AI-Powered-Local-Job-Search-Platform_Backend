const { Pool } = require('pg');
require('dotenv').config();

let pool;

try {
  pool = new Pool({
    connectionString: process.env.DATABASE_URL,
  });

  // Log successful connection
  pool.on('connect', () => {
    console.log('📦 PostgreSQL connected successfully');
  });

  // Log and handle DB errors
  pool.on('error', (err) => {
    console.error('❌ Unexpected PostgreSQL error:', err.message || err);
    process.exit(-1); // Exit the app if DB crashes
  });

} catch (error) {
  console.error('❌ Failed to create PostgreSQL pool:', error.message || error);
  process.exit(-1); // Exit to avoid app running with broken DB
}

module.exports = pool;
