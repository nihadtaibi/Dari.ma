import villaBannerImg from '../../assets/villa-banner.jpg';

function HouseStatIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 10.5L12 4L20 10.5V19.5C20 20.0523 19.5523 20.5 19 20.5H5C4.44772 20.5 4 20.0523 4 19.5V10.5Z"
        stroke="#6d28d9"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 20.5V14.5H14.5V20.5"
        stroke="#6d28d9"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CalendarStatIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="4"
        y="5.5"
        width="16"
        height="14.5"
        rx="2.5"
        stroke="#6d28d9"
        strokeWidth="2"
      />
      <path d="M4 10H20" stroke="#6d28d9" strokeWidth="2" />
      <path
        d="M8.5 3.5V7.5M15.5 3.5V7.5"
        stroke="#6d28d9"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function RevenueStatIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M15 4H6C4.89543 4 4 4.89543 4 6V18C4 19.1046 4.89543 20 6 20H18C19.1046 20 20 19.1046 20 18V12"
        stroke="#16a34a"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M20 4L13.5 10.5M20 4H15.5M20 4V8.5"
        stroke="#16a34a"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M11 11.5C11 10.6716 11.6716 10 12.5 10H13.5C14.3284 10 15 10.6716 15 11.5C15 12.3284 14.3284 13 13.5 13H12.5C11.6716 13 11 13.6716 11 14.5C11 15.3284 11.6716 16 12.5 16H13.5C14.3284 16 15 15.3284 15 14.5"
        stroke="#16a34a"
        strokeWidth="1.8"
        strokeLinecap="round"
      />
    </svg>
  );
}

function StarStatIcon({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#eab308" aria-hidden="true">
      <path d="M12 2.8L14.85 8.58L21.23 9.51L16.61 14.01L17.7 20.36L12 17.36L6.3 20.36L7.39 14.01L2.77 9.51L9.15 8.58L12 2.8Z" />
    </svg>
  );
}

