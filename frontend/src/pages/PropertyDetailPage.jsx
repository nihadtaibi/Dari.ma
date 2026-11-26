import { GALLERY_THUMBS } from '../api/config';

export default function PropertyDetailPage({
  property,
  activeImage,
  setActiveImage,
  activeTab,
  setActiveTab,
  rentalMode,
  setRentalMode,
  bookingStart,
  setBookingStart,
  bookingEnd,
  setBookingEnd,
  nightsCount,
  unitPrice,
  estimatedTotal,
  bookingLoading,
  bookingMsg,
  bookingErr,
  onReserve,
  onBack,
  onOpenLogin,
}) {
  if (!property) return null;

  const thumbnails = [
    activeImage || GALLERY_THUMBS[0],
    ...GALLERY_THUMBS.slice(0, 3),
  ];

  return (
    <section className="detail-wrap">
      <button type="button" onClick={onBack} className="detail-back-btn">
        ← Retour aux logements
      </button>

      <div className="detail-grid">
        <div>
          <img
            src={activeImage || GALLERY_THUMBS[0]}
            alt={property.title}
            className="detail-main-img"
          />

          <div className="detail-thumbs">
            {thumbnails.map((thumb, idx) => (
              <img
                key={`${thumb}-${idx}`}
                src={thumb}
                alt={`Aperçu ${idx + 1}`}
                onClick={() => setActiveImage(thumb)}
                className={`detail-thumb-img ${
                  activeImage === thumb ? 'detail-thumb-active' : ''
                }`}
              />
            ))}
          </div>

          <div className="detail-tabs">
            <button
              type="button"
              onClick={() => setActiveTab('description')}
              className={`detail-tab-btn ${
                activeTab === 'description' ? 'detail-tab-active' : ''
              }`}
            >
              Description
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('equipements')}
              className={`detail-tab-btn ${
                activeTab === 'equipements' ? 'detail-tab-active' : ''
              }`}
            >
              Équipements
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('avis')}
              className={`detail-tab-btn ${
                activeTab === 'avis' ? 'detail-tab-active' : ''
              }`}
            >
              Avis (120)
            </button>
          </div>

          <div className="detail-tab-panel">
            {activeTab === 'description' && (
              <p style={{ margin: 0 }}>
                {property.description ||
                  'Profitez d’un séjour confortable dans ce logement bien situé, idéal pour vos déplacements ou vacances.'}
              </p>
            )}
            {activeTab === 'equipements' && (
              <p style={{ margin: 0 }}>
                Wi-Fi haut débit · Climatisation · {property.bedrooms} chambres ·{' '}
                {property.bathrooms} salles de bain · Capacité{' '}
                {property.max_guests} voyageurs
              </p>
            )}
            {activeTab === 'avis' && (
              <p style={{ margin: 0 }}>
                ★ 4.8 / 5 — « Séjour très agréable, accueil chaleureux et emplacement pratique. »
              </p>
            )}
          </div>
        </div>

        <div>
          <h1 className="detail-title">{property.title}</h1>
          <div className="detail-sub-meta">
            <span>★ 4.8 (120 avis)</span>
            <span>
              📍 {property.address || property.city}, {property.city}
            </span>
          </div>

          <div className="detail-price">
            {unitPrice.toLocaleString('fr-FR')} DH <span>/ nuit</span>
          </div>

          <div className="detail-chips">
            <span className="detail-chip">Wi-Fi</span>
            <span className="detail-chip">Climatisation</span>
            <span className="detail-chip">{property.bedrooms} Chambres</span>
            <span className="detail-chip">
              {property.max_guests} Pers. max
            </span>
          </div>

          <p className="detail-short-desc">{property.description}</p>

          <span className="mode-label">Type de location</span>
          <div className="mode-toggle">
            <button
              type="button"
              onClick={() => setRentalMode('daily')}
              className={`mode-btn ${
                rentalMode === 'daily' ? 'mode-btn-active' : ''
              }`}
            >
              Journalier
            </button>
            <button
              type="button"
              onClick={() => setRentalMode('monthly')}
              className={`mode-btn ${
                rentalMode === 'monthly' ? 'mode-btn-active' : ''
              }`}
            >
              Mensuel
            </button>
          </div>

          <form onSubmit={onReserve}>
            <div className="dates-box">
              <div className="dates-box-title">Sélectionnez vos dates</div>
              <div className="dates-row">
                <div className="date-field">
                  <label htmlFor="check-in-input">Arrivée</label>
                  <input
                    id="check-in-input"
                    type="date"
                    value={bookingStart}
                    onChange={(e) => setBookingStart(e.target.value)}
                    required
                  />
                </div>
                <div className="date-field">
                  <label htmlFor="check-out-input">Départ</label>
                  <input
                    id="check-out-input"
                    type="date"
                    value={bookingEnd}
                    onChange={(e) => setBookingEnd(e.target.value)}
                    required
                  />
                </div>
              </div>
            </div>

            <div className="booking-summary">
              <span>
                {rentalMode === 'monthly'
                  ? 'Estimation mensuelle'
                  : `${nightsCount} nuit(s) × ${unitPrice} DH`}
              </span>
              <strong>{estimatedTotal.toLocaleString('fr-FR')} DH</strong>
            </div>

            <button
              type="submit"
              disabled={bookingLoading}
              className="reserve-submit-btn"
            >
              {bookingLoading
                ? 'Réservation en cours...'
                : 'Réserver maintenant →'}
            </button>

            {bookingMsg && <div className="booking-ok">{bookingMsg}</div>}
            {bookingErr && <div className="booking-err">{bookingErr}</div>}
          </form>
        </div>

        <div className="detail-side-col">
          <div className="side-card">
            <img
              src="https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=200&q=80"
              alt="Hôte"
              className="host-avatar"
            />
            <div className="host-name">Salma El Amrani</div>
            <div className="host-sub">Hôte depuis 2021</div>
            <button
              type="button"
              onClick={onOpenLogin}
              className="host-btn"
            >
              ✉ Contacter l’hôte
            </button>
          </div>

          <div className="side-card">
            <div className="global-score">★ 4.8 / 5</div>
            <div className="global-sub">Basé sur 120 avis</div>
            <div className="perks-list">
              <span>✓ Réponse rapide</span>
              <span>✓ Logement propre</span>
              <span>✓ Excellent emplacement</span>
            </div>
          </div>

          <div className="mini-map">📍 {property.city}, Maroc</div>
        </div>
      </div>
    </section>
  );
}