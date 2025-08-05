const express = require('express');
const app = express();
const pool = require('./config/db');
const authRoutes = require('./routes/auth.routes');

// Middlewares
app.use(express.json());

// ✅ Force DB connection and log
(async () => {
  try {
    const res = await pool.query('SELECT NOW()');
    console.log('📦 PostgreSQL connected at:', res.rows[0].now);
  } catch (err) {
    console.error('❌ DB connection failed:', err.message);
    process.exit(1);
  }
})();


// Routes
// Use auth routes
app.use('/api/auth', authRoutes);


app.get("/", (req, res) => {
res.send("🌈 Welcome to WorkYatra — Where Every Job Seeker’s Journey Begins.");
});


module.exports = app;
