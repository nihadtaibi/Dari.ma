export default function Header({
  user,
  activePage = 'home',
  onResetFilters,
  onGoHome,
  onGoListings,
  onOpenLogin,
  onLogout,
  onSwitchView,
}) {
  const handleLogementsClick = (e) => {
    e.preventDefault();
    if (onGoListings) {
      onGoListings();
    } else if (onGoHome) {
      onGoHome();
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <header className="dari-header">
      <div
        className="dari-brand"
        onClick={() => {
          onResetFilters && onResetFilters();
          onGoHome && onGoHome();
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '10px',
          cursor: 'pointer',
        }}
      >
        <svg
          width="32"
          height="32"
          viewBox="0 0 36 36"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M6 15.2L18 5.2L30 15.2V28.5C30 29.3284 29.3284 30 28.5 30H7.5C6.67157 30 6 29.3284 6 28.5V15.2Z"
            stroke="#5046a0"
            strokeWidth="2.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M13 30V20.2C13 19.3716 13.6716 18.7 14.5 18.7H21.5C22.3284 18.7 23 19.3716 23 20.2V30M16.5 30V23.2C16.5 22.6477 16.9477 22.2 17.5 22.2H18.5C19.0523 22.2 19.5 22.6477 19.5 23.2V26.2"
            stroke="#5046a0"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span
          className="dari-logo-text"
          style={{
            color: '#483d94',
            fontWeight: 800,
            fontSize: '23px',
            letterSpacing: '-0.025em',
            lineHeight: 1,
            fontFamily:
              'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
          }}
        >
          Dar.ma
        </span>
      </div>

      <nav className="dari-nav">
        <a
          href="#accueil"
          className="dari-nav-link"
          onClick={(e) => {
            e.preventDefault();
            onGoHome && onGoHome();
          }}
          style={
            activePage === 'home'
              ? { color: '#5b21b6', fontWeight: 700 }
              : undefined
          }
        >
          Accueil
        </a>
        <a
          href="#logements"
          className="dari-nav-link"
          onClick={handleLogementsClick}
          style={
            activePage === 'listings'
              ? {
                  color: '#5b21b6',
                  fontWeight: 700,
                  borderBottom: '2.5px solid #5b21b6',
                  paddingBottom: '4px',
                }
              : undefined
          }
        >
          Logements
        </a>
        <a href="#apropos" className="dari-nav-link">
          À propos
        </a>
        <a href="#contact" className="dari-nav-link">
          Contact
        </a>

        {user?.role === 'owner' && (
          <button
            type="button"
            className="dari-nav-link"
            onClick={() => onSwitchView('owner')}
          >
            Espace Propriétaire
          </button>
        )}

        {user?.role === 'admin' && (
          <button
            type="button"
            className="dari-nav-link"
            onClick={() => onSwitchView('admin')}
          >
            Administration
          </button>
        )}
      </nav>

      <div className="dari-header-right">
        <span className="dari-heart" title="Favoris">
          ♡
        </span>

        {user ? (
          <>
            <span className="dari-user-text">{user.name}</span>
            <button
              type="button"
              onClick={onLogout}
              className="dari-logout-btn"
            >
              Déconnexion
            </button>
          </>
        ) : (
          <button
            type="button"
            onClick={onOpenLogin}
            className="dari-login-btn"
          >
            Se connecter
          </button>
        )}
      </div>
    </header>
  );
}