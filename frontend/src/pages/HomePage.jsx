import { useState } from 'react';
import { PROPERTY_IMAGES } from '../api/config';
import heroHomepageImg from '../assets/photohomepage.jpeg';

const HERO_IMAGE = heroHomepageImg;

const formatPriceLabel = (prop) => {
  const rawPrice = Number(prop?.price_per_night ?? prop?.price ?? 0);
  const formattedNum = rawPrice
    .toLocaleString('fr-FR')
    .replace(/\u202f/g, ' ');
  const mode = String(prop?.rental_mode || prop?.unit || '').toLowerCase();

  if (mode.includes('month') || mode.includes('mens') || rawPrice >= 3500) {
    return `${formattedNum} DH / mois`;
  }
  return `${formattedNum} DH / nuit`;
};

const getRatingInfo = (prop) => {
  const rating = prop?.rating ?? prop?.average_rating;
  const reviews = prop?.reviews_count ?? prop?.avis_count;
  if (rating === undefined || rating === null || Number(rating) <= 0) {
    return null;
  }
  const cleanRating = Number(rating).toFixed(1);
  const cleanReviews = Number(reviews || 0);
  return {
    rating: cleanRating,
    reviews: cleanReviews,
  };
};

export default function HomePage({
  properties = [],
  loading = false,
  cityFilter = '',
  setCityFilter,
  typeFilter = '',
  setTypeFilter,
  checkIn = '',
  setCheckIn,
  checkOut = '',
  setCheckOut,
  favorites = [],
  onToggleFavorite,
  onSearch,
  onResetFilters,
  onSelectProperty,
}) {
  const [showDatesPopover, setShowDatesPopover] = useState(false);
  const [showAllListings, setShowAllListings] = useState(false);

  const safeProperties = Array.isArray(properties) ? properties : [];
  const visibleProperties = showAllListings
    ? safeProperties
    : safeProperties.slice(0, 4);

  const datesSummary =
    checkIn && checkOut
      ? `${checkIn} → ${checkOut}`
      : checkIn
      ? `Dès le ${checkIn}`
      : 'Choisir des dates';

  return (
    <main
      id="accueil"
      style={{
        background: '#ffffff',
        minHeight: '70vh',
        width: '100%',
      }}
    >
      {/* Hero Banner Full-Width (من طرف لطرف) */}
      <section
        style={{
          position: 'relative',
          width: '100%',
          borderRadius: 0,
          overflow: 'visible',
          minHeight: '380px',
          backgroundImage: `url(${HERO_IMAGE})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '44px 40px 36px',
          boxShadow: '0 8px 24px rgba(30, 27, 75, 0.08)',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(90deg, rgba(255,255,255,0.92) 0%, rgba(255,255,255,0.72) 52%, rgba(255,255,255,0.18) 100%)',
            pointerEvents: 'none',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            maxWidth: '620px',
          }}
        >
          <h1
            style={{
              fontSize: '44px',
              lineHeight: 1.12,
              fontWeight: 800,
              color: '#111827',
              letterSpacing: '-0.02em',
              margin: 0,
            }}
          >
            Trouvez votre
            <br />
            logement idéal{' '}
            <span style={{ color: '#5b21b6' }}>au Maroc</span>
          </h1>

          <p
            style={{
              fontSize: '15.5px',
              fontWeight: 500,
              color: '#374151',
              marginTop: '12px',
              marginBottom: 0,
              lineHeight: 1.45,
            }}
          >
            Location journalière ou mensuelle,
            <br />
            partout au Maroc.
          </p>
        </div>

        {/* Search Pill Bar */}
        <form
          onSubmit={onSearch}
          style={{
            position: 'relative',
            zIndex: 5,
            width: '100%',
            marginTop: '28px',
            background: '#ffffff',
            borderRadius: '999px',
            padding: '8px 10px 8px 22px',
            boxShadow: '0 12px 28px rgba(17, 24, 39, 0.12)',
            border: '1px solid #f1effa',
            display: 'grid',
            gridTemplateColumns:
              'minmax(0, 1fr) minmax(0, 1fr) minmax(0, 1fr) auto',
            alignItems: 'center',
            gap: '8px',
          }}
        >
          {/* Ville */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              paddingRight: '12px',
              borderRight: '1px solid #eceaf6',
            }}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5b21b6"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0 }}
            >
              <path d="M12 21s-6-5.35-6-10a6 6 0 0 1 12 0c0 4.65-6 10-6 10z" />
              <circle cx="12" cy="11" r="2.2" />
            </svg>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#111827',
                  lineHeight: 1.2,
                }}
              >
                Ville
              </div>
              <select
                value={cityFilter}
                onChange={(e) => setCityFilter && setCityFilter(e.target.value)}
                aria-label="Ville"
                style={{
                  width: '100%',
                  border: 'none',
                  background: 'transparent',
                  fontSize: '12.5px',
                  color: '#6b7280',
                  padding: '2px 0 0',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="">Toutes les villes</option>
                <option value="Marrakech">Marrakech</option>
                <option value="Casablanca">Casablanca</option>
                <option value="Agadir">Agadir</option>
                <option value="Fès">Fès</option>
                <option value="Rabat">Rabat</option>
                <option value="Tanger">Tanger</option>
              </select>
            </div>
          </div>

          {/* Dates */}
          <div
            style={{
              position: 'relative',
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '0 12px',
              borderRight: '1px solid #eceaf6',
            }}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5b21b6"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0 }}
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>

            <button
              type="button"
              onClick={() => setShowDatesPopover((prev) => !prev)}
              style={{
                width: '100%',
                border: 'none',
                background: 'transparent',
                textAlign: 'left',
                padding: 0,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '6px',
              }}
            >
              <div style={{ minWidth: 0 }}>
                <div
                  style={{
                    fontSize: '12px',
                    fontWeight: 700,
                    color: '#111827',
                    lineHeight: 1.2,
                  }}
                >
                  Dates
                </div>
                <div
                  style={{
                    fontSize: '12.5px',
                    color: '#6b7280',
                    marginTop: '2px',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                >
                  {datesSummary}
                </div>
              </div>
              <span style={{ fontSize: '11px', color: '#6b7280' }}>▾</span>
            </button>

            {showDatesPopover && (
              <div
                style={{
                  position: 'absolute',
                  top: 'calc(100% + 12px)',
                  left: 0,
                  minWidth: '270px',
                  background: '#ffffff',
                  border: '1px solid #eceaf6',
                  borderRadius: '14px',
                  padding: '14px',
                  boxShadow: '0 12px 28px rgba(17, 24, 39, 0.14)',
                  zIndex: 30,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px',
                }}
              >
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      color: '#374151',
                      marginBottom: '4px',
                    }}
                  >
                    Arrivée
                  </label>
                  <input
                    type="date"
                    value={checkIn}
                    onChange={(e) => setCheckIn && setCheckIn(e.target.value)}
                    style={{
                      width: '100%',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '6px 8px',
                      fontSize: '12.5px',
                    }}
                  />
                </div>
                <div>
                  <label
                    style={{
                      display: 'block',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      color: '#374151',
                      marginBottom: '4px',
                    }}
                  >
                    Départ
                  </label>
                  <input
                    type="date"
                    value={checkOut}
                    onChange={(e) => setCheckOut && setCheckOut(e.target.value)}
                    style={{
                      width: '100%',
                      border: '1px solid #e5e7eb',
                      borderRadius: '8px',
                      padding: '6px 8px',
                      fontSize: '12.5px',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                  <button
                    type="button"
                    onClick={() => setShowDatesPopover(false)}
                    style={{
                      background: '#5b21b6',
                      color: '#ffffff',
                      border: 'none',
                      borderRadius: '8px',
                      padding: '6px 12px',
                      fontSize: '12px',
                      fontWeight: 600,
                      cursor: 'pointer',
                    }}
                  >
                    Valider
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Type */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '0 12px',
            }}
          >
            <svg
              width="17"
              height="17"
              viewBox="0 0 24 24"
              fill="none"
              stroke="#5b21b6"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              style={{ flexShrink: 0 }}
            >
              <path d="M3 10.5L12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1v-9.5z" />
            </svg>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div
                style={{
                  fontSize: '12px',
                  fontWeight: 700,
                  color: '#111827',
                  lineHeight: 1.2,
                }}
              >
                Type
              </div>
              <select
                value={typeFilter}
                onChange={(e) => setTypeFilter && setTypeFilter(e.target.value)}
                aria-label="Type de logement"
                style={{
                  width: '100%',
                  border: 'none',
                  background: 'transparent',
                  fontSize: '12.5px',
                  color: '#6b7280',
                  padding: '2px 0 0',
                  cursor: 'pointer',
                  outline: 'none',
                }}
              >
                <option value="">Tous les types</option>
                <option value="appartement">Appartement</option>
                <option value="villa">Villa</option>
                <option value="riad">Riad</option>
                <option value="studio">Studio</option>
              </select>
            </div>
          </div>

          {/* Rechercher Button */}
          <button
            type="submit"
            style={{
              background: '#5b21b6',
              color: '#ffffff',
              border: 'none',
              borderRadius: '999px',
              padding: '12px 24px',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              whiteSpace: 'nowrap',
              boxShadow: '0 6px 16px rgba(91, 33, 182, 0.28)',
            }}
          >
            <svg
              width="15"
              height="15"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="11" cy="11" r="7" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
            <span>Rechercher</span>
          </button>
        </form>
      </section>

      {/* Nos logements populaires Full-Width */}
      <section
        id="logements"
        style={{
          width: '100%',
          padding: '32px 40px 48px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '12px',
            marginBottom: '18px',
          }}
        >
          <h2
            style={{
              fontSize: '20px',
              fontWeight: 700,
              color: '#111827',
              margin: 0,
            }}
          >
            Nos logements populaires
          </h2>

          {safeProperties.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAllListings((prev) => !prev)}
              style={{
                background: 'transparent',
                border: 'none',
                color: '#5b21b6',
                fontSize: '13.5px',
                fontWeight: 600,
                cursor: 'pointer',
                padding: 0,
              }}
            >
              {showAllListings ? 'Réduire ↑' : 'Voir plus →'}
            </button>
          )}
        </div>

        {loading ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: '18px',
            }}
          >
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                style={{
                  height: '250px',
                  borderRadius: '16px',
                  background: '#f4f4f6',
                }}
              />
            ))}
          </div>
        ) : visibleProperties.length === 0 ? (
          <div
            style={{
              background: '#fafafa',
              border: '1px solid #eceaf6',
              borderRadius: '16px',
              padding: '32px 20px',
              textAlign: 'center',
              color: '#6b7280',
              fontSize: '14px',
            }}
          >
            <div>Aucun logement disponible pour le moment.</div>
            {(cityFilter || typeFilter || checkIn || checkOut) &&
              onResetFilters && (
                <button
                  type="button"
                  onClick={onResetFilters}
                  style={{
                    marginTop: '12px',
                    background: '#5b21b6',
                    color: '#ffffff',
                    border: 'none',
                    borderRadius: '10px',
                    padding: '8px 14px',
                    fontSize: '13px',
                    fontWeight: 600,
                    cursor: 'pointer',
                  }}
                >
                  Réinitialiser les filtres
                </button>
              )}
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
              gap: '18px',
            }}
          >
            {visibleProperties.map((prop) => {
              const imgSrc =
                prop.image ||
                (Array.isArray(prop.images) && prop.images[0]) ||
                PROPERTY_IMAGES?.[prop.type] ||
                PROPERTY_IMAGES?.appartement ||
                '';
              const isFav = Array.isArray(favorites)
                ? favorites.includes(prop.id)
                : false;
              const ratingInfo = getRatingInfo(prop);

              return (
                <article
                  key={prop.id}
                  onClick={() => onSelectProperty && onSelectProperty(prop)}
                  style={{
                    background: '#ffffff',
                    borderRadius: '16px',
                    border: '1px solid #f0eef8',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    boxShadow: '0 4px 14px rgba(17, 24, 39, 0.04)',
                    transition: 'transform 0.16s ease, box-shadow 0.16s ease',
                  }}
                >
                  <div
                    style={{
                      position: 'relative',
                      height: '164px',
                      background: '#f3f4f6',
                      overflow: 'hidden',
                    }}
                  >
                    {imgSrc && (
                      <img
                        src={imgSrc}
                        alt={prop.title || 'Logement'}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                    )}

                    <button
                      type="button"
                      aria-label="Ajouter aux favoris"
                      onClick={(e) =>
                        onToggleFavorite && onToggleFavorite(e, prop.id)
                      }
                      style={{
                        position: 'absolute',
                        top: '10px',
                        right: '10px',
                        width: '32px',
                        height: '32px',
                        borderRadius: '50%',
                        border: 'none',
                        background: '#ffffff',
                        color: isFav ? '#e11d48' : '#111827',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        cursor: 'pointer',
                        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.12)',
                      }}
                    >
                      <svg
                        width="15"
                        height="15"
                        viewBox="0 0 24 24"
                        fill={isFav ? 'currentColor' : 'none'}
                        stroke="currentColor"
                        strokeWidth="2.1"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      >
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                      </svg>
                    </button>
                  </div>

                  <div style={{ padding: '12px 14px 14px' }}>
                    <h3
                      style={{
                        fontSize: '14.5px',
                        fontWeight: 700,
                        color: '#111827',
                        margin: 0,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {prop.title ||
                        (prop.city ? `Logement à ${prop.city}` : 'Logement')}
                    </h3>

                    {ratingInfo && (
                      <div
                        style={{
                          marginTop: '6px',
                          fontSize: '12px',
                          color: '#6b7280',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '4px',
                        }}
                      >
                        <span style={{ color: '#f59e0b' }}>★</span>
                        <strong style={{ color: '#111827', fontWeight: 600 }}>
                          {ratingInfo.rating}
                        </strong>
                        <span>({ratingInfo.reviews} avis)</span>
                      </div>
                    )}

                    <div
                      style={{
                        marginTop: '8px',
                        fontSize: '14.5px',
                        fontWeight: 800,
                        color: '#111827',
                      }}
                    >
                      {formatPriceLabel(prop)}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </main>
  );
}