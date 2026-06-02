/**
 * @fileoverview EditScreen — Screen 2c "Edit Perhitungan IMT {phone}".
 * Pre-fills the form from the existing record, then PUTs the changes and
 * navigates to ResultScreen on success.
 * @module screens/EditScreen
 */

import { useState, useEffect } from 'react';
import { API } from '../config';

/**
 * Edit form for an existing IMT record (Screen 2c).
 * The `phone` field is read-only because it is the natural key used in the
 * PUT route — changing it would require a delete + re-insert.
 *
 * @component
 * @param {Object}   props
 * @param {string}   props.phone      - Phone number identifying the record to edit.
 * @param {Function} props.onNavigate - App-level navigation callback.
 * @returns {JSX.Element}
 */
export default function EditScreen({ phone, onNavigate }) {
  const [form, setForm]       = useState({ name: '', height: '', weight: '' });
  const [errors, setErrors]   = useState({});
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    fetch(`${API}/${encodeURIComponent(phone)}`)
      .then((r) => r.json())
      .then((data) => {
        setForm({ name: data.name, height: String(data.height), weight: String(data.weight) });
        setFetching(false);
      })
      .catch(() => setFetching(false));
  }, [phone]);

  /**
   * Returns a generic `onChange` handler for a single form field.
   *
   * @param {'name'|'height'|'weight'} field
   * @returns {Function} `(e: React.ChangeEvent) => void`
   */
  const set = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  /**
   * Validates the three editable fields.
   *
   * @returns {Object<string,string>} Field-to-error map; empty when valid.
   */
  function validate() {
    const errs = {};
    if (!form.name.trim()) errs.name = 'Nama wajib diisi';

    if (!form.height) {
      errs.height = 'Tinggi badan wajib diisi';
    } else if (isNaN(form.height) || Number(form.height) <= 0) {
      errs.height = 'Tinggi badan harus berupa angka positif';
    }

    if (!form.weight) {
      errs.weight = 'Berat badan wajib diisi';
    } else if (isNaN(form.weight) || Number(form.weight) <= 0) {
      errs.weight = 'Berat badan harus berupa angka positif';
    }

    return errs;
  }

  /**
   * Handles the "Hitung" button: validates, then PUTs the updated data.
   * Navigates to ResultScreen on success.
   *
   * @async
   * @returns {Promise<void>}
   */
  async function handleHitung() {
    const errs = validate();
    if (Object.keys(errs).length > 0) { setErrors(errs); return; }
    setErrors({});
    setLoading(true);

    try {
      const res = await fetch(`${API}/${encodeURIComponent(phone)}`, {
        method:  'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name:   form.name.trim(),
          height: Number(form.height),
          weight: Number(form.weight),
        }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      onNavigate('result', { record: data });
    } catch (err) {
      setErrors({ api: err.message || 'Terjadi kesalahan, coba lagi.' });
    } finally {
      setLoading(false);
    }
  }

  if (fetching) {
    return (
      <div className="app-shell screen-fade">
        <div className="top-bar">
          <div className="top-bar-brand">
            <span className="app-name">IMT Checker</span>
            <span className="screen-label">Edit</span>
          </div>
        </div>
        <div className="card">
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Memuat data...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="app-shell screen-fade">
      <div className="top-bar">
        <div className="top-bar-brand">
          <span className="app-name">IMT Checker</span>
          <span className="screen-label">Edit Data</span>
        </div>
      </div>

      <div className="card">
        <h1 className="card-title">Edit Perhitungan IMT</h1>
        <p className="card-subtitle">
          Nomor HP: <strong style={{ color: 'var(--primary)' }}>{phone}</strong>
        </p>

        <div className="form-group">
          <label className="form-label">Nomor HP</label>
          {/* Read-only — phone is the natural DB key; changing it requires delete + re-insert */}
          <input className="form-input" type="tel" value={phone} readOnly />
        </div>

        <div className="form-group">
          <label className="form-label">Nama Lengkap</label>
          <input className="form-input" type="text" placeholder="Masukkan nama Anda"
            value={form.name} onChange={set('name')} />
          {errors.name && <span className="error-text">{errors.name}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Tinggi Badan</label>
          <input className="form-input" type="number" placeholder="Contoh: 170"
            min="1" value={form.height} onChange={set('height')} />
          <span className="input-hint">dalam satuan cm</span>
          {errors.height && <span className="error-text">{errors.height}</span>}
        </div>

        <div className="form-group">
          <label className="form-label">Berat Badan</label>
          <input className="form-input" type="number" placeholder="Contoh: 65"
            min="1" value={form.weight} onChange={set('weight')} />
          <span className="input-hint">dalam satuan kg</span>
          {errors.weight && <span className="error-text">{errors.weight}</span>}
        </div>

        {errors.api && (
          <div style={{ background: '#FEE2E2', color: '#B91C1C', borderRadius: 8,
            padding: '10px 14px', fontSize: '0.85rem', marginBottom: 12 }}>
            {errors.api}
          </div>
        )}

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" style={{ flex: 1, marginTop: 0 }}
            onClick={() => onNavigate('detail', { phone })}>
            Batal
          </button>
          <button className="btn btn-primary" style={{ flex: 1 }}
            onClick={handleHitung} disabled={loading}>
            {loading ? 'Menyimpan...' : 'Hitung'}
          </button>
        </div>
      </div>
    </div>
  );
}
