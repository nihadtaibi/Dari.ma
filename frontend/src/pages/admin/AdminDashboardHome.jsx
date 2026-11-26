export default function AdminDashboardHome({
  propertiesCount,
  reservationsCount,
  pendingCount,
  chartPeriod,
  setChartPeriod,
  currentChart,
  recentProperties,
  onUpdatePropertyStatus,
  onGoProperties,
}) {
  return (
    <div>
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <span className="admin-stat-icon">👤</span>
          <div className="admin-stat-label">Utilisateurs</div>
          <div className="admin-stat-val">2 548</div>
          <div className="admin-trend-up">↑ +12%</div>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-icon">🏠</span>
          <div className="admin-stat-label">Logements</div>
          <div className="admin-stat-val">
            {Math.max(propertiesCount, 1230)}
          </div>
          <div className="admin-trend-up">↑ +8%</div>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-icon">📅</span>
          <div className="admin-stat-label">Réservations</div>
          <div className="admin-stat-val">
            {Math.max(reservationsCount, 3520)}
          </div>
          <div className="admin-trend-up">↑ +15%</div>
        </div>

        <div className="admin-stat-card">
          <span className="admin-stat-icon">💬</span>
          <div className="admin-stat-label">Réclamations</div>
          <div className="admin-stat-val">
            {pendingCount > 0 ? pendingCount : 48}
          </div>
          <div className="admin-trend-down">↓ -5%</div>
        </div>
      </div>

      <div className="admin-bottom-grid">
        <div className="owner-box">
          <div className="owner-box-head">
            <h2 className="owner-box-title">Évolution des réservations</h2>
            <select
              value={chartPeriod}
              onChange={(e) => setChartPeriod(e.target.value)}
              className="admin-select-period"
            >
              <option value="6m">6 mois</option>
              <option value="12m">Trimestre récent</option>
            </select>
          </div>

          <div className="admin-chart-wrap">
            <svg
              viewBox="0 0 326 146"
              className="admin-chart-svg"
              aria-label="Évolution des réservations"
            >
              <defs>
                <linearGradient
                  id="dariAreaGrad"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop
                    offset="0%"
                    stopColor="#7c3aed"
                    stopOpacity="0.28"
                  />
                  <stop
                    offset="100%"
                    stopColor="#7c3aed"
                    stopOpacity="0.02"
                  />
                </linearGradient>
              </defs>
              <polygon
                points={currentChart.area}
                fill="url(#dariAreaGrad)"
              />
              <polyline
                fill="none"
                stroke="#6d28d9"
                strokeWidth="2.5"
                points={currentChart.line}
              />
            </svg>
            <div className="admin-chart-months">
              {currentChart.months.map((m) => (
                <span key={m}>{m}</span>
              ))}
            </div>
          </div>
        </div>

        <div className="owner-box">
          <div className="owner-box-head">
            <h2 className="owner-box-title">Dernières activités</h2>
            <button
              type="button"
              onClick={onGoProperties}
              className="dari-see-more"
            >
              Voir tout →
            </button>
          </div>

          {recentProperties.slice(0, 3).map((prop) => (
            <div key={prop.id} className="admin-activity-item">
              <div className="admin-activity-left">
                <span className="admin-activity-icon">🏠</span>
                <div>
                  <div className="admin-activity-title">{prop.title}</div>
                  <div className="admin-activity-sub">
                    {prop.city} · Statut : <strong>{prop.status}</strong>
                  </div>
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
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}