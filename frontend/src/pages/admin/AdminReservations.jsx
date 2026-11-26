export default function AdminReservations({ reservations, onUpdateStatus }) {
  return (
    <div className="owner-box">
      <div className="owner-box-head">
        <h2 className="owner-box-title">Suivi des Réservations</h2>
      </div>

      {reservations.length === 0 ? (
        <p className="dari-empty-text">Aucune réservation enregistrée.</p>
      ) : (
        reservations.map((res) => (
          <div key={res.id} className="owner-req-item">
            <div>
              <div className="owner-req-name">
                {res.property?.title || `Logement #${res.property_id}`}
              </div>
              <div className="owner-req-dates">
                {res.check_in} → {res.check_out} · Statut :{' '}
                <strong>{res.status || 'pending'}</strong>
              </div>
            </div>

            <div className="admin-activity-actions">
              <strong className="dari-price-val">
                {Number(res.total_price || 0).toLocaleString('fr-FR')} DH
              </strong>
              <button
                type="button"
                onClick={() => onUpdateStatus(res.id, 'confirmed')}
                className="btn-accept"
              >
                Confirmer
              </button>
              <button
                type="button"
                onClick={() => onUpdateStatus(res.id, 'cancelled')}
                className="btn-reject"
              >
                Annuler
              </button>
            </div>
          </div>
        ))
      )}
    </div>
  );
}