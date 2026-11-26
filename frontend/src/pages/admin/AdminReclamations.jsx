import { useState } from 'react';

const INITIAL_RECLAMATIONS = [
  {
    id: 1,
    author: 'Youssef El Amrani',
    subject: 'Retard de validation d’une annonce à Marrakech',
    status: 'En attente',
  },
  {
    id: 2,
    author: 'Salma Benali',
    subject: 'Question sur l’annulation d’une réservation journalière',
    status: 'Traité',
  },
];

export default function AdminReclamations() {
  const [items, setItems] = useState(INITIAL_RECLAMATIONS);

  const markResolved = (id) => {
    setItems((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, status: 'Traité' } : item
      )
    );
  };

  return (
    <div className="owner-box">
      <div className="owner-box-head">
        <h2 className="owner-box-title">Réclamations &amp; Support</h2>
      </div>

      {items.map((item) => (
        <div key={item.id} className="owner-req-item">
          <div>
            <div className="owner-req-name">{item.subject}</div>
            <div className="owner-req-dates">
              Par : <strong>{item.author}</strong> · Statut :{' '}
              <strong>{item.status}</strong>
            </div>
          </div>

          {item.status !== 'Traité' && (
            <button
              type="button"
              onClick={() => markResolved(item.id)}
              className="btn-accept"
            >
              Marquer traité
            </button>
          )}
        </div>
      ))}
    </div>
  );
}