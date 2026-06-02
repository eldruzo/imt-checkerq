/**
 * @fileoverview Duplicate-phone warning modal (Screen 2).
 * Shown when the user enters a phone number that already has an IMT record.
 * @module components/Popup
 */

/**
 * @component
 * @param {Object}   props
 * @param {string}   props.phone   - The duplicate phone number shown in the message.
 * @param {Function} props.onLihat - Called when the user clicks "Lihat" (navigate to detail).
 * @param {Function} props.onTutup - Called when the user clicks "Tutup" or the backdrop.
 * @returns {JSX.Element}
 */
export default function Popup({ phone, onLihat, onTutup }) {
  /**
   * Dismiss when clicking the backdrop but not an element inside the card.
   *
   * @param {React.MouseEvent<HTMLDivElement>} e
   */
  function handleOverlayClick(e) {
    if (e.target === e.currentTarget) onTutup();
  }

  return (
    <div className="popup-overlay" onClick={handleOverlayClick}>
      <div className="popup-card">
        <div className="popup-icon">⚠️</div>
        <p className="popup-title">Nomor HP sudah terdaftar!</p>
        <p className="popup-subtitle">
          Nomor <strong>{phone}</strong> sudah memiliki data IMT.
          Klik <em>Lihat</em> untuk melihat dan mengubah data Anda.
        </p>
        <div className="popup-actions">
          <button
            className="btn btn-ghost btn-sm"
            style={{ flex: 1, padding: '11px 20px', fontSize: '0.9rem', marginTop: 0 }}
            onClick={onTutup}
          >
            Tutup
          </button>
          <button
            className="btn btn-primary btn-sm"
            style={{ flex: 1, padding: '11px 20px', fontSize: '0.9rem', marginTop: 0 }}
            onClick={onLihat}
          >
            Lihat
          </button>
        </div>
      </div>
    </div>
  );
}
