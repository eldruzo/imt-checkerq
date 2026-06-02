/**
 * @fileoverview MongoDB connection and Mongoose model definition for IMT records.
 * Exports the {@link connectDB} function and the {@link ImtRecord} model.
 * @module backend/database
 */

const mongoose = require('mongoose');

/** MongoDB connection URI — override with the MONGO_URI environment variable. */
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/imt-checker';

/**
 * Mongoose schema for a single IMT measurement record.
 *
 * Fields:
 * - `phone`      — unique identifier supplied by the user (e.g. "081234567890")
 * - `name`       — full name of the person being measured
 * - `height`     — body height in centimetres
 * - `weight`     — body weight in kilograms
 * - `created_at` — automatically set when the document is first inserted
 * - `updated_at` — automatically updated on every save / findOneAndUpdate
 */
const imtSchema = new mongoose.Schema(
  {
    /** @type {string} Mobile phone number, used as the natural unique key. */
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      unique: true,
      trim: true,
    },

    /** @type {string} Full name of the person being measured. */
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
    },

    /** @type {number} Body height in centimetres (cm). */
    height: {
      type: Number,
      required: [true, 'Height is required'],
      min: [1, 'Height must be a positive number'],
    },

    /** @type {number} Body weight in kilograms (kg). */
    weight: {
      type: Number,
      required: [true, 'Weight is required'],
      min: [1, 'Weight must be a positive number'],
    },
  },
  {
    /**
     * Mongoose managed timestamp fields.
     * Maps Mongoose's internal `createdAt`/`updatedAt` to the snake_case
     * names expected by the frontend and the original SQLite schema.
     */
    timestamps: {
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
  }
);

/**
 * Custom `toJSON` transform so that every serialised document:
 * - exposes `id` (string) instead of the internal `_id` (ObjectId)
 * - strips the internal `__v` version key
 *
 * This keeps the REST response shape consistent regardless of the underlying
 * database driver and avoids leaking Mongoose internals to the frontend.
 */
imtSchema.set('toJSON', {
  virtuals: true,
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

/**
 * Mongoose model for the `imt_records` collection.
 * Use this model to perform all CRUD operations on IMT data.
 *
 * @type {mongoose.Model<import('mongoose').Document>}
 */
const ImtRecord = mongoose.model('ImtRecord', imtSchema);

/**
 * Establishes a connection to MongoDB using {@link MONGO_URI}.
 * Should be called once at application startup (in `server.js`) before
 * the HTTP server begins accepting requests.
 *
 * @async
 * @returns {Promise<void>} Resolves when the connection is ready.
 * @throws {Error} Re-throws any Mongoose connection error so the caller
 *   can decide whether to abort the process.
 */
async function connectDB() {
  await mongoose.connect(MONGO_URI);
  console.log(`Connected to MongoDB → ${MONGO_URI}`);
}

module.exports = { connectDB, ImtRecord };
