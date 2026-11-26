import { useState } from 'react';

export default function AdminSettings() {
  const [siteName, setSiteName] = useState('Dari.ma');
  const [commission, setCommission] = useState('10');
  const [supportEmail, setSupportEmail] = useState('support@dari.ma');
  const [saved, setSaved] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    setSaved('Paramètres de la plateforme enregistrés.');
  };

  return (
    <div className="owner-box">
      <div className="owner-box-head">
        <h2 className="owner-box-title">Paramètres de la Plateforme</h2>
      </div>

      <form onSubmit={handleSave} className="owner-profile-form">
        <div>
          <label className="dari-modal-label">Nom de la plateforme</label>
          <input
            type="text"
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            className="dari-modal-input"
            style={{ width: '100%', marginTop: '4px' }}
          />
        </div>

        <div>
          <label className="dari-modal-label">Commission (%)</label>
          <input
            type="number"
            value={commission}
            onChange={(e) => setCommission(e.target.value)}
            className="dari-modal-input"
            style={{ width: '100%', marginTop: '4px' }}
          />
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <label className="dari-modal-label">Email de contact</label>
          <input
            type="email"
            value={supportEmail}
            onChange={(e) => setSupportEmail(e.target.value)}
            className="dari-modal-input"
            style={{ width: '100%', marginTop: '4px' }}
          />
        </div>

        <div style={{ gridColumn: '1 / -1' }}>
          <button type="submit" className="dari-login-btn">
            Enregistrer les paramètres
          </button>
          {saved && <div className="booking-ok">{saved}</div>}
        </div>
      </form>
    </div>
  );
}