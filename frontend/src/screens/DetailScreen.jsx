/**
 * @fileoverview DetailScreen — Screen 2b "Data IMT {phone}".
 * Fetches and displays a single IMT record with a live-calculated status badge.
 * @module screens/DetailScreen
 */

import { useState, useEffect } from 'react';
import { API } from '../config';

/**
 * Calculates the Body Mass Index from raw measurements.
 *
 * @param {number} weight - Body weight in kilograms.
 * @param {number} height - Body height in centimetres.
 * @returns {number} IMT value (kg/m²).
 */
function calcIMT(weight, height) {
  const heightMetres = height / 100;
  return weight / (heightMetres * heightMetres);
}

/**
 * Maps an IMT value to its WHO classification label and badge CSS class.
 *
 * @param {number} imt - The calculated IMT value.
 * @returns {{ label: string, cls: string }} Classification label and Tailwind-style class.
 */
function getCategory(imt) {
  if (imt < 17)   return { label: 'Sangat Kurus', cls: 'badge-danger'  };
  if (imt < 18.5) return { label: 'Kurus',        cls: 'badge-warning' };
  if (imt <= 25)  return { label: 'Normal',        cls: 'badge-success' };
  if (imt <= 27)  return { label: 'Gemuk',         cls: 'badge-warning' };
  return                  { label: 'Obesitas',     cls: 'badge-danger'  };
}

/**
 * Loading / error shell shared by the early-return branches below.
 *
 * @param {Object} props
 * @param {string} [props.message]
 * @param {boolean} [props.isError]
 * @returns {JSX.Element}
 */
function StatusShell({ message = 'Memuat data...', isError = false }) {
  return (
    <div className="app-shell screen-fade">
      <div className="top-bar">
        <div className="top-bar-brand">
          <span className="app-name">IMT Checker</span>
          <span className="screen-label">Detail</span>
        </div>
      </div>
      <div className="card">
        <p style={{ color: isError ? 'var(--danger)' : 'var(--text-secondary)', fontSize: '0.9rem' }}>
          {message}
        </p>
      </div>
    </div>
  );
}

/**
 * Detail view for a single IMT record (Screen 2b).
 *
 * @component
 * @param {Object}   props
 * @param {string}   props.phone      - Phone number used to fetch the record.
 * @param {Function} props.onNavigate - App-level navigation callback.
 * @returns {JSX.Element}
 */
export default function DetailScreen({ phone, onNavigate }) {
  const [record, setRecord] = useState(null);
  const [error, setError]   = useState('');

  useEffect(() => {
    fetch(`${API}/${encodeURIComponent(phone)}`)
      .then((r) => {
        if (!r.ok) throw new Error('Record not found');
        return r.json();
      })
      .then(setRecord)
      .catch((err) => setError(err.message || 'Gagal memuat data.'));
  }, [phone]);

  if (error)   return <StatusShell message={error} isError />;
  if (!record) return <StatusShell />;

  const imt = calcIMT(record.weight, record.height);
  const cat = getCategory(imt);

  return (
    <div className="app-shell screen-fade">
      <div className="top-bar">
        <div className="top-bar-brand">
          <span className="app-name">IMT Checker</span>
          <span className="screen-label">Detail Data</span>
        </div>
      </div>

      <div className="card">
        <h1 className="card-title">Data IMT</h1>
        <p className="card-subtitle" style={{ marginBottom: 20 }}>
          <span style={{ fontFamily: 'Plus Jakarta Sans', fontWeight: 700, color: 'var(--primary)' }}>
            {record.phone}
          </span>
        </p>

        <div className="detail-list">
          <div className="detail-row">
            <span className="dl-label">Nomor HP</span>
            <span className="dl-value">{record.phone}</span>
          </div>
          <div className="detail-row">
            <span className="dl-label">Nama</span>
            <span className="dl-value">{record.name}</span>
          </div>
          <div className="detail-row">
            <span className="dl-label">Tinggi Badan</span>
            <span className="dl-value">{record.height} cm</span>
          </div>
          <div className="detail-row">
            <span className="dl-label">Berat Badan</span>
            <span className="dl-value">{record.weight} kg</span>
          </div>
          <div className="detail-row">
            <span className="dl-label">Status IMT</span>
            <span className={`imt-badge ${cat.cls}`}>{cat.label}</span>
          </div>
        </div>

        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-ghost" style={{ flex: 1, marginTop: 0 }}
            onClick={() => onNavigate('form')}>
            Kembali
          </button>
          <button className="btn btn-primary" style={{ flex: 1 }}
            onClick={() => onNavigate('edit', { phone: record.phone })}>
            Edit Data
          </button>
        </div>
      </div>
    </div>
  );
}