export default function OwnerDashboardHome({
  propertiesCount,
  reservationsCount,
  monthlyRevenue,
  averageRating,
  recentReservations = [],
  onGoProperties,
  onGoReservations,
}) {
  const displayListingsCount = Number(propertiesCount) || 0;
  const displayReservationsCount = Number(reservationsCount) || 0;
  const displayRevenue = Number(monthlyRevenue) || 0;
  const displayRating =
    averageRating !== undefined && averageRating !== null ? averageRating : 0;

  const listToShow = Array.isArray(recentReservations)
    ? recentReservations.slice(0, 2)
    : [];

  const formatDateLabel = (req) => {
    if (!req?.check_in && !req?.check_out) return '';
    if (req.check_in && req.check_out && !req.check_out.includes('Déc.')) {
      return `${req.check_in} → ${req.check_out}`;
    }
    return `${req.check_in || ''} – ${req.check_out || ''}`;
  };

  const renderStatusBadge = (status) => {
    const normalized = String(status || '').toLowerCase();
    if (normalized === 'confirmed' || normalized === 'confirmée') {
      return <span className="status-badge status-confirmed">Confirmée</span>;
    }
    if (normalized === 'cancelled' || normalized === 'annulée') {
      return <span className="status-badge status-cancelled">Annulée</span>;
    }
    return <span className="status-badge status-pending">En attente</span>;
  };

  return (
    <div>
      <div className="owner-stats-grid">
        <div className="owner-stat-card">
          <div className="owner-stat-top">
            <span className="owner-stat-icon">
              <HouseStatIcon />
            </span>
          </div>
          <div className="owner-stat-label">Mes logements</div>
          <div className="owner-stat-val">{displayListingsCount}</div>
        </div>

        <div className="owner-stat-card">
          <div className="owner-stat-top">
            <span className="owner-stat-icon">
              <CalendarStatIcon />
            </span>
          </div>
          <div className="owner-stat-label">Réservations en cours</div>
          <div className="owner-stat-val">{displayReservationsCount}</div>
        </div>

        <div className="owner-stat-card">
          <div className="owner-stat-top">
            <span
              className="owner-stat-icon"
              style={{ background: '#dcfce7' }}
            >
              <RevenueStatIcon />
            </span>
          </div>
          <div className="owner-stat-label">Mes revenus</div>
          <div className="owner-stat-val">
            {displayRevenue.toLocaleString('fr-FR').replace(/\u202f/g, ' ')} DH
          </div>
        </div>

        <div className="owner-stat-card">
          <div className="owner-stat-top">
            <span
              className="owner-stat-icon"
              style={{ background: '#fef9c3' }}
            >
              <StarStatIcon size={20} />
            </span>
          </div>
          <div className="owner-stat-label">Avis reçus</div>
          <div
            className="owner-stat-val"
            style={{ display: 'flex', alignItems: 'center', gap: '6px' }}
          >
            <span>{displayRating}</span>
            <StarStatIcon size={18} />
          </div>
        </div>
      </div>

      <div className="owner-bottom-grid">
        <div
          className="owner-banner-card"
          style={{
            height: '545px',
            maxHeight: '545px',
            overflow: 'hidden',
            position: 'relative',
            borderRadius: '18px',
          }}
        >
          <img
            src={villaBannerImg}
            alt="DARI IMMOBILIER Villa"
            className="owner-banner-img"
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              display: 'block',
            }}
          />

          <div
            style={{
              position: 'absolute',
              inset: 0,
              background:
                'linear-gradient(180deg, rgba(76, 29, 149, 0.14) 0%, rgba(76, 29, 149, 0.42) 55%, rgba(67, 20, 140, 0.86) 100%)',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'flex-end',
              padding: '22px 24px',
              color: '#ffffff',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: '40px',
                  fontWeight: 700,
                  lineHeight: 1.18,
                  letterSpacing: '-0.02em',
                  color: '#ffffff',
                  textShadow: '0 2px 10px rgba(0, 0, 0, 0.28)',
                }}
              >
                Bienvenue dans votre espace propriétaire
              </div>

              <div
                style={{
                  fontSize: '16px',
                  fontWeight: 400,
                  lineHeight: 1.4,
                  color: '#f5f3ff',
                  marginTop: '6px',
                  textShadow: '0 1px 6px rgba(0, 0, 0, 0.25)',
                }}
              >
                Gérez vos logements et vos réservations en toute simplicité.
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                marginTop: '14px',
              }}
            >
              <button
                type="button"
                onClick={onGoProperties}
                style={{
                  background: 'rgba(255, 255, 255, 0.22)',
                  backdropFilter: 'blur(8px)',
                  border: '1px solid rgba(255, 255, 255, 0.34)',
                  color: '#ffffff',
                  padding: '8px 14px',
                  borderRadius: '10px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Voir mes annonces →
              </button>
            </div>
          </div>
        </div>

        <div className="owner-box">
          <div className="owner-box-head">
            <h2 className="owner-box-title">Réservations récentes</h2>
            <button
              type="button"
              onClick={onGoReservations}
              className="dari-see-more"
            >
              Voir tout →
            </button>
          </div>

          {listToShow.length === 0 ? (
            <p
              style={{
                color: '#71717a',
                fontSize: '14px',
                padding: '16px 0',
                margin: 0,
              }}
            >
              Aucune réservation récente pour le moment.
            </p>
          ) : (
            listToShow.map((req, index) => (
              <div key={req.id || index} className="owner-req-item">
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    minWidth: 0,
                  }}
                >
                  {req.property?.image && (
                    <img
                      src={req.property.image}
                      alt={req.property?.title || 'Logement'}
                      style={{
                        width: '66px',
                        height: '48px',
                        borderRadius: '8px',
                        objectFit: 'cover',
                        flexShrink: 0,
                      }}
                    />
                  )}
                  <div style={{ minWidth: 0 }}>
                    <div className="owner-req-name">
                      {req.property?.title || `Logement #${req.property_id}`}
                    </div>
                    <div className="owner-req-dates">{formatDateLabel(req)}</div>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '13.5px',
                        color: '#18181b',
                        marginTop: '2px',
                      }}
                    >
                      {Number(req.total_price || 0)
                        .toLocaleString('fr-FR')
                        .replace(/\u202f/g, ' ')}{' '}
                      DH
                    </div>
                  </div>
                </div>

                <div>{renderStatusBadge(req.status)}</div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}