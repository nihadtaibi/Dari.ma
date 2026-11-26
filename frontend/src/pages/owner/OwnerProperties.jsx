import { useEffect, useState } from 'react';
import { PROPERTY_IMAGES } from '../../api/config';

const STORAGE_KEY = 'dari_owner_listings_cache';

export default function OwnerProperties({
  listings = [],
  newProp,
  setNewProp,
  onAddProperty,
  onEditPrice,
  onUpdateProperty,
  onDeleteProperty,
  onToggleActive,
}) {
  const [localListings, setLocalListings] = useState([]);
  const [selectedImages, setSelectedImages] = useState([]);
  const [cardImageIndex, setCardImageIndex] = useState({});
  const [hoveredCardId, setHoveredCardId] = useState(null);
  const [editingProp, setEditingProp] = useState(null);
  const [editForm, setEditForm] = useState({
    title: '',
    city: '',
    type: 'appartement',
    price_per_night: '',
  });

  useEffect(() => {
    const incoming = Array.isArray(listings) ? listings : [];
    if (incoming.length > 0) {
      setLocalListings(incoming);
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(incoming));
      } catch {}
    } else {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            setLocalListings(parsed);
          }
        } else {
          setLocalListings([]);
        }
      } catch {
        setLocalListings([]);
      }
    }
  }, [listings]);

  const syncLocalListings = (updater) => {
    setLocalListings((prev) => {
      const next = typeof updater === 'function' ? updater(prev) : updater;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const handleResetForm = () => {
    setSelectedImages([]);
    if (setNewProp) {
      setNewProp((prev) => ({
        ...(prev || {}),
        title: '',
        city: '',
        type: 'appartement',
        price_per_night: '',
        images: [],
      }));
    }
  };

  const handleFilesChange = (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const newPreviews = files.map((file) => ({
      id: `${file.name}-${file.size}-${Date.now()}-${Math.random()}`,
      name: file.name,
      file,
      url: URL.createObjectURL(file),
    }));

    setSelectedImages((prev) => {
      const updated = [...prev, ...newPreviews];
      if (setNewProp) {
        setNewProp((prevProp) => ({
          ...(prevProp || {}),
          images: updated.map((item) => item.url),
          imageFiles: updated.map((item) => item.file),
        }));
      }
      return updated;
    });

    e.target.value = '';
  };

  const handleRemoveSelectedImage = (imgId) => {
    setSelectedImages((prev) => {
      const target = prev.find((item) => item.id === imgId);
      if (target?.url?.startsWith('blob:')) {
        URL.revokeObjectURL(target.url);
      }
      const updated = prev.filter((item) => item.id !== imgId);
      if (setNewProp) {
        setNewProp((prevProp) => ({
          ...(prevProp || {}),
          images: updated.map((item) => item.url),
          imageFiles: updated.map((item) => item.file),
        }));
      }
      return updated;
    });
  };

  const handleFormSubmit = (e) => {
    const titleVal = (newProp?.title || '').trim();
    const cityVal = (newProp?.city || '').trim();
    const typeVal = newProp?.type || 'appartement';
    const priceVal = Number(newProp?.price_per_night || 0);
    const uploadedUrls = selectedImages.map((item) => item.url);

    if (onAddProperty) {
      onAddProperty(e, uploadedUrls);
    } else {
      e.preventDefault();
    }

    if (titleVal && cityVal) {
      const createdItem = {
        id: `local-${Date.now()}`,
        title: titleVal,
        city: cityVal,
        type: typeVal,
        price_per_night: priceVal,
        image: uploadedUrls[0] || '',
        images: uploadedUrls,
        status: 'active',
        rating: 0,
        reviews_count: 0,
      };
      syncLocalListings((prev) => [createdItem, ...prev]);
      setSelectedImages([]);
      if (setNewProp) {
        setNewProp((prev) => ({
          ...(prev || {}),
          title: '',
          city: '',
          type: 'appartement',
          price_per_night: '',
          images: [],
          imageFiles: [],
        }));
      }
    }
  };

  const openEditModal = (prop) => {
    setEditingProp(prop);
    setEditForm({
      title: prop.title || '',
      city: prop.city || '',
      type: prop.type || 'appartement',
      price_per_night: prop.price_per_night ?? '',
    });
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingProp) return;

    const updatedData = {
      title: editForm.title.trim(),
      city: editForm.city.trim(),
      type: editForm.type,
      price_per_night: Number(editForm.price_per_night || 0),
    };

    syncLocalListings((prev) =>
      prev.map((item) =>
        item.id === editingProp.id ? { ...item, ...updatedData } : item
      )
    );

    if (onUpdateProperty) {
      onUpdateProperty(editingProp.id, updatedData);
    } else if (
      onEditPrice &&
      Number(updatedData.price_per_night) !==
        Number(editingProp.price_per_night)
    ) {
      onEditPrice({ ...editingProp, ...updatedData });
    }

    setEditingProp(null);
  };

  const handleDeleteClick = (prop) => {
    const confirmed = window.confirm(
      `Voulez-vous vraiment supprimer "${prop.title}" ?`
    );
    if (!confirmed) return;

    syncLocalListings((prev) => prev.filter((item) => item.id !== prop.id));
    if (onDeleteProperty) {
      onDeleteProperty(prop.id);
    }
  };

  const handleToggleCardActive = (prop) => {
    const currentlyActive =
      prop.status !== 'inactive' && prop.status !== 'rejected';
    const nextStatus = currentlyActive ? 'inactive' : 'active';

    syncLocalListings((prev) =>
      prev.map((item) =>
        item.id === prop.id ? { ...item, status: nextStatus } : item
      )
    );

    if (onToggleActive) {
      onToggleActive(prop);
    }
  };

  const getPropertyGallery = (prop) => {
    if (Array.isArray(prop.images) && prop.images.length > 0) {
      return prop.images;
    }
    const fallback =
      prop.image ||
      PROPERTY_IMAGES?.[prop.type] ||
      PROPERTY_IMAGES?.appartement ||
      '';
    return fallback ? [fallback] : [];
  };

  const cycleCardImage = (propId, total, delta) => {
    if (total <= 1) return;
    setCardImageIndex((prev) => {
      const current = prev[propId] || 0;
      const next = (current + delta + total) % total;
      return { ...prev, [propId]: next };
    });
  };

  const fieldLabelStyle = {
    display: 'block',
    fontSize: '13px',
    fontWeight: 600,
    color: '#4c1d95',
    marginBottom: '6px',
  };

  const fieldInputStyle = {
    width: '100%',
    padding: '11px 14px',
    borderRadius: '12px',
    border: '1px solid #ddd6fe',
    background: '#faf9ff',
    fontSize: '14px',
    color: '#18181b',
    outline: 'none',
    boxSizing: 'border-box',
  };

  return (
    <div>
      <div
        className="owner-greet-row"
        style={{
          marginBottom: '20px',
        }}
      >
        <h1
          className="owner-greet"
          style={{
            fontSize: '26px',
            fontWeight: 700,
            color: '#1e1b4b',
            lineHeight: 1.2,
            letterSpacing: '-0.015em',
            margin: 0,
          }}
        >
          Mes Logements
        </h1>
        <p
          className="owner-sub"
          style={{
            fontSize: '14.5px',
            fontWeight: 500,
            color: '#5b21b6',
            marginTop: '5px',
            marginBottom: 0,
            width: '100%',
            display: 'block',
          }}
        >
          Gérez vos annonces facilement
        </p>
      </div>

      <form
        onSubmit={handleFormSubmit}
        style={{
          background: '#ffffff',
          border: '1px solid #eceaf6',
          borderRadius: '18px',
          padding: '22px',
          marginBottom: '26px',
          boxShadow: '0 6px 20px rgba(76, 29, 149, 0.06)',
        }}
      >
        <div style={{ marginBottom: '16px' }}>
          <h2
            style={{
              fontSize: '17px',
              fontWeight: 700,
              color: '#1e1b4b',
              margin: 0,
            }}
          >
            Ajouter un nouveau logement
          </h2>
          <p
            style={{
              fontSize: '13px',
              color: '#71717a',
              margin: '2px 0 0',
            }}
          >
            Renseignez les informations principales et ajoutez autant de photos que vous souhaitez
          </p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
            gap: '16px',
          }}
        >
          <div>
            <label style={fieldLabelStyle}>Titre du logement</label>
            <input
              type="text"
              placeholder="Ex: Appartement à Marrakech"
              value={newProp?.title || ''}
              onChange={(e) =>
                setNewProp && setNewProp({ ...newProp, title: e.target.value })
              }
              required
              style={fieldInputStyle}
            />
          </div>

          <div>
            <label style={fieldLabelStyle}>Ville</label>
            <input
              type="text"
              placeholder="Ex: Marrakech"
              value={newProp?.city || ''}
              onChange={(e) =>
                setNewProp && setNewProp({ ...newProp, city: e.target.value })
              }
              required
              style={fieldInputStyle}
            />
          </div>

          <div>
            <label style={fieldLabelStyle}>Type de logement</label>
            <select
              value={newProp?.type || 'appartement'}
              onChange={(e) =>
                setNewProp && setNewProp({ ...newProp, type: e.target.value })
              }
              style={fieldInputStyle}
            >
              <option value="appartement">Appartement</option>
              <option value="riad">Riad</option>
              <option value="studio">Studio</option>
              <option value="villa">Villa</option>
              <option value="maison">Maison</option>
            </select>
          </div>

          <div>
            <label style={fieldLabelStyle}>Prix par nuit (DH)</label>
            <input
              type="number"
              placeholder="Ex: 600"
              value={newProp?.price_per_night || ''}
              onChange={(e) =>
                setNewProp &&
                setNewProp({ ...newProp, price_per_night: e.target.value })
              }
              required
              style={fieldInputStyle}
            />
          </div>

          <div style={{ gridColumn: '1 / -1' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                marginBottom: '6px',
              }}
            >
              <label style={{ ...fieldLabelStyle, marginBottom: 0 }}>
                Photos du logement ({selectedImages.length} sélectionnée{selectedImages.length > 1 ? 's' : ''})
              </label>

              {selectedImages.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelectedImages([])}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    color: '#dc2626',
                    fontSize: '12.5px',
                    fontWeight: 600,
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  Tout effacer
                </button>
              )}
            </div>

            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: '12px',
                padding: '12px 16px',
                borderRadius: '12px',
                border: '1.5px dashed #c4b5fd',
                background: '#faf9ff',
                cursor: 'pointer',
              }}
            >
              <span style={{ fontSize: '13.5px', color: '#4c1d95', fontWeight: 500 }}>
                + Choisir une ou plusieurs photos (vous pouvez en ajouter plusieurs fois)
              </span>
              <span
                style={{
                  background: '#ede9fe',
                  color: '#5b21b6',
                  padding: '6px 12px',
                  borderRadius: '8px',
                  fontSize: '12.5px',
                  fontWeight: 600,
                  flexShrink: 0,
                }}
              >
                Parcourir
              </span>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleFilesChange}
                style={{ display: 'none' }}
              />
            </label>

            {selectedImages.length > 0 && (
              <div
                style={{
                  display: 'flex',
                  flexWrap: 'wrap',
                  gap: '10px',
                  marginTop: '12px',
                }}
              >
                {selectedImages.map((img, idx) => (
                  <div
                    key={img.id}
                    style={{
                      position: 'relative',
                      width: '88px',
                      height: '68px',
                      borderRadius: '10px',
                      overflow: 'hidden',
                      border: idx === 0 ? '2px solid #5b21b6' : '1px solid #e4e4e7',
                      background: '#f4f4f5',
                    }}
                  >
                    <img
                      src={img.url}
                      alt={img.name}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveSelectedImage(img.id)}
                      title="Supprimer cette photo"
                      style={{
                        position: 'absolute',
                        top: '4px',
                        right: '4px',
                        width: '20px',
                        height: '20px',
                        borderRadius: '50%',
                        border: 'none',
                        background: 'rgba(24, 24, 27, 0.75)',
                        color: '#ffffff',
                        fontSize: '12px',
                        lineHeight: 1,
                        cursor: 'pointer',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        <div
          style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px',
            marginTop: '18px',
          }}
        >
          <button
            type="button"
            onClick={handleResetForm}
            style={{
              background: '#f4f4f5',
              color: '#3f3f46',
              border: 'none',
              borderRadius: '12px',
              padding: '10px 16px',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: 'pointer',
            }}
          >
            Annuler
          </button>

          <button
            type="submit"
            style={{
              background: '#5b21b6',
              color: '#ffffff',
              border: 'none',
              borderRadius: '12px',
              padding: '10px 20px',
              fontSize: '13.5px',
              fontWeight: 600,
              cursor: 'pointer',
              boxShadow: '0 4px 12px rgba(91, 33, 182, 0.22)',
            }}
          >
            Enregistrer le logement
          </button>
        </div>
      </form>

      {localListings.length === 0 ? (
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
          Aucun logement ajouté pour le moment.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
            gap: '22px',
          }}
        >
          {localListings.map((prop) => {
            const isActive =
              prop.status !== 'inactive' && prop.status !== 'rejected';
            const gallery = getPropertyGallery(prop);
            const activeIdx = Math.min(
              cardImageIndex[prop.id] || 0,
              Math.max(gallery.length - 1, 0)
            );
            const imgSrc = gallery[activeIdx] || '';
            const rating = prop.rating ?? prop.average_rating ?? 0;
            const reviewsCount = prop.reviews_count ?? prop.avis_count ?? 0;
            const isHovered = hoveredCardId === prop.id;

            return (
              <div
                key={prop.id}
                onMouseEnter={() => setHoveredCardId(prop.id)}
                onMouseLeave={() => setHoveredCardId(null)}
                style={{
                  background: '#ffffff',
                  border: '1px solid #eceaf6',
                  borderRadius: '20px',
                  overflow: 'hidden',
                  boxShadow: '0 4px 14px rgba(24, 24, 27, 0.04)',
                  display: 'flex',
                  flexDirection: 'column',
                }}
              >
                <div
                  style={{
                    position: 'relative',
                    height: '176px',
                    background: '#f4f4f5',
                  }}
                >
                  {imgSrc && (
                    <img
                      src={imgSrc}
                      alt={prop.title}
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        display: 'block',
                      }}
                    />
                  )}

                  {gallery.length > 1 && isHovered && (
                    <>
                      <button
                        type="button"
                        onClick={() => cycleCardImage(prop.id, gallery.length, -1)}
                        aria-label="Photo précédente"
                        style={{
                          position: 'absolute',
                          top: '50%',
                          left: '10px',
                          transform: 'translateY(-50%)',
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          border: 'none',
                          background: 'rgba(24, 24, 27, 0.68)',
                          color: '#ffffff',
                          fontSize: '15px',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        ‹
                      </button>

                      <button
                        type="button"
                        onClick={() => cycleCardImage(prop.id, gallery.length, 1)}
                        aria-label="Photo suivante"
                        style={{
                          position: 'absolute',
                          top: '50%',
                          right: '10px',
                          transform: 'translateY(-50%)',
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          border: 'none',
                          background: 'rgba(24, 24, 27, 0.68)',
                          color: '#ffffff',
                          fontSize: '15px',
                          cursor: 'pointer',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        ›
                      </button>
                    </>
                  )}

                  {gallery.length > 1 && (
                    <span
                      style={{
                        position: 'absolute',
                        bottom: '10px',
                        left: '10px',
                        background: 'rgba(24, 24, 27, 0.72)',
                        color: '#ffffff',
                        fontSize: '11.5px',
                        fontWeight: 600,
                        padding: '3px 8px',
                        borderRadius: '999px',
                      }}
                    >
                      {activeIdx + 1}/{gallery.length}
                    </span>
                  )}

                  <span
                    style={{
                      position: 'absolute',
                      top: '12px',
                      right: '12px',
                      background: '#ffffff',
                      color: isActive ? '#15803d' : '#71717a',
                      fontSize: '12px',
                      fontWeight: 700,
                      padding: '4px 10px',
                      borderRadius: '999px',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      boxShadow: '0 2px 6px rgba(0, 0, 0, 0.08)',
                    }}
                  >
                    <span>{isActive ? 'Actif' : 'Inactif'}</span>
                    <span
                      style={{
                        width: '8px',
                        height: '8px',
                        borderRadius: '50%',
                        background: isActive ? '#22c55e' : '#a1a1aa',
                        display: 'inline-block',
                      }}
                    />
                  </span>
                </div>

                <div
                  style={{
                    padding: '16px 18px 18px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '7px',
                    flex: 1,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '8px',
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
                      {prop.title}
                    </h2>

                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: '6px',
                        flexShrink: 0,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => openEditModal(prop)}
                        title="Modifier le logement"
                        style={{
                          background: '#f5f3ff',
                          border: '1px solid #ddd6fe',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          padding: '3px 7px',
                          color: '#5b21b6',
                          fontSize: '12px',
                          fontWeight: 600,
                          lineHeight: 1.2,
                        }}
                      >
                        ✎ Modifier
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDeleteClick(prop)}
                        title="Supprimer le logement"
                        style={{
                          background: '#fef2f2',
                          border: '1px solid #fecaca',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          padding: '3px 7px',
                          color: '#dc2626',
                          fontSize: '12px',
                          fontWeight: 600,
                          lineHeight: 1.2,
                        }}
                      >
                        🗑
                      </button>
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: '13px',
                      color: '#71717a',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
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
                    <span>{prop.city}</span>
                  </div>

                  <div
                    style={{
                      fontSize: '13px',
                      color: '#18181b',
                      fontWeight: 600,
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px',
                    }}
                  >
                    <span style={{ color: '#f59e0b' }}>★</span>
                    <span>{rating}</span>
                    <span style={{ color: '#71717a', fontWeight: 400 }}>
                      ({reviewsCount} avis)
                    </span>
                  </div>

                  <div
                    style={{
                      marginTop: '8px',
                      paddingTop: '8px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '10px',
                    }}
                  >
                    <div
                      style={{
                        fontSize: '15px',
                        fontWeight: 700,
                        color: '#18181b',
                      }}
                    >
                      {Number(prop.price_per_night || 0)
                        .toLocaleString('fr-FR')
                        .replace(/\u202f/g, ' ')}{' '}
                      DH / nuit
                    </div>

                    <button
                      type="button"
                      role="switch"
                      aria-checked={isActive}
                      onClick={() => handleToggleCardActive(prop)}
                      title="Activer / Désactiver"
                      style={{
                        width: '40px',
                        height: '22px',
                        borderRadius: '999px',
                        border: 'none',
                        background: isActive ? '#16a34a' : '#d4d4d8',
                        position: 'relative',
                        cursor: 'pointer',
                        padding: 0,
                        transition: 'background 0.2s ease',
                      }}
                    >
                      <span
                        style={{
                          position: 'absolute',
                          top: '2px',
                          left: isActive ? '20px' : '2px',
                          width: '18px',
                          height: '18px',
                          borderRadius: '50%',
                          background: '#ffffff',
                          transition: 'left 0.2s ease',
                          boxShadow: '0 1px 3px rgba(0, 0, 0, 0.2)',
                        }}
                      />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editingProp && (
        <div
          onClick={() => setEditingProp(null)}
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
          <form
            onSubmit={handleSaveEdit}
            onClick={(e) => e.stopPropagation()}
            style={{
              width: '100%',
              maxWidth: '480px',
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
                marginBottom: '16px',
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
                Modifier le logement
              </h3>
              <button
                type="button"
                onClick={() => setEditingProp(null)}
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

            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={fieldLabelStyle}>Titre du logement</label>
                <input
                  type="text"
                  value={editForm.title}
                  onChange={(e) =>
                    setEditForm({ ...editForm, title: e.target.value })
                  }
                  required
                  style={fieldInputStyle}
                />
              </div>

              <div>
                <label style={fieldLabelStyle}>Ville</label>
                <input
                  type="text"
                  value={editForm.city}
                  onChange={(e) =>
                    setEditForm({ ...editForm, city: e.target.value })
                  }
                  required
                  style={fieldInputStyle}
                />
              </div>

              <div>
                <label style={fieldLabelStyle}>Type de logement</label>
                <select
                  value={editForm.type}
                  onChange={(e) =>
                    setEditForm({ ...editForm, type: e.target.value })
                  }
                  style={fieldInputStyle}
                >
                  <option value="appartement">Appartement</option>
                  <option value="riad">Riad</option>
                  <option value="studio">Studio</option>
                  <option value="villa">Villa</option>
                  <option value="maison">Maison</option>
                </select>
              </div>

              <div>
                <label style={fieldLabelStyle}>Prix par nuit (DH)</label>
                <input
                  type="number"
                  value={editForm.price_per_night}
                  onChange={(e) =>
                    setEditForm({ ...editForm, price_per_night: e.target.value })
                  }
                  required
                  style={fieldInputStyle}
                />
              </div>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'flex-end',
                gap: '10px',
                marginTop: '18px',
              }}
            >
              <button
                type="button"
                onClick={() => setEditingProp(null)}
                style={{
                  background: '#f4f4f5',
                  color: '#3f3f46',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '10px 16px',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Annuler
              </button>

              <button
                type="submit"
                style={{
                  background: '#5b21b6',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '12px',
                  padding: '10px 18px',
                  fontSize: '13.5px',
                  fontWeight: 600,
                  cursor: 'pointer',
                }}
              >
                Enregistrer
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}