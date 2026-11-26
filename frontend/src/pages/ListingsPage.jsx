import { useEffect, useMemo, useState } from 'react';
import { PROPERTY_IMAGES } from '../api/config';

const BANNER_IMAGE =
  'https://images.unsplash.com/photo-1548013146-72479768bada?auto=format&fit=crop&w=1800&q=88';

export default function ListingsPage({
  properties = [],
  loading = false,
  cityFilter = '',
  setCityFilter,
  typeFilter = '',
  setTypeFilter,
  favorites = [],
  onToggleFavorite,
  onSelectProperty,
  onGoHome,
}) {
  const [dailyChecked, setDailyChecked] = useState(true);
  const [monthlyChecked, setMonthlyChecked] = useState(false);
  const [maxPrice, setMaxPrice] = useState(2000);
  const [sortBy, setSortBy] = useState('popular');
  const [windowWidth, setWindowWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : 1440
  );
  const [appliedFilters, setAppliedFilters] = useState({
    daily: true,
    monthly: false,
    city: cityFilter,
    type: typeFilter,
    maxPrice: 2000,
  });

  useEffect(() => {
    const onResize = () => setWindowWidth(window.innerWidth);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  const isMobile = windowWidth < 768;
  const isTablet = windowWidth >= 768 && windowWidth < 1100;

  const safeProperties = Array.isArray(properties) ? properties : [];

  const cities = useMemo(() => {
    const set = new Set(
      safeProperties.map((p) => (p.city || '').trim()).filter(Boolean)
    );
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'fr'));
  }, [safeProperties]);

  const handleApplyFilters = (e) => {
    e?.preventDefault();
    setAppliedFilters({
      daily: dailyChecked,
      monthly: monthlyChecked,
      city: cityFilter,
      type: typeFilter,
      maxPrice,
    });
  };

  const filteredAndSorted = useMemo(() => {
    const list = safeProperties.filter((prop) => {
      const price = Number(prop.price_per_night || 0);
      const isMonthly =
        prop.rental_mode === 'monthly' ||
        String(prop.price_unit || '')
          .toLowerCase()
          .includes('mois') ||
        price >= 3500;
      const isDaily = !isMonthly;

      if (
        (appliedFilters.daily || appliedFilters.monthly) &&
        !((appliedFilters.daily && isDaily) || (appliedFilters.monthly && isMonthly))
      ) {
        return false;
      }

      if (
        appliedFilters.city &&
        String(prop.city || '').toLowerCase() !==
          String(appliedFilters.city).toLowerCase()
      ) {
        return false;
      }

      if (
        appliedFilters.type &&
        String(prop.type || '').toLowerCase() !==
          String(appliedFilters.type).toLowerCase()
      ) {
        return false;
      }

      if (appliedFilters.maxPrice < 2000 && price > appliedFilters.maxPrice) {
        return false;
      }

      return true;
    });

    const sorted = [...list];
    if (sortBy === 'price_asc') {
      sorted.sort(
        (a, b) => Number(a.price_per_night || 0) - Number(b.price_per_night || 0)
      );
    } else if (sortBy === 'price_desc') {
      sorted.sort(
        (a, b) => Number(b.price_per_night || 0) - Number(a.price_per_night || 0)
      );
    } else if (sortBy === 'rating') {
      sorted.sort((a, b) => Number(b.rating || 0) - Number(a.rating || 0));
    } else {
      sorted.sort(
        (a, b) =>
          Number(b.reviews_count || 0) - Number(a.reviews_count || 0) ||
          Number(b.rating || 0) - Number(a.rating || 0)
      );
    }

    return sorted;
  }, [safeProperties, appliedFilters, sortBy]);

  const getPropertyImage = (prop) => {
    if (prop.image) return prop.image;
    if (Array.isArray(prop.images) && prop.images.length > 0) {
      return prop.images[0];
    }
    return PROPERTY_IMAGES[prop.type] || PROPERTY_IMAGES.appartement;
  };

  const formatPrice = (prop) => {
    const raw = Number(prop.price_per_night || 0);
    const formatted = raw.toLocaleString('fr-FR');
    const isMonthly =
      prop.rental_mode === 'monthly' ||
      String(prop.price_unit || '')
        .toLowerCase()
        .includes('mois') ||
      raw >= 3500;
    return isMonthly ? `${formatted} DH / mois` : `${formatted} DH / nuit`;
  };

  const cardsColumns = isMobile ? '1fr' : isTablet ? 'repeat(2, minmax(0, 1fr))' : 'repeat(3, minmax(0, 1fr))';

  return (
    <section
      className="listings-page"
      style={{
        width: '100%',
        maxWidth: '100%',
        background: '#f8fafc',
        minHeight: '85vh',
        overflowX: 'clip',
      }}
    >
      {/* بانر علوي بعرض الصفحة بالكامل وبدون تدرج يطمس الصورة */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          height: '220px',
          overflow: 'hidden',
          background: '#e5e7eb',
        }}
      >
        <img
          src={BANNER_IMAGE}
          alt="Tous nos logements au Maroc"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center',
            display: 'block',
          }}
        />

        <div
          style={{
            position: 'relative',
            zIndex: 2,
            height: '100%',
            width: '100%',
            padding: isMobile ? '18px 20px' : '20px 40px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '13px',
              color: '#111827',
              marginBottom: '10px',
              background: 'rgba(255, 255, 255, 0.85)',
              padding: '4px 10px',
              borderRadius: '8px',
              width: 'fit-content',
            }}
          >
            <button
              type="button"
              onClick={() => onGoHome && onGoHome()}
              style={{
                background: 'none',
                border: 'none',
                padding: 0,
                cursor: 'pointer',
                color: '#111827',
                fontWeight: 700,
              }}
              aria-label="Accueil"
            >
              ⌂
            </button>
            <span>&gt;</span>
            <span style={{ fontWeight: 600 }}>Logements</span>
          </div>

          <h1
            style={{
              margin: 0,
              fontSize: isMobile ? '28px' : '36px',
              fontWeight: 800,
              color: '#111827',
              letterSpacing: '-0.02em',
              textShadow: '0 1px 10px rgba(255,255,255,0.9)',
            }}
          >
            Tous nos logements
          </h1>

          <p
            style={{
              margin: '6px 0 0',
              fontSize: '15px',
              fontWeight: 500,
              color: '#1f2937',
              textShadow: '0 1px 8px rgba(255,255,255,0.9)',
            }}
          >
            Découvrez notre sélection de logements au Maroc
          </p>
        </div>
      </div>

      {/* محتوى الصفحة الكامل: الفلاتر على اليسار والبطاقات على اليمين */}
      <div
        style={{
          width: '100%',
          padding: isMobile ? '20px 16px 48px' : '28px 40px 56px',
          display: 'grid',
          gridTemplateColumns: isMobile ? '1fr' : '250px minmax(0, 1fr)',
          gap: '24px',
          alignItems: 'start',
        }}
      >
        <aside
          style={{
            background: '#ffffff',
            borderRadius: '14px',
            padding: '20px',
            border: '1px solid #e5e7eb',
            boxShadow: '0 2px 10px rgba(15, 23, 42, 0.04)',
          }}
        >
          <h2
            style={{
              margin: '0 0 18px',
              fontSize: '18px',
              fontWeight: 700,
              color: '#111827',
            }}
          >
            Filtres
          </h2>

          <form onSubmit={handleApplyFilters}>
            <div style={{ marginBottom: '18px' }}>
              <div
                style={{
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#374151',
                  marginBottom: '10px',
                }}
              >
                Type de location
              </div>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  color: '#1f2937',
                  marginBottom: '8px',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={dailyChecked}
                  onChange={(e) => setDailyChecked(e.target.checked)}
                />
                <span>Journalière</span>
              </label>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  fontSize: '14px',
                  color: '#1f2937',
                  cursor: 'pointer',
                }}
              >
                <input
                  type="checkbox"
                  checked={monthlyChecked}
                  onChange={(e) => setMonthlyChecked(e.target.checked)}
                />
                <span>Mensuelle</span>
              </label>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <label
                htmlFor="filter-city"
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#374151',
                  marginBottom: '8px',
                }}
              >
                Ville
              </label>
              <select
                id="filter-city"
                value={cityFilter}
                onChange={(e) => setCityFilter && setCityFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  background: '#fff',
                  fontSize: '14px',
                  color: '#111827',
                }}
              >
                <option value="">Toutes les villes</option>
                {cities.map((city) => (
                  <option key={city} value={city}>
                    {city}
                  </option>
                ))}
              </select>
            </div>

            <div style={{ marginBottom: '18px' }}>
              <label
                htmlFor="filter-type"
                style={{
                  display: 'block',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#374151',
                  marginBottom: '8px',
                }}
              >
                Type de logement
              </label>
              <select
                id="filter-type"
                value={typeFilter}
                onChange={(e) => setTypeFilter && setTypeFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  background: '#fff',
                  fontSize: '14px',
                  color: '#111827',
                }}
              >
                <option value="">Tous les types</option>
                <option value="appartement">Appartement</option>
                <option value="riad">Riad</option>
                <option value="villa">Villa</option>
                <option value="studio">Studio</option>
              </select>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '13px',
                  fontWeight: 600,
                  color: '#374151',
                  marginBottom: '8px',
                }}
              >
                <span>Prix par nuit (DH)</span>
                <span>{maxPrice >= 2000 ? '2000+ DH' : `${maxPrice} DH`}</span>
              </div>
              <input
                type="range"
                min="200"
                max="2000"
                step="50"
                value={maxPrice}
                onChange={(e) => setMaxPrice(Number(e.target.value))}
                style={{ width: '100%', accentColor: '#5b21b6' }}
              />
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: '12px',
                  color: '#6b7280',
                  marginTop: '4px',
                }}
              >
                <span>0 DH</span>
                <span>2000+ DH</span>
              </div>
            </div>

            <button
              type="submit"
              style={{
                width: '100%',
                padding: '11px 16px',
                borderRadius: '10px',
                border: 'none',
                background: '#5b21b6',
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '14px',
                cursor: 'pointer',
              }}
            >
              Appliquer les filtres
            </button>
          </form>
        </aside>

        <div style={{ minWidth: 0, width: '100%' }}>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '18px',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            <div
              style={{
                fontSize: '14px',
                fontWeight: 600,
                color: '#374151',
              }}
            >
              {loading
                ? 'Chargement...'
                : `${filteredAndSorted.length} résultats trouvés`}
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <label
                htmlFor="sort-listings"
                style={{ fontSize: '13px', color: '#4b5563' }}
              >
                Trier par :
              </label>
              <select
                id="sort-listings"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  background: '#fff',
                  fontSize: '13px',
                  color: '#111827',
                }}
              >
                <option value="popular">Plus populaires</option>
                <option value="price_asc">Prix croissant</option>
                <option value="price_desc">Prix décroissant</option>
                <option value="rating">Meilleures notes</option>
              </select>
            </div>
          </div>

          {loading ? (
            <div style={{ padding: '40px 0', color: '#4b5563' }}>
              Chargement des logements...
            </div>
          ) : filteredAndSorted.length === 0 ? (
            <div
              style={{
                background: '#fff',
                padding: '36px',
                borderRadius: '14px',
                border: '1px solid #e5e7eb',
                textAlign: 'center',
                color: '#4b5563',
              }}
            >
              Aucun logement ne correspond à ces critères.
            </div>
          ) : (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: cardsColumns,
                gap: '20px',
                width: '100%',
              }}
            >
              {filteredAndSorted.map((prop) => {
                const isFav = favorites.includes(prop.id);
                const rating = Number(prop.rating || 0);
                const reviewsCount = Number(prop.reviews_count || 0);

                return (
                  <article
                    key={prop.id}
                    onClick={() => onSelectProperty && onSelectProperty(prop)}
                    style={{
                      background: '#ffffff',
                      borderRadius: '14px',
                      overflow: 'hidden',
                      border: '1px solid #e5e7eb',
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(15, 23, 42, 0.04)',
                    }}
                  >
                    <div style={{ position: 'relative', height: '185px' }}>
                      <img
                        src={getPropertyImage(prop)}
                        alt={prop.title || 'Logement'}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                      <button
                        type="button"
                        onClick={(e) =>
                          onToggleFavorite && onToggleFavorite(e, prop.id)
                        }
                        aria-label="Ajouter aux favoris"
                        style={{
                          position: 'absolute',
                          top: '12px',
                          right: '12px',
                          width: '34px',
                          height: '34px',
                          borderRadius: '50%',
                          border: 'none',
                          background: '#ffffff',
                          color: isFav ? '#dc2626' : '#111827',
                          fontSize: '16px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
                        }}
                      >
                        {isFav ? '♥' : '♡'}
                      </button>
                    </div>

                    <div style={{ padding: '14px 16px' }}>
                      <h3
                        style={{
                          margin: '0 0 6px',
                          fontSize: '16px',
                          fontWeight: 700,
                          color: '#111827',
                        }}
                      >
                        {prop.title || `Logement à ${prop.city || 'Maroc'}`}
                      </h3>

                      {rating > 0 && (
                        <div
                          style={{
                            fontSize: '13px',
                            color: '#6b7280',
                            marginBottom: '8px',
                          }}
                        >
                          <span style={{ color: '#f59e0b', fontWeight: 700 }}>
                            ★ {rating.toFixed(1)}
                          </span>{' '}
                          ({reviewsCount} avis)
                        </div>
                      )}

                      <div
                        style={{
                          fontSize: '15px',
                          fontWeight: 800,
                          color: '#111827',
                        }}
                      >
                        {formatPrice(prop)}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}