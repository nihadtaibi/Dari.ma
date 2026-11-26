import { useState } from 'react';

const INITIAL_USERS = [
  { id: 1, name: 'Youssef El Amrani', email: 'owner@dari.ma', role: 'owner', status: 'Actif' },
  { id: 2, name: 'Salma Benali', email: 'client@dari.ma', role: 'client', status: 'Actif' },
  { id: 3, name: 'Omar Tazi', email: 'omar@dari.ma', role: 'owner', status: 'Suspendu' },
];

export default function AdminUsers() {
  const [usersList, setUsersList] = useState(INITIAL_USERS);

  const toggleStatus = (id) => {
    setUsersList((prev) =>
      prev.map((u) =>
        u.id === id
          ? { ...u, status: u.status === 'Actif' ? 'Suspendu' : 'Actif' }
          : u
      )
    );
  };

  return (
    <div className="owner-box">
      <div className="owner-box-head">
        <h2 className="owner-box-title">Gestion des Utilisateurs</h2>
      </div>

      {usersList.map((u) => (
        <div key={u.id} className="owner-req-item">
          <div>
            <div className="owner-req-name">{u.name}</div>
            <div className="owner-req-dates">
              {u.email} · Rôle : <strong>{u.role}</strong> · Statut :{' '}
              <strong>{u.status}</strong>
            </div>
          </div>

          <button
            type="button"
            onClick={() => toggleStatus(u.id)}
            className="owner-edit-btn"
          >
            {u.status === 'Actif' ? 'Suspendre' : 'Activer'}
          </button>
        </div>
      ))}
    </div>
  );
}