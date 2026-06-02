/**
 * @fileoverview Application entry point.
 * Loads environment variables from `.env`, then connects to MongoDB before
 * the HTTP server starts accepting requests.
 * @module backend/server
 */

// Must be the first require so every subsequent module sees process.env populated.
require('dotenv').config();

const express       = require('express');
const cors          = require('cors');
const { connectDB } = require('./database');
const imtRoutes     = require('./routes/imt');

const app  = express();
const PORT = process.env.PORT || 3001;

app.use(cors({ origin: process.env.CORS_ORIGIN || 'http://localhost:5173' }));
app.use(express.json());
app.use('/api/imt', imtRoutes);

/**
 * Connects to MongoDB then binds the HTTP server.
 * The server only accepts connections after the DB pool is ready.
 * Exits the process on failure so the process manager can restart cleanly.
 *
 * @async
 * @returns {Promise<void>}
 */
async function startServer() {
  try {
    await connectDB();
    app.listen(PORT, () => console.log(`IMT backend → http://localhost:${PORT}`));
  } catch (err) {
    console.error('Startup failed:', err.message);
    process.exit(1);
  }
}

startServer();
