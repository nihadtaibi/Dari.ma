export default function AdminLayout({
  user,
  activeTab,
  onSelectTab,
  onLogout,
  onGoPublic,
  children,
}) {
  const menuItems = [
    { id: 'dashboard', icon: '⌂', label: 'Dashboard' },
    { id: 'utilisateurs', icon: '👥', label: 'Utilisateurs' },
    { id: 'logements', icon: '🏠', label: 'Logements' },
    { id: 'reservations', icon: '📅', label: 'Réservations' },
    { id: 'reclamations', icon: '🔔', label: 'Réclamations' },
    { id: 'categories', icon: '🗂', label: 'Catégories' },
    { id: 'parametres', icon: '⚙', label: 'Paramètres' },
  ];

  return (
    <div className="owner-layout">
      <aside className="owner-sidebar">
        <div>
          <div className="owner-brand" onClick={onGoPublic}>
            <span className="dari-logo-box">⌂</span>
            <div>
              <div className="dari-logo-text">DARI</div>
              <div className="owner-sub">ADMINISTRATION</div>
            </div>
          </div>

          <nav className="owner-menu">
            {menuItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectTab(item.id)}
                className={`owner-menu-btn ${
                  activeTab === item.id ? 'owner-menu-active' : ''
                }`}
              >
                <span>{item.icon}</span>
                <span>{item.label}</span>
              </button>
            ))}
          </nav>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="owner-logout-link"
        >
          ↪ Déconnexion
        </button>
      </aside>

      <main className="owner-main">
        <div className="owner-topbar">
          <div>
            <h1 className="owner-greet">Tableau de bord administrateur</h1>
            <p className="owner-sub">Vue d’ensemble de la plateforme</p>
          </div>

          <div className="owner-top-actions">
            <button
              type="button"
              onClick={onGoPublic}
              className="dari-logout-btn"
            >
              Voir site public
            </button>
            <span className="dari-user-text">
              {user?.name || 'Admin Dari.ma'}
            </span>
          </div>
        </div>

        {children}
      </main>
    </div>
  );
}