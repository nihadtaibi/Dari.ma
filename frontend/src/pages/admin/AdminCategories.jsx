import { useState } from 'react';

const INITIAL_CATEGORIES = [
  { id: 1, name: 'Appartement', slug: 'appartement', count: 420 },
  { id: 2, name: 'Riad', slug: 'riad', count: 290 },
  { id: 3, name: 'Studio', slug: 'studio', count: 215 },
  { id: 4, name: 'Villa', slug: 'villa', count: 185 },
  { id: 5, name: 'Maison', slug: 'maison', count: 120 },
];

export default function AdminCategories() {
  const [categories, setCategories] = useState(INITIAL_CATEGORIES);
  const [newName, setNewName] = useState('');

  const handleAddCategory = (e) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;

    setCategories((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: trimmed,
        slug: trimmed.toLowerCase().replace(/\s+/g, '-'),
        count: 0,
      },
    ]);
    setNewName('');
  };

  return (
    <div className="owner-box">
      <div className="owner-box-head">
        <h2 className="owner-box-title">Catégories de Logements</h2>
      </div>

      <form onSubmit={handleAddCategory} className="owner-inline-form">
        <input
          type="text"
          placeholder="Nouvelle catégorie (ex: Chalet)"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          className="dari-modal-input"
          style={{ flex: 1 }}
        />
        <button type="submit" className="dari-login-btn">
          + Ajouter
        </button>
      </form>

      {categories.map((cat) => (
        <div key={cat.id} className="owner-req-item">
          <div>
            <div className="owner-req-name">{cat.name}</div>
            <div className="owner-req-dates">Slug : {cat.slug}</div>
          </div>
          <span className="dari-chip">{cat.count} logements</span>
        </div>
      ))}
    </div>
  );
}