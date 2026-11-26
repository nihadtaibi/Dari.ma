export default function AdminProperties({
  properties,
  onUpdatePropertyStatus,
  onDeleteProperty,
}) {
  return (
    <div className="owner-box">
      <div className="owner-box-head">
        <h2 className="owner-box-title">Validation des Logements</h2>
      </div>

      {properties.length === 0 ? (
        <p className="dari-empty-text">Aucun logement disponible.</p>
      ) : (
        properties.map((prop) => (
          <div key={prop.id} className="owner-req-item">
            <div>
              <div className="owner-req-name">{prop.title}</div>
              <div className="owner-req-dates">
                {prop.city} · {Number(prop.price_per_night).toLocaleString('fr-FR')} DH / nuit · Statut :{' '}
                <strong>{prop.status || 'pending'}</strong>
              </div>
            </div>

            <div className="admin-activity-actions">
              <button
                type="button"
                onClick={() => onUpdatePropertyStatus(prop.id, 'approved')}
                className="btn-accept"
              >
                Valider
              </button>
              <button
                type="button"
                onClick={() => onUpdatePropertyStatus(prop.id, 'rejected')}
                className="btn-reject"
              >
                Rejeter
              </button>
              <button
                type="button"
                onClick={() => onDeleteProperty(prop.id)}
                className="owner-del-btn"
                title="Supprimer"
              >
                🗑
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}