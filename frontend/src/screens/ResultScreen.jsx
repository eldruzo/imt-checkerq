/**
 * @fileoverview ResultScreen — Screen 4 "Hasil Perhitungan IMT {phone}".
 * Displays the calculated IMT value, its WHO classification, and a legend
 * that highlights the user's current category.
 * @module screens/ResultScreen
 */

/**
 * Ordered WHO IMT classification table.
 * The ranges use half-open intervals `[min, max)` so that boundary values
 * (e.g. exactly 18.5 or 25) land in the correct bucket.
 *
 * @type {Array<{range:string, label:string, cls:string, min:number, max:number}>}
 */
const CLASSIFICATIONS = [
  { range: '< 17',       label: 'Sangat Kurus', cls: 'badge-danger',  min: -Infinity, max: 17     },
  { range: '17 – 18.4',  label: 'Kurus',        cls: 'badge-warning', min: 17,        max: 18.5   },
  { range: '18.5 – 25',  label: 'Normal',       cls: 'badge-success', min: 18.5,      max: 25.01  },
  { range: '25.1 – 27',  label: 'Gemuk',        cls: 'badge-warning', min: 25.01,     max: 27.01  },
  { range: '> 27',       label: 'Obesitas',     cls: 'badge-danger',  min: 27.01,     max: Infinity },
];

/**
 * Badge class → result-box gradient. Keeps the hero card visually consistent
 * with the badge colour rather than always showing sky blue.
 *
 * @type {Object<string,string>}
 */
const BOX_GRADIENT = {
  'badge-success': 'linear-gradient(135deg, #22C55E 0%, #16A34A 100%)',
  'badge-warning': 'linear-gradient(135deg, #F59E0B 0%, #D97706 100%)',
  'badge-danger':  'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
};

/**
 * Calculates the Body Mass Index.
 *
 * @param {number} weight - Body weight in kilograms.
 * @param {number} height - Body height in centimetres.
 * @returns {number} IMT value (kg/m²).
 */
function calcIMT(weight, height) {
  const h = height / 100;
  return weight / (h * h);
}

/**
 * Returns the matching classification entry for an IMT value.
 * Falls back to the last entry (Obesitas) if nothing matches — which should
 * never happen given the Infinity bounds, but guards against floating-point edge cases.
 *
 * @param {number} imt
 * @returns {typeof CLASSIFICATIONS[number]}
 */
function getCategory(imt) {
  return CLASSIFICATIONS.find((c) => imt >= c.min && imt < c.max) ?? CLASSIFICATIONS.at(-1);
}

/**
 * Result screen showing the computed IMT and its classification (Screen 4).
 *
 * @component
 * @param {Object} props
 * @param {{ phone:string, name:string, height:number, weight:number }} props.record
 *   The IMT record returned by the API after a POST or PUT.
 * @param {Function} props.onNavigate - App-level navigation callback.
 * @returns {JSX.Element}
 */
export default function ResultScreen({ record, onNavigate }) {
  const imt = calcIMT(record.weight, record.height);
  const cat = getCategory(imt);

  return (
    <div className="app-shell screen-fade">
      <div className="top-bar">
        <div className="top-bar-brand">
          <span className="app-name">IMT Checker</span>
          <span className="screen-label">Hasil</span>
        </div>
      </div>

      <div className="card">
        <h1 className="card-title">Hasil Perhitungan IMT</h1>
        <p className="card-subtitle">
          Nomor HP:{' '}
          <strong style={{ color: 'var(--primary)' }}>{record.phone}</strong>
        </p>

        <div className="result-imt-box" style={{ background: BOX_GRADIENT[cat.cls] }}>
          <div className="result-imt-value">{imt.toFixed(1)}</div>
          <div className="result-imt-label">Indeks Massa Tubuh · {cat.label}</div>
        </div>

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
            <span className="dl-label">Kesimpulan IMT</span>
            <span className={`imt-badge ${cat.cls}`}>{cat.label}</span>
          </div>
        </div>

        <div className="legend">
          <div className="legend-title">Klasifikasi IMT</div>
          {CLASSIFICATIONS.map((c) => (
            <div
              key={c.label}
              className={`legend-row${cat.label === c.label ? ' active' : ''}`}
            >
              <span className="legend-range">{c.range}</span>
              <span className={`imt-badge ${c.cls}`}
                style={{ fontSize: '0.75rem', padding: '3px 10px' }}>
                {c.label}
              </span>
            </div>
          ))}
        </div>

        <button className="btn btn-primary" style={{ marginTop: 20 }}
          onClick={() => onNavigate('form')}>
          Kembali ke Beranda
        </button>
      </div>
    </div>
  );
}
