/**
 * @fileoverview Express router for all `/api/imt` endpoints.
 *
 * Endpoints:
 * - `GET    /api/imt`          — list all records
 * - `GET    /api/imt/:phone`   — fetch a single record by phone
 * - `POST   /api/imt`          — create a new record
 * - `PUT    /api/imt/:phone`   — update an existing record by phone
 *
 * All handlers are async and delegate persistence to the {@link ImtRecord}
 * Mongoose model exported from `database.js`.
 *
 * @module backend/routes/imt
 */

const express    = require('express');
const { ImtRecord } = require('../database');

const router = express.Router();

/* ─────────────────────────────────────────────────────────────────────────── *
 *  GET /api/imt
 * ─────────────────────────────────────────────────────────────────────────── */

/**
 * Returns all IMT records sorted by creation date (newest first).
 *
 * @async
 * @function getAllRecords
 * @route   GET /api/imt
 * @returns {Promise<void>} Sends a JSON array of {@link ImtRecord} documents.
 *
 * @example
 * // Response 200
 * [
 *   { "id": "…", "phone": "081234567890", "name": "Budi", "height": 170, "weight": 65, … },
 *   …
 * ]
 */
router.get('/', async (req, res) => {
  try {
    const records = await ImtRecord.find().sort({ created_at: -1 });
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ─────────────────────────────────────────────────────────────────────────── *
 *  GET /api/imt/:phone
 * ─────────────────────────────────────────────────────────────────────────── */

/**
 * Returns a single IMT record identified by its phone number.
 *
 * @async
 * @function getRecordByPhone
 * @route   GET /api/imt/:phone
 * @param   {import('express').Request}  req        - Express request object.
 * @param   {string}                     req.params.phone - Phone number to look up.
 * @param   {import('express').Response} res        - Express response object.
 * @returns {Promise<void>} Sends the matching {@link ImtRecord} document or a
 *   404 error if not found.
 *
 * @example
 * // Response 200
 * { "id": "…", "phone": "081234567890", "name": "Budi", "height": 170, "weight": 65 }
 *
 * // Response 404
 * { "error": "Record not found" }
 */
router.get('/:phone', async (req, res) => {
  try {
    const record = await ImtRecord.findOne({ phone: req.params.phone });
    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ─────────────────────────────────────────────────────────────────────────── *
 *  POST /api/imt
 * ─────────────────────────────────────────────────────────────────────────── */

/**
 * Creates a new IMT record.
 *
 * Expects a JSON body with `phone`, `name`, `height` (cm), and `weight` (kg).
 * Returns 409 if the phone number is already registered.
 *
 * @async
 * @function createRecord
 * @route   POST /api/imt
 * @param   {import('express').Request}  req          - Express request object.
 * @param   {Object}                     req.body
 * @param   {string}                     req.body.phone  - Unique phone number.
 * @param   {string}                     req.body.name   - Full name.
 * @param   {number|string}              req.body.height - Height in cm.
 * @param   {number|string}              req.body.weight - Weight in kg.
 * @param   {import('express').Response} res             - Express response.
 * @returns {Promise<void>} 201 with the created document, or an error response.
 *
 * @example
 * // Request body
 * { "phone": "081234567890", "name": "Budi", "height": 170, "weight": 65 }
 *
 * // Response 201
 * { "id": "…", "phone": "081234567890", "name": "Budi", "height": 170, "weight": 65, … }
 *
 * // Response 409 (duplicate)
 * { "error": "Phone number already registered" }
 */
router.post('/', async (req, res) => {
  const { phone, name, height, weight } = req.body;

  /* Basic presence check — Mongoose validators handle type/range. */
  if (!phone || !name || !height || !weight) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const record = await ImtRecord.create({
      phone: String(phone).trim(),
      name:  String(name).trim(),
      height: Number(height),
      weight: Number(weight),
    });
    res.status(201).json(record);
  } catch (err) {
    /* MongoDB duplicate-key error code */
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Phone number already registered' });
    }
    res.status(500).json({ error: err.message });
  }
});

/* ─────────────────────────────────────────────────────────────────────────── *
 *  PUT /api/imt/:phone
 * ─────────────────────────────────────────────────────────────────────────── */

/**
 * Updates the `name`, `height`, and `weight` of an existing IMT record.
 * The `phone` field is immutable and acts as the lookup key.
 * Mongoose automatically refreshes the `updated_at` timestamp.
 *
 * @async
 * @function updateRecord
 * @route   PUT /api/imt/:phone
 * @param   {import('express').Request}  req               - Express request.
 * @param   {string}                     req.params.phone  - Phone number identifying the record.
 * @param   {Object}                     req.body
 * @param   {string}                     req.body.name     - Updated full name.
 * @param   {number|string}              req.body.height   - Updated height in cm.
 * @param   {number|string}              req.body.weight   - Updated weight in kg.
 * @param   {import('express').Response} res               - Express response.
 * @returns {Promise<void>} Updated document on success, 404 if not found.
 *
 * @example
 * // Request body
 * { "name": "Budi Santoso", "height": 172, "weight": 68 }
 *
 * // Response 200
 * { "id": "…", "phone": "081234567890", "name": "Budi Santoso", "height": 172, "weight": 68, … }
 */
router.put('/:phone', async (req, res) => {
  const { name, height, weight } = req.body;

  if (!name || !height || !weight) {
    return res.status(400).json({ error: 'All fields are required' });
  }

  try {
    const record = await ImtRecord.findOneAndUpdate(
      { phone: req.params.phone },
      {
        name:   String(name).trim(),
        height: Number(height),
        weight: Number(weight),
      },
      {
        new: true,          // return the updated document, not the original
        runValidators: true, // apply schema validators on update
      }
    );

    if (!record) return res.status(404).json({ error: 'Record not found' });
    res.json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
