/**
 * @fileoverview Centralised runtime config derived from Vite environment variables.
 * Override values by editing `frontend/.env` — never hard-code URLs or secrets here.
 * @module config
 */

/**
 * Fully-qualified base URL for all IMT API requests.
 * Falls back to localhost so the dev server works out-of-the-box
 * when `frontend/.env` is missing.
 *
 * @constant {string}
 */
export const API = `${import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3001'}/api/imt`;
