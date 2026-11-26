export default function LoginModal({
  isOpen,
  onClose,
  onSubmit,
  email,
  setEmail,
  password,
  setPassword,
  authError,
}) {
  if (!isOpen) return null;

  return (
    <div className="dari-modal-backdrop" onClick={onClose}>
      <div className="dari-modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="dari-modal-head">
          <h3 className="dari-modal-title">Connexion</h3>
          <button
            type="button"
            onClick={onClose}
            className="dari-close-btn"
            aria-label="Fermer"
          >
            ✕
          </button>
        </div>

        <form onSubmit={onSubmit} className="dari-modal-form">
          <label htmlFor="login-email" className="dari-modal-label">
            Email
          </label>
          <input
            id="login-email"
            type="email"
            placeholder="exemple@dari.ma"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="dari-modal-input"
          />

          <label htmlFor="login-password" className="dari-modal-label">
            Mot de passe
          </label>
          <input
            id="login-password"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="dari-modal-input"
          />

          {authError && <p className="dari-err-text">{authError}</p>}

          <button type="submit" className="dari-login-btn">
            Se connecter
          </button>
        </form>
      </div>
    </div>
  );
}