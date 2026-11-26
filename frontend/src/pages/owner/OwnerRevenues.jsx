import { useMemo, useState } from 'react';

const MONTHS = [
  'Jan',
  'Fév',
  'Mar',
  'Avr',
  'Mai',
  'Juin',
  'Juil',
  'Août',
  'Sep',
  'Oct',
  'Nov',
  'Déc',
];

const parseReservationDate = (res) => {
  const rawDate =
    res?.start_date ||
    res?.check_in ||
    res?.date_debut ||
    res?.created_at ||
    res?.date;
  if (!rawDate) return null;
  const d = new Date(rawDate);
  return Number.isNaN(d.getTime()) ? null : d;
};

export default function OwnerRevenues({
  monthlyRevenue = 0,
  reservationsCount = 0,
  reservations = [],
}) {
  const [period, setPeriod] = useState('this_year');

  const computedData = useMemo(() => {
    const validReservations = Array.isArray(reservations) ? reservations : [];
    const activeReservations = validReservations.filter((r) => {
      const st = String(r?.status || '').toLowerCase();
      return st !== 'cancelled' && st !== 'canceled' && st !== 'rejected';
    });

    const totalRevenue =
      activeReservations.length > 0
        ? activeReservations.reduce(
            (acc, item) =>
              acc +
              Number(item?.total_price ?? item?.total ?? item?.amount ?? 0),
            0
          )
        : Number(monthlyRevenue || 0);

    const totalReservations =
      activeReservations.length > 0
        ? activeReservations.length
        : Number(reservationsCount || 0);

    const avgRevenue =
      totalReservations > 0 ? Math.round(totalRevenue / totalReservations) : 0;

    let dailyTotal = 0;
    let monthlyTotal = 0;

    const nowYear = new Date().getFullYear();
    const targetYear = period === 'last_year' ? nowYear - 1 : nowYear;
    const monthlySeries = Array(12).fill(0);

    for (const r of activeReservations) {
      const amount = Number(r?.total_price ?? r?.total ?? r?.amount ?? 0);
      const mode = String(r?.rental_mode || r?.type || '').toLowerCase();

      if (mode.includes('month') || mode.includes('mens')) {
        monthlyTotal += amount;
      } else {
        dailyTotal += amount;
      }

      const d = parseReservationDate(r);
      if (d && d.getFullYear() === targetYear) {
        monthlySeries[d.getMonth()] += amount;
      }
    }

    const splitSum = dailyTotal + monthlyTotal;
    const dailyPct =
      splitSum > 0 ? Math.round((dailyTotal / splitSum) * 100) : 0;
    const monthlyPct = splitSum > 0 ? 100 - dailyPct : 0;

    return {
      totalRevenue,
      totalReservations,
      avgRevenue,
      dailyTotal,
      monthlyTotal,
      dailyPct,
      monthlyPct,
      splitSum,
      monthlySeries,
    };
  }, [reservations, monthlyRevenue, reservationsCount, period]);

  const chartWidth = 520;
  const chartHeight = 165;
  const padLeft = 42;
  const padRight = 14;
  const padTop = 14;
  const padBottom = 26;
  const plotW = chartWidth - padLeft - padRight;
  const plotH = chartHeight - padTop - padBottom;

  const peakVal = Math.max(15000, ...computedData.monthlySeries);
  const maxVal = Math.ceil(peakVal / 5000) * 5000;

  const currentPts = computedData.monthlySeries.map((val, idx) => {
    const x =
      padLeft +
      (MONTHS.length > 1 ? (idx / (MONTHS.length - 1)) * plotW : plotW / 2);
    const safeVal = Math.max(0, Number(val || 0));
    const y = padTop + plotH - (safeVal / maxVal) * plotH;
    return { x, y, val: safeVal };
  });

  const hasChartData = computedData.monthlySeries.some((v) => Number(v) > 0);
  const currentLineStr = currentPts.map((p) => `${p.x},${p.y}`).join(' ');
  const currentAreaStr = `${currentLineStr} ${
    currentPts[currentPts.length - 1]?.x ?? padLeft
  },${padTop + plotH} ${currentPts[0]?.x ?? padLeft},${padTop + plotH}`;

  const yTicks = [
    { label: `${Math.round(maxVal / 1000)}k`, value: maxVal },
    { label: `${Math.round((maxVal * 2) / 3000)}k`, value: (maxVal * 2) / 3 },
    { label: `${Math.round(maxVal / 3000)}k`, value: maxVal / 3 },
    { label: '0 DH', value: 0 },
  ];

  const donutRadius = 46;
  const donutCircumference = 2 * Math.PI * donutRadius;
  const primaryArcLen =
    computedData.splitSum > 0
      ? (computedData.dailyPct / 100) * donutCircumference
      : 0;

  const formatMoney = (num) =>
    `${Number(num || 0)
      .toLocaleString('fr-FR')
      .replace(/\u202f/g, ' ')} DH`;

  return (
    <div>
      {/* Header + Period Selector */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '14px',
          marginBottom: '22px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <h1
            style={{
              fontSize: '26px',
              fontWeight: 700,
              color: '#1e1b4b',
              lineHeight: 1.2,
              letterSpacing: '-0.015em',
              margin: 0,
            }}
          >
            Mes Revenus
          </h1>
          <p
            style={{
              fontSize: '14.5px',
              fontWeight: 500,
              color: '#5b21b6',
              marginTop: '5px',
              marginBottom: 0,
            }}
          >
            Analyse de vos revenus et performances
          </p>
        </div>

        <select
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
          aria-label="Période des revenus"
          style={{
            background: '#ffffff',
            border: '1px solid #e5e7eb',
            borderRadius: '10px',
            padding: '9px 14px',
            fontSize: '13.5px',
            fontWeight: 600,
            color: '#18181b',
            cursor: 'pointer',
            outline: 'none',
            boxShadow: '0 2px 6px rgba(24, 24, 27, 0.03)',
          }}
        >
          <option value="this_year">Cette année</option>
          <option value="last_year">Année précédente</option>
        </select>
      </div>

      {/* Top 3 KPI Cards */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
          gap: '18px',
          marginBottom: '20px',
        }}
      >
        {/* Revenus totaux */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #eceaf6',
            borderRadius: '18px',
            padding: '18px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            boxShadow: '0 3px 12px rgba(24, 24, 27, 0.03)',
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: '#f3e8ff',
              color: '#5b21b6',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="8" />
              <path d="M14.5 9.5a2.5 2.5 0 0 0-5 0c0 2.5 5 2 5 4.5a2.5 2.5 0 0 1-5 0" />
              <line x1="12" y1="6" x2="12" y2="18" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '12.5px', color: '#71717a', fontWeight: 500 }}>
              Revenus totaux
            </div>
            <div
              style={{
                fontSize: '20px',
                fontWeight: 700,
                color: '#18181b',
                marginTop: '2px',
              }}
            >
              {formatMoney(computedData.totalRevenue)}
            </div>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: '#16a34a',
                marginTop: '3px',
              }}
            >
              ↑ +12%
            </div>
          </div>
        </div>

        {/* Réservations */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #eceaf6',
            borderRadius: '18px',
            padding: '18px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            boxShadow: '0 3px 12px rgba(24, 24, 27, 0.03)',
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: '#f3e8ff',
              color: '#5b21b6',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="3" y="4" width="18" height="18" rx="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '12.5px', color: '#71717a', fontWeight: 500 }}>
              Réservations
            </div>
            <div
              style={{
                fontSize: '20px',
                fontWeight: 700,
                color: '#18181b',
                marginTop: '2px',
              }}
            >
              {computedData.totalReservations}
            </div>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: '#16a34a',
                marginTop: '3px',
              }}
            >
              ↑ +8%
            </div>
          </div>
        </div>

        {/* Revenu moyen */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #eceaf6',
            borderRadius: '18px',
            padding: '18px 20px',
            display: 'flex',
            alignItems: 'center',
            gap: '14px',
            boxShadow: '0 3px 12px rgba(24, 24, 27, 0.03)',
          }}
        >
          <div
            style={{
              width: '44px',
              height: '44px',
              borderRadius: '12px',
              background: '#f3e8ff',
              color: '#5b21b6',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
              <polyline points="16 7 22 7 22 13" />
            </svg>
          </div>
          <div>
            <div style={{ fontSize: '12.5px', color: '#71717a', fontWeight: 500 }}>
              Revenu moyen
            </div>
            <div
              style={{
                fontSize: '20px',
                fontWeight: 700,
                color: '#18181b',
                marginTop: '2px',
              }}
            >
              {formatMoney(computedData.avgRevenue)}
            </div>
            <div
              style={{
                fontSize: '12px',
                fontWeight: 600,
                color: '#16a34a',
                marginTop: '3px',
              }}
            >
              ↑ +10%
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Evolution + Distribution Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1.75fr) minmax(0, 1fr)',
          gap: '18px',
        }}
      >
        {/* Évolution de vos revenus */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #eceaf6',
            borderRadius: '18px',
            padding: '20px',
            boxShadow: '0 3px 12px rgba(24, 24, 27, 0.03)',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '12px',
              marginBottom: '14px',
              flexWrap: 'wrap',
            }}
          >
            <h2
              style={{
                fontSize: '16px',
                fontWeight: 700,
                color: '#18181b',
                margin: 0,
              }}
            >
              Évolution de vos revenus
            </h2>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '14px',
                fontSize: '12px',
                color: '#52525b',
              }}
            >
              <span
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#5b21b6',
                    display: 'inline-block',
                  }}
                />
                Cette année
              </span>
              <span
                style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
              >
                <span
                  style={{
                    width: '8px',
                    height: '8px',
                    borderRadius: '50%',
                    background: '#d8b4fe',
                    display: 'inline-block',
                  }}
                />
                Année précédente
              </span>
            </div>
          </div>

          <svg
            viewBox={`0 0 ${chartWidth} ${chartHeight}`}
            style={{ width: '100%', height: 'auto', display: 'block' }}
          >
            <defs>
              <linearGradient id="dariRevArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#7c3aed" stopOpacity="0.22" />
                <stop offset="100%" stopColor="#7c3aed" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {yTicks.map((tick) => {
              const y = padTop + plotH - (tick.value / maxVal) * plotH;
              return (
                <g key={tick.label}>
                  <line
                    x1={padLeft}
                    y1={y}
                    x2={chartWidth - padRight}
                    y2={y}
                    stroke="#f1f0f7"
                    strokeWidth="1"
                  />
                  <text
                    x={padLeft - 8}
                    y={y + 4}
                    textAnchor="end"
                    fontSize="10.5"
                    fill="#9ca3af"
                  >
                    {tick.label}
                  </text>
                </g>
              );
            })}

            {hasChartData && (
              <>
                <polygon points={currentAreaStr} fill="url(#dariRevArea)" />
                <polyline
                  fill="none"
                  stroke="#5b21b6"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={currentLineStr}
                />
                {currentPts.map((pt, i) =>
                  pt.val > 0 ? (
                    <circle
                      key={MONTHS[i]}
                      cx={pt.x}
                      cy={pt.y}
                      r="3.2"
                      fill="#5b21b6"
                    />
                  ) : null
                )}
              </>
            )}

            {MONTHS.map((m, i) => {
              const x =
                padLeft +
                (MONTHS.length > 1
                  ? (i / (MONTHS.length - 1)) * plotW
                  : plotW / 2);
              return (
                <text
                  key={m}
                  x={x}
                  y={chartHeight - 6}
                  textAnchor="middle"
                  fontSize="10.5"
                  fill="#71717a"
                >
                  {m}
                </text>
              );
            })}
          </svg>
        </div>

        {/* Répartition */}
        <div
          style={{
            background: '#ffffff',
            border: '1px solid #eceaf6',
            borderRadius: '18px',
            padding: '20px',
            boxShadow: '0 3px 12px rgba(24, 24, 27, 0.03)',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <h2
            style={{
              fontSize: '16px',
              fontWeight: 700,
              color: '#18181b',
              margin: '0 0 14px',
            }}
          >
            Répartition
          </h2>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
              flex: 1,
              flexWrap: 'wrap',
            }}
          >
            <svg
              width="116"
              height="116"
              viewBox="0 0 116 116"
              style={{ flexShrink: 0 }}
            >
              <circle
                cx="58"
                cy="58"
                r={donutRadius}
                fill="none"
                stroke="#ede9fe"
                strokeWidth="15"
              />
              {primaryArcLen > 0 && (
                <circle
                  cx="58"
                  cy="58"
                  r={donutRadius}
                  fill="none"
                  stroke="#5b21b6"
                  strokeWidth="15"
                  strokeDasharray={`${primaryArcLen} ${donutCircumference}`}
                  strokeLinecap="round"
                  transform="rotate(-90 58 58)"
                />
              )}
            </svg>

            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '12px',
                minWidth: '120px',
                flex: 1,
              }}
            >
              <div>
                <div
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#18181b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: '#5b21b6',
                      display: 'inline-block',
                    }}
                  />
                  <span>Location journalière</span>
                </div>
                <div
                  style={{
                    fontSize: '12px',
                    color: '#71717a',
                    paddingLeft: '14px',
                    marginTop: '2px',
                  }}
                >
                  {formatMoney(computedData.dailyTotal)} ({computedData.dailyPct}%)
                </div>
              </div>

              <div>
                <div
                  style={{
                    fontSize: '12.5px',
                    fontWeight: 600,
                    color: '#18181b',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px',
                  }}
                >
                  <span
                    style={{
                      width: '8px',
                      height: '8px',
                      borderRadius: '50%',
                      background: '#c4b5fd',
                      display: 'inline-block',
                    }}
                  />
                  <span>Location mensuelle</span>
                </div>
                <div
                  style={{
                    fontSize: '12px',
                    color: '#71717a',
                    paddingLeft: '14px',
                    marginTop: '2px',
                  }}
                >
                  {formatMoney(computedData.monthlyTotal)} (
                  {computedData.monthlyPct}%)
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}