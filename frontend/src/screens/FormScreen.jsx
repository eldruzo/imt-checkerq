/**
 * @fileoverview FormScreen — Screen 1 "Cek IMT Anda".
 *
 * Flow on submit:
 *   1. Client-side validation.
 *   2. GET /api/imt/:phone — if 200 the phone already exists → show Popup.
 *   3. Otherwise POST /api/imt and navigate to ResultScreen.
 *
 * @module screens/FormScreen
 */

import { useState } from 'react';
import Popup     from '../components/Popup';
import { API }   from '../config';

/**
 * Main IMT input form (Screen 1).
 *
 * @component
 * @param {Object}   props
 * @param {Function} props.onNavigate - App-level navigation callback `(screen, params?) => void`.
 * @returns {JSX.Element}
 */
export default function FormScreen({ onNavigate }) {
  const [form, setForm]     = useState({ phone: '', name: '', height: '', weight: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [popup, setPopup]   = useState(false);

  /**
   * Returns a generic `onChange` handler that updates one field in `form`.
   *
   * @param {'phone'|'name'|'height'|'weight'} field
   * @returns {Function} `(e: React.ChangeEvent) => void`
   */
  const set = (field) => (e) => setForm((prev) => ({ ...prev, [field]: e.target.value }));

  /**
   * Validates all four fields before the API call.
   *
   * @returns {Object<string,string>} Field-to-error map; empty when valid.
   */
  function validate() {
    const errs = {};
    if (!form.phone.trim()) errs.phone = 'Nomor HP wajib diisi';
    if (!form.name.trim())  errs.name  = 'Nama wajib diisi';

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
   * Handles the "HITUNG" button.
   * Validates → checks for duplicate → creates or shows popup.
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
      const checkRes = await fetch(`${API}/${encodeURIComponent(form.phone.trim())}`);

      if (checkRes.ok) {
        setPopup(true);
        return;
      }

      const postRes = await fetch(API, {
        method:  'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone:  form.phone.trim(),
          name:   form.name.trim(),
          height: Number(form.height),
          weight: Number(form.weight),
        }),
      });

      const data = await postRes.json();
      if (!postRes.ok) throw new Error(data.error);
      onNavigate('result', { record: data });
    } catch (err) {
      setErrors({ api: err.message || 'Terjadi kesalahan, coba lagi.' });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app-shell screen-fade">
      <div className="top-bar">
        <div className="top-bar-brand">
          <span className="app-name">IMT Checker</span>
          <span className="screen-label">Beranda</span>
        </div>
        <button className="btn btn-outline btn-sm" onClick={() => onNavigate('list')}>
          Lihat Data Lain
        </button>
      </div>

      <div className="card">
        <h1 className="card-title">Cek IMT Anda</h1>
        <p className="card-subtitle">
          Masukkan data diri Anda untuk menghitung Indeks Massa Tubuh.
        </p>

        <div className="form-group">
          <label className="form-label">Nomor HP</label>
          <input className="form-input" type="tel" placeholder="Contoh: 081234567890"
            value={form.phone} onChange={set('phone')} />
          {errors.phone && <span className="error-text">{errors.phone}</span>}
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

        <button className="btn btn-primary" onClick={handleHitung} disabled={loading}>
          {loading ? 'Menghitung...' : 'HITUNG'}
        </button>
      </div>

      {popup && (
        <Popup
          phone={form.phone.trim()}
          onLihat={() => { setPopup(false); onNavigate('detail', { phone: form.phone.trim() }); }}
          onTutup={() => setPopup(false)}
        />
      )}
    </div>
  );
}
