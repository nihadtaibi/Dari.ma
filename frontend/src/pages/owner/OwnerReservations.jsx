import { useEffect, useMemo, useState } from 'react';
import { PROPERTY_IMAGES } from '../../api/config';

const STATUS_META = {
  confirmed: {
    label: 'Confirmée',
    bg: '#dcfce7',
    color: '#15803d',
    filterKey: 'confirmed',
  },
  pending: {
    label: 'En attente',
    bg: '#ffedd5',
    color: '#c2410c',
    filterKey: 'pending',
  },
  active: {
    label: 'En cours',
    bg: '#e0e7ff',
    color: '#4338ca',
    filterKey: 'in_progress',
  },
  in_progress: {
    label: 'En cours',
    bg: '#e0e7ff',
    color: '#4338ca',
    filterKey: 'in_progress',
  },
  completed: {
    label: 'Terminée',
    bg: '#f3e8ff',
    color: '#6b21a8',
    filterKey: 'completed',
  },
  cancelled: {
    label: 'Annulée',
    bg: '#fee2e2',
    color: '#b91c1c',
    filterKey: 'cancelled',
  },
};

const normalizeStatus = (raw) => {
  const s = String(raw || 'pending').toLowerCase().trim();
  if (['confirmée', 'confirmee', 'confirmed', 'accepted'].includes(s)) {
    return 'confirmed';
  }
  if (['en attente', 'pending', 'waiting'].includes(s)) {
    return 'pending';
  }
  if (['en cours', 'in_progress', 'in-progress', 'ongoing', 'active'].includes(s)) {
    return 'in_progress';
  }
  if (['terminée', 'terminee', 'completed', 'finished', 'done'].includes(s)) {
    return 'completed';
  }
  if (['annulée', 'annulee', 'cancelled', 'canceled', 'rejected'].includes(s)) {
    return 'cancelled';
  }
  return 'pending';
};

const calculateNights = (startDate, endDate, fallbackNights) => {
  if (typeof fallbackNights === 'number' && fallbackNights > 0) {
    return fallbackNights;
  }
  if (!startDate || !endDate) return 0;
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diff = Math.round((end - start) / (1000 * 60 * 60 * 24));
  return diff > 0 ? diff : 0;
};

const formatDateShort = (dateStr) => {
  if (!dateStr) return '';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return String(dateStr);
  const formatted = d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  return formatted.replace(/\./g, '');
};

export default function OwnerReservations({
  reservations = [],
  onUpdateStatus,
  onSelectReservation,
}) {
  const [items, setItems] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedRes, setSelectedRes] = useState(null);

  useEffect(() => {
    setItems(Array.isArray(reservations) ? reservations : []);
  }, [reservations]);

  const enrichedReservations = useMemo(() => {
    return items.map((res, index) => {
      const statusKey = normalizeStatus(res.status || res.etat);
      const propObj = res.property || res.logement || {};
      const title =
        res.property_title ||
        res.title ||
        propObj.title ||
        'Logement';
      const rawCity =
        res.city ||
        res.ville ||
        propObj.city ||
        propObj.ville ||
        '';
      const locationLabel = rawCity
        ? rawCity.toLowerCase().includes('maroc')
          ? rawCity
          : `${rawCity}, Maroc`
        : '';

      const startRaw =
        res.start_date || res.check_in || res.date_debut || res.dateDebut;
      const endRaw =
        res.end_date || res.check_out || res.date_fin || res.dateFin;
      const nights = calculateNights(
        startRaw,
        endRaw,
        Number(res.nights || res.nuits || 0)
      );

      const dateRangeText =
        startRaw && endRaw
          ? `${formatDateShort(startRaw)} – ${formatDateShort(endRaw)}`
          : res.dates || '';

      const nightlyPrice = Number(
        res.price_per_night || propObj.price_per_night || 0
      );
      const totalPrice = Number(
        res.total_price ??
          res.total ??
          res.amount ??
          (nights > 0 ? nights * nightlyPrice : nightlyPrice)
      );

      const image =
        res.image ||
        (Array.isArray(res.images) && res.images[0]) ||
        propObj.image ||
        (Array.isArray(propObj.images) && propObj.images[0]) ||
        PROPERTY_IMAGES?.[propObj.type || res.type] ||
        PROPERTY_IMAGES?.appartement ||
        '';

      const guestName =
        res.guest_name ||
        res.client_name ||
        res.user?.name ||
        res.client?.name ||
        '';

      return {
        ...res,
        id: res.id ?? `res-${index}`,
        statusKey,
        title,
        locationLabel,
        dateRangeText,
        nights,
        totalPrice,
        image,
        guestName,
      };
    });
  }, [items]);

  const counts = useMemo(() => {
    let inProgress = 0;
    let completed = 0;
    let cancelled = 0;

    for (const r of enrichedReservations) {
      if (r.statusKey === 'in_progress') inProgress += 1;
      else if (r.statusKey === 'completed') completed += 1;
      else if (r.statusKey === 'cancelled') cancelled += 1;
    }

    return {
      all: enrichedReservations.length,
      in_progress: inProgress,
      completed,
      cancelled,
    };
  }, [enrichedReservations]);

  const filteredReservations = useMemo(() => {
    if (activeTab === 'all') return enrichedReservations;
    return enrichedReservations.filter((r) => r.statusKey === activeTab);
  }, [enrichedReservations, activeTab]);

  const handleStatusChange = (resId, nextStatusKey) => {
    setItems((prev) =>
      prev.map((item, idx) => {
        const currentId = item.id ?? `res-${idx}`;
        if (currentId !== resId) return item;
        return {
          ...item,
          status: nextStatusKey,
          etat: STATUS_META[nextStatusKey]?.label || nextStatusKey,
        };
      })
    );

    if (selectedRes && selectedRes.id === resId) {
      setSelectedRes((prev) =>
        prev
          ? {
              ...prev,
              status: nextStatusKey,
              statusKey: nextStatusKey,
            }
          : null
      );
    }

    if (onUpdateStatus) {
      onUpdateStatus(resId, nextStatusKey);
    }
  };

  const tabs = [
    { key: 'all', label: `Toutes (${counts.all})` },
    { key: 'in_progress', label: `En cours (${counts.in_progress})` },
    { key: 'completed', label: `Terminées (${counts.completed})` },
    { key: 'cancelled', label: `Annulées (${counts.cancelled})` },
  ];

  return (
    <div>
      <div style={{ marginBottom: '20px' }}>
        <h1
          style={{
            fontSize: '26px',
            fontWeight: 700,
            color: '#1e1b4b',
            lineHeight: 1.2,
            letterSpacing: '-0.015em',
            margin: 0,
          }}
        >
          Mes Réservations
        </h1>
        <p
          style={{
            fontSize: '14.5px',
            fontWeight: 500,
            color: '#5b21b6',
            marginTop: '5px',
            marginBottom: 0,
          }}
        >
          Suivez toutes vos réservations
        </p>
      </div>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '10px',
          marginBottom: '22px',
        }}
      >
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              style={{
                padding: '9px 16px',
                borderRadius: '10px',
                border: isSelected ? 'none' : '1px solid #eceaf6',
                background: isSelected ? '#5b21b6' : '#f4f4f6',
                color: isSelected ? '#ffffff' : '#52525b',
                fontSize: '13.5px',
                fontWeight: 600,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {filteredReservations.length === 0 ? (
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #eceaf6',
            borderRadius: '16px',
            padding: '28px',
            textAlign: 'center',
            color: '#71717a',
            fontSize: '14.5px',
          }}
        >
          Aucune réservation dans cette catégorie pour le moment.
        </div>
      ) : (
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
          }}
        >
          {filteredReservations.map((res) => {
            const meta = STATUS_META[res.statusKey] || STATUS_META.pending;
            const formattedPrice = `${Number(res.totalPrice || 0)
              .toLocaleString('fr-FR')
              .replace(/\u202f/g, ' ')} DH`;

            return (
              <div
                key={res.id}
                style={{
                  background: '#ffffff',
                  border: '1px solid #eceaf6',
                  borderRadius: '16px',
                  padding: '14px 18px',
                  boxShadow: '0 3px 12px rgba(24, 24, 27, 0.03)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: '18px',
                  flexWrap: 'wrap',
                }}
              >
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    minWidth: '260px',
                    flex: '1 1 360px',
                  }}
                >
                  <div
                    style={{
                      width: '124px',
                      height: '82px',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      background: '#f4f4f5',
                      flexShrink: 0,
                    }}
                  >
                    {res.image && (
                      <img
                        src={res.image}
                        alt={res.title}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    )}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '5px',
                      minWidth: 0,
                    }}
                  >
                    <h2
                      style={{
                        fontSize: '16px',
                        fontWeight: 700,
                        color: '#18181b',
                        margin: 0,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {res.title}
                    </h2>

                    {res.locationLabel && (
                      <div
                        style={{
                          fontSize: '13px',
                          color: '#71717a',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#5b21b6"
                          strokeWidth="2.2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          style={{ flexShrink: 0 }}
                        >
                          <path d="M12 21s-6-5.35-6-10a6 6 0 0 1 12 0c0 4.65-6 10-6 10z" />
                          <circle cx="12" cy="11" r="2.2" />
                        </svg>
                        <span>{res.locationLabel}</span>
                      </div>
                    )}

                    {(res.dateRangeText || res.nights > 0) && (
                      <div
                        style={{
                          fontSize: '13px',
                          color: '#71717a',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          flexWrap: 'wrap',
                        }}
                      >
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="#5b21b6"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                          style={{ flexShrink: 0 }}
                        >
                          <rect x="3" y="4" width="18" height="18" rx="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        <span>
                          {res.dateRangeText}
                          {res.dateRangeText && res.nights > 0 ? ' · ' : ''}
                          {res.nights > 0
                            ? `${res.nights} nuit${res.nights > 1 ? 's' : ''}`
                            : ''}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '18px',
                    flexWrap: 'wrap',
                  }}
                >
                  <div
                    style={{
                      fontSize: '16px',
                      fontWeight: 700,
                      color: '#18181b',
                      minWidth: '92px',
                      textAlign: 'right',
                    }}
                  >
                    {formattedPrice}
                  </div>

                  <span
                    style={{
                      background: meta.bg,
                      color: meta.color,
                      fontSize: '12.5px',
                      fontWeight: 700,
                      padding: '5px 12px',
                      borderRadius: '999px',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {meta.label}
                  </span>

                  <button
                    type="button"
                    onClick={() => {
                      setSelectedRes(res);
                      if (onSelectReservation) onSelectReservation(res);
                    }}
                    style={{
                      background: '#5b21b6',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '9px 15px',
                      fontSize: '13px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    Voir détails
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {selectedRes && (
        <div
          onClick={() => setSelectedRes(null)}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(24, 24, 27, 0.45)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            zIndex: 999,
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '470px',
              background: '#ffffff',
              borderRadius: '18px',
              padding: '22px',
              border: '1px solid #eceaf6',
              boxShadow: '0 14px 36px rgba(24, 24, 27, 0.18)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '14px',
              }}
            >
              <h3
                style={{
                  fontSize: '17px',
                  fontWeight: 700,
                  color: '#1e1b4b',
                  margin: 0,
                }}
              >
                Détails de la réservation
              </h3>
              <button
                type="button"
                onClick={() => setSelectedRes(null)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  fontSize: '18px',
                  color: '#71717a',
                  cursor: 'pointer',
                }}
              >
                ×
              </button>
            </div>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                fontSize: '14px',
                color: '#3f3f46',
              }}
            >
              <div>
                <strong style={{ color: '#18181b' }}>Logement :</strong>{' '}
                {selectedRes.title}
              </div>
              {selectedRes.locationLabel && (
                <div>
                  <strong style={{ color: '#18181b' }}>Localisation :</strong>{' '}
                  {selectedRes.locationLabel}
                </div>
              )}
              {selectedRes.guestName && (
                <div>
                  <strong style={{ color: '#18181b' }}>Voyageur :</strong>{' '}
                  {selectedRes.guestName}
                </div>
              )}
              {(selectedRes.dateRangeText || selectedRes.nights > 0) && (
                <div>
                  <strong style={{ color: '#18181b' }}>Période :</strong>{' '}
                  {selectedRes.dateRangeText}
                  {selectedRes.nights > 0
                    ? ` (${selectedRes.nights} nuit${selectedRes.nights > 1 ? 's' : ''})`
                    : ''}
                </div>
              )}
              <div>
                <strong style={{ color: '#18181b' }}>Montant total :</strong>{' '}
                {Number(selectedRes.totalPrice || 0)
                  .toLocaleString('fr-FR')
                  .replace(/\u202f/g, ' ')}{' '}
                DH
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                justifyContent: 'flex-end',
                gap: '8px',
                marginTop: '18px',
              }}
            >
              {selectedRes.statusKey !== 'confirmed' && (
                <button
                  type="button"
                  onClick={() => handleStatusChange(selectedRes.id, 'confirmed')}
                  style={{
                    background: '#16a34a',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '8px 13px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Confirmer
                </button>
              )}

              {selectedRes.statusKey !== 'completed' && (
                <button
                  type="button"
                  onClick={() => handleStatusChange(selectedRes.id, 'completed')}
                  style={{
                    background: '#f3e8ff',
                    color: '#6b21a8',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '8px 13px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Marquer terminée
                </button>
              )}

              {selectedRes.statusKey !== 'cancelled' && (
                <button
                  type="button"
                  onClick={() => handleStatusChange(selectedRes.id, 'cancelled')}
                  style={{
                    background: '#fef2f2',
                    color: '#dc2626',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '8px 13px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Annuler
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}