import { useState } from 'react';

export default function OwnerProfile({ user }) {
  const [fullName, setFullName] = useState(user?.name || 'Youssef El Amrani');
  const [emailVal, setEmailVal] = useState(
    user?.email || 'youssef@exemple.com'
  );
  const [phone, setPhone] = useState('+212 6 12 34 56 78');
  const [city, setCity] = useState('Marrakech');
  const [savedMsg, setSavedMsg] = useState('');

  const handleSave = (e) => {
    e.preventDefault();
    setSavedMsg('Modifications enregistrées avec succès.');
  };

  return (
    <div>
      <div className="owner-greet-row">
        <div>
          <h1 className="owner-greet">Mon Profil</h1>
          <p className="owner-sub">Gérez vos informations personnelles</p>
        </div>
      </div>

      <div className="owner-profile-grid">
        <div className="owner-box owner-profile-card">
          <img
            src="https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=240&q=80"
            alt={fullName}
            className="owner-avatar-lg"
          />
          <div className="host-name">{fullName}</div>
          <div className="host-sub">Propriétaire</div>
          <span className="owner-verified-badge">✓ Vérifié</span>
        </div>

        <div className="owner-box">
          <div className="detail-tabs">
            <span className="detail-tab-btn detail-tab-active">
              Informations personnelles
            </span>
            <span className="detail-tab-btn">Sécurité</span>
            <span className="detail-tab-btn">Préférences</span>
          </div>

          <form onSubmit={handleSave} className="owner-profile-form">
            <div>
              <label className="dari-modal-label">Nom complet</label>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                className="dari-modal-input"
                style={{ width: '100%', marginTop: '4px' }}
              />
            </div>

            <div>
              <label className="dari-modal-label">Email</label>
              <input
                type="email"
                value={emailVal}
                onChange={(e) => setEmailVal(e.target.value)}
                className="dari-modal-input"
                style={{ width: '100%', marginTop: '4px' }}
              />
            </div>

            <div>
              <label className="dari-modal-label">Téléphone</label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="dari-modal-input"
                style={{ width: '100%', marginTop: '4px' }}
              />
            </div>

            <div>
              <label className="dari-modal-label">Ville</label>
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="dari-modal-input"
                style={{ width: '100%', marginTop: '4px' }}
              />
            </div>

            <div style={{ gridColumn: '1 / -1', marginTop: '6px' }}>
              <button type="submit" className="dari-login-btn">
                Enregistrer les modifications
              </button>
              {savedMsg && <div className="booking-ok">{savedMsg}</div>}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}