function BrandLogoDarMa() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
      <svg width="34" height="34" viewBox="0 0 36 36" fill="none" aria-hidden="true">
        <path
          d="M5 15.5L18 5.5L31 15.5V29.5C31 30.3284 30.3284 31 29.5 31H6.5C5.67157 31 5 30.3284 5 29.5V15.5Z"
          stroke="#4c1d95"
          strokeWidth="2.8"
          strokeLinejoin="round"
        />
        <path
          d="M14.5 31V22.5C14.5 21.6716 15.1716 21 16 21H20C20.8284 21 21.5 21.6716 21.5 22.5V31"
          stroke="#6d28d9"
          strokeWidth="2.4"
          strokeLinejoin="round"
        />
      </svg>
      <span
        style={{
          fontSize: '22px',
          fontWeight: 800,
          letterSpacing: '-0.02em',
          lineHeight: 1,
        }}
      >
        <span style={{ color: '#18181b' }}>Dar</span>
        <span style={{ color: '#4c1d95' }}>.ma</span>
      </span>
    </div>
  );
}

function NavDashboardIcon({ active }) {
  if (active) {
    return (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="#ffffff" aria-hidden="true">
        <path d="M12 3.2L3 10.5V20.5C3 21.0523 3.44772 21.5 4 21.5H9.5V15H14.5V21.5H20C20.5523 21.5 21 21.0523 21 20.5V10.5L12 3.2Z" />
      </svg>
    );
  }
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3.5 10.5L12 3.5L20.5 10.5V20C20.5 20.5523 20.0523 21 19.5 21H4.5C3.94772 21 3.5 20.5523 3.5 20V10.5Z"
        stroke="#4c1d95"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9.5 21V14.5H14.5V21"
        stroke="#4c1d95"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NavListingsIcon({ active }) {
  const color = active ? '#ffffff' : '#4c1d95';
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M4 11L12 4.5L20 11V19.5C20 20.0523 19.5523 20.5 19 20.5H5C4.44772 20.5 4 20.0523 4 19.5V11Z"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M10 20.5V15H14V20.5"
        stroke={color}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function NavReservationsIcon({ active }) {
  const color = active ? '#ffffff' : '#4c1d95';
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect
        x="4"
        y="5.5"
        width="16"
        height="14.5"
        rx="2.5"
        stroke={color}
        strokeWidth="2"
      />
      <path d="M4 10H20" stroke={color} strokeWidth="2" />
      <path
        d="M8.5 3.5V7.5M15.5 3.5V7.5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function NavRevenueIcon({ active }) {
  const color = active ? '#ffffff' : '#4c1d95';
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="7.5" r="3" stroke={color} strokeWidth="1.9" />
      <path
        d="M6.5 19.5C7.4 16.9 9.5 15.5 12 15.5C14.5 15.5 16.6 16.9 17.5 19.5"
        stroke={color}
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <path
        d="M17.5 8.5V14.5M19.3 10C19.3 9.2 18.5 8.7 17.5 8.7C16.5 8.7 15.7 9.2 15.7 10C15.7 11.2 19.3 11.2 19.3 12.6C19.3 13.4 18.5 13.9 17.5 13.9C16.5 13.9 15.7 13.4 15.7 12.6"
        stroke={color}
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function NavProfileIcon({ active }) {
  const color = active ? '#ffffff' : '#4c1d95';
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <circle cx="12" cy="8.5" r="3.5" stroke={color} strokeWidth="2" />
      <path
        d="M5.5 19.5C6.8 16.8 9.2 15.5 12 15.5C14.8 15.5 17.2 16.8 18.5 19.5"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M14 8L18 12L14 16"
        stroke="#4c1d95"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M18 12H9"
        stroke="#4c1d95"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M11 4.5H6.5C5.67157 4.5 5 5.17157 5 6V18C5 18.8284 5.67157 19.5 6.5 19.5H11"
        stroke="#4c1d95"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BellIcon() {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 3.5C8.68629 3.5 6 6.18629 6 9.5V13.8L4.2 16.2C3.89069 16.6124 4.18482 17.2 4.7 17.2H19.3C19.8152 17.2 20.1093 16.6124 19.8 16.2L18 13.8V9.5C18 6.18629 15.3137 3.5 12 3.5Z"
        stroke="#4c1d95"
        strokeWidth="1.9"
        strokeLinejoin="round"
      />
      <path
        d="M9.8 18.5C10.2 19.6 11.0 20.2 12 20.2C13.0 20.2 13.8 19.6 14.2 18.5"
        stroke="#4c1d95"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
    </svg>
  );
}

const MENU_ITEMS = [
  { id: 'dashboard', label: 'Tableau de bord', Icon: NavDashboardIcon },
  { id: 'logements', label: 'Mes logements', Icon: NavListingsIcon },
  { id: 'reservations', label: 'Mes réservations', Icon: NavReservationsIcon },
  { id: 'revenus', label: 'Mes revenus', Icon: NavRevenueIcon },
  { id: 'profil', label: 'Mon profil', Icon: NavProfileIcon },
];

export default function OwnerLayout({
  user,
  activeTab,
  onSelectTab,
  onLogout,
  children,
}) {
  const firstName = user?.name ? user.name.split(' ')[0] : '';
  const isDashboard = activeTab === 'dashboard';

  return (
    <div className="owner-layout">
      <aside className="owner-sidebar" style={{ background: '#f8f7fc' }}>
        <div>
          <div
            className="owner-brand"
            onClick={() => onSelectTab('dashboard')}
            style={{ padding: '8px 10px 24px' }}
          >
            <BrandLogoDarMa />
          </div>

          <nav className="owner-menu" style={{ gap: '10px' }}>
            {MENU_ITEMS.map(({ id, label, Icon }) => {
              const isActive = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => onSelectTab(id)}
                  className={`owner-menu-btn ${
                    isActive ? 'owner-menu-active' : ''
                  }`}
                  style={
                    isActive
                      ? {
                          background: '#5b21b6',
                          color: '#ffffff',
                          borderRadius: '14px',
                          padding: '14px 16px',
                          fontSize: '15px',
                          fontWeight: 600,
                        }
                      : {
                          color: '#4c1d95',
                          borderRadius: '14px',
                          padding: '14px 16px',
                          fontSize: '15px',
                          fontWeight: 500,
                        }
                  }
                >
                  <Icon active={isActive} />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <button
          type="button"
          onClick={onLogout}
          style={{
            width: '100%',
            border: 'none',
            background: 'transparent',
            color: '#4c1d95',
            padding: '14px 16px',
            borderRadius: '12px',
            fontSize: '15px',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
          }}
        >
          <LogoutIcon />
          <span>Déconnexion</span>
        </button>
      </aside>

      <main className="owner-main">
        {isDashboard ? (
          <header
            className="owner-topbar"
            style={{
              background: 'transparent',
              border: 'none',
              boxShadow: 'none',
              display: 'flex',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
              marginBottom: '18px',
            }}
          >
            <div>
              <h1
                className="owner-greet"
                style={{
                  fontSize: '32px',
                  fontWeight: 800,
                  lineHeight: 1.15,
                  letterSpacing: '-0.02em',
                  margin: 0,
                }}
              >
                {firstName ? `Bonjour, ${firstName}` : 'Bonjour'}
              </h1>
              <p
                className="owner-sub"
                style={{
                  fontSize: '15px',
                  lineHeight: 1.4,
                  marginTop: '4px',
                  marginBottom: 0,
                }}
              >
                Voici un aperçu de votre activité
              </p>
            </div>

            <div
              className="owner-top-actions"
              style={{ display: 'flex', alignItems: 'center', gap: '12px' }}
            >
              <button
                type="button"
                aria-label="Notifications"
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '6px',
                }}
              >
                <BellIcon />
              </button>

              <div
                title={user?.name || 'Profil'}
                className="owner-avatar-placeholder"
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  overflow: 'hidden',
                  backgroundColor: '#f4f4f5',
                  border: '1px solid #e4e4e7',
                  flexShrink: 0,
                }}
              />
            </div>
          </header>
        ) : null}

        {children}
      </main>
    </div>
  );
}