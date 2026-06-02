/**
 * @fileoverview ListScreen — Screen 3 "IMT List".
 * Fetches all records from the API and renders them in a table.
 * Each row has a "Lihat" button that navigates to DetailScreen.
 * @module screens/ListScreen
 */

import { useState, useEffect } from 'react';
import { API } from '../config';

/**
 * Full list of IMT records (Screen 3).
 *
 * @component
 * @param {Object}   props
 * @param {Function} props.onNavigate - App-level navigation callback.
 * @returns {JSX.Element}
 */
export default function ListScreen({ onNavigate }) {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');

  useEffect(() => {
    fetch(API)
      .then((r) => {
        if (!r.ok) throw new Error('Gagal memuat data.');
        return r.json();
      })
      .then((data) => { setRecords(data); setLoading(false); })
      .catch((err) => { setError(err.message); setLoading(false); });
  }, []);

  return (
    <div className="app-shell screen-fade">
      <div className="top-bar">
        <div className="top-bar-brand">
          <span className="app-name">IMT Checker</span>
          <span className="screen-label">Daftar Data</span>
        </div>
        <button className="btn btn-outline btn-sm" onClick={() => onNavigate('form')}>
          Kembali
        </button>
      </div>

      <div className="card">
        <h1 className="card-title">IMT List</h1>
        <p className="card-subtitle">Semua data pengukuran IMT yang tersimpan.</p>

        {loading && (
          <p style={{ color: 'var(--text-secondary)', fontSize: '0.9rem' }}>Memuat data...</p>
        )}

        {error && (
          <p style={{ color: 'var(--danger)', fontSize: '0.9rem' }}>{error}</p>
        )}

        {!loading && !error && records.length === 0 && (
          <div className="empty-state">
            <div style={{ fontSize: '2rem', marginBottom: 10 }}>📋</div>
            <p>Belum ada data IMT tersimpan.</p>
          </div>
        )}

        {!loading && !error && records.length > 0 && (
          <div style={{ overflowX: 'auto' }}>
            <table className="imt-table">
              <thead>
                <tr>
                  <th>No</th>
                  <th>Nomor HP</th>
                  <th>Nama</th>
                  <th>Aksi</th>
                </tr>
              </thead>
              <tbody>
                {records.map((r, i) => (
                  /* phone is unique so it's a stable React key */
                  <tr key={r.phone}>
                    <td style={{ color: 'var(--text-secondary)', width: 36 }}>{i + 1}</td>
                    <td style={{ fontFamily: 'Plus Jakarta Sans', fontWeight: 600 }}>{r.phone}</td>
                    <td style={{ color: 'var(--text-secondary)' }}>{r.name}</td>
                    <td>
                      <button
                        className="btn btn-outline btn-sm"
                        onClick={() => onNavigate('detail', { phone: r.phone })}
                      >
                        Lihat
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
