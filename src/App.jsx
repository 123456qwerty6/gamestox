import { useState, useEffect } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  getDoc,
  getDocs,
  query,
  where,
  arrayUnion,
  arrayRemove,
} from 'firebase/firestore';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import './App.css';

const firebaseConfig = {
  apiKey: 'AIzaSyBl3w5TZ7flwkeoJ6SGUZZoXFmeIKieZFE',
  authDomain: 'gamestox.firebaseapp.com',
  projectId: 'gamestox',
  storageBucket: 'gamestox.firebasestorage.app',
  messagingSenderId: '125113141786',
  appId: '1:125113141786:web:b52a271546231909545fa3',
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const googleProvider = new GoogleAuthProvider();

const steamCover = (appId) =>
  `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appId}/header.jpg`;

const INITIAL_GAMES = [
  {
    id: 'fortnite',
    source: 'fortnite',
    ticker: 'FN',
    title: 'Fortnite (Battle Royale)',
    genre: 'Battle Royale',
    badge: '🪂 Epic Mega-Hit',
    coverUrl: 'https://upload.wikimedia.org/wikipedia/en/a/ae/Fortnite_Save_The_World.jpg',
    gradient: 'linear-gradient(135deg, #2563eb, #7c3aed)',
  },
  {
    id: 'cs2',
    source: 'steam',
    appId: 730,
    ticker: 'CS2',
    title: 'Counter-Strike 2',
    genre: 'Tactical Shooter',
    badge: '🔥 Steam #1',
    coverUrl: steamCover(730),
    gradient: 'linear-gradient(135deg, #d97706, #78350f)',
  },
  {
    id: 'pubg',
    source: 'steam',
    appId: 578080,
    ticker: 'PUBG',
    title: 'PUBG: BATTLEGROUNDS',
    genre: 'Battle Royale',
    badge: '🪖 Battle Royale',
    coverUrl: steamCover(578080),
    gradient: 'linear-gradient(135deg, #ca8a04, #422006)',
  },
  {
    id: 'dota2',
    source: 'steam',
    appId: 570,
    ticker: 'DOTA',
    title: 'Dota 2',
    genre: 'MOBA',
    badge: '🏆 Esports Giant',
    coverUrl: steamCover(570),
    gradient: 'linear-gradient(135deg, #b91c1c, #31102f)',
  },
  {
    id: 'rivals',
    source: 'steam',
    appId: 2767030,
    ticker: 'MRVL',
    title: 'Marvel Rivals',
    genre: 'Hero Shooter',
    badge: '🦸 Hero Shooter',
    coverUrl: steamCover(2767030),
    gradient: 'linear-gradient(135deg, #2563eb, #1e1b4b)',
  },
  {
    id: 'minecraft',
    source: 'minecraft',
    serverIp: 'mc.hypixel.net',
    ticker: 'MC',
    title: 'Minecraft (Hypixel Live)',
    genre: 'Sandbox / Multiplayer',
    badge: '⛏️ Live Server Pulse',
    coverUrl:
      'https://www.minecraft.net/content/dam/games/minecraft/key-art/Vanilla-PMP_Collection-Carousel-0_Buzzy-Bees_1280x768.jpg',
    gradient: 'linear-gradient(135deg, #16a34a, #14532d)',
  },
  {
    id: 'apex',
    source: 'steam',
    appId: 1172470,
    ticker: 'APEX',
    title: 'Apex Legends',
    genre: 'Battle Royale',
    badge: '🎯 Arena Shooter',
    coverUrl: steamCover(1172470),
    gradient: 'linear-gradient(135deg, #e11d48, #4c0519)',
  },
  {
    id: 'rust',
    source: 'steam',
    appId: 252490,
    ticker: 'RUST',
    title: 'Rust',
    genre: 'Survival',
    badge: '🪓 High Volatility',
    coverUrl: steamCover(252490),
    gradient: 'linear-gradient(135deg, #ea580c, #431407)',
  },
  {
    id: 'hd2',
    source: 'steam',
    appId: 553850,
    ticker: 'HD2',
    title: 'Helldivers 2',
    genre: 'Co-op Shooter',
    badge: '🚀 Co-op Action',
    coverUrl: steamCover(553850),
    gradient: 'linear-gradient(135deg, #eab308, #1e293b)',
  },
  {
    id: 'elden',
    source: 'steam',
    appId: 1245620,
    ticker: 'ELDN',
    title: 'Elden Ring',
    genre: 'Action RPG',
    badge: '⚔️ Action RPG',
    coverUrl: steamCover(1245620),
    gradient: 'linear-gradient(135deg, #059669, #064e3b)',
  },
  {
    id: 'balatro',
    source: 'steam',
    appId: 2379780,
    ticker: 'BLTR',
    title: 'Balatro',
    genre: 'Indie Roguelike',
    badge: '🃏 Indie Hit',
    coverUrl: steamCover(2379780),
    gradient: 'linear-gradient(135deg, #dc2626, #312e81)',
  },
  {
    id: 'gtav',
    source: 'steam',
    appId: 271590,
    ticker: 'GTAV',
    title: 'Grand Theft Auto V',
    genre: 'Open World',
    badge: '🚔 Crime Classic',
    coverUrl: steamCover(271590),
    gradient: 'linear-gradient(135deg, #15803d, #14532d)',
  },
  {
    id: 'cod',
    source: 'steam',
    appId: 1938090,
    ticker: 'COD',
    title: 'Call of Duty',
    genre: 'FPS / Warzone',
    badge: '🎖️ AAA Shooter',
    coverUrl: steamCover(1938090),
    gradient: 'linear-gradient(135deg, #4d7c0f, #1a2e05)',
  },
  {
    id: 'tf2',
    source: 'steam',
    appId: 440,
    ticker: 'TF2',
    title: 'Team Fortress 2',
    genre: 'Class Shooter',
    badge: '🎩 Valve Legend',
    coverUrl: steamCover(440),
    gradient: 'linear-gradient(135deg, #b45309, #451a03)',
  },
  {
    id: 'dbd',
    source: 'steam',
    appId: 381210,
    ticker: 'DBD',
    title: 'Dead by Daylight',
    genre: 'Asymmetric Horror',
    badge: '🪝 Horror Hit',
    coverUrl: steamCover(381210),
    gradient: 'linear-gradient(135deg, #991b1b, #1f2937)',
  },
  {
    id: 'warframe',
    source: 'steam',
    appId: 230410,
    ticker: 'WRFM',
    title: 'Warframe',
    genre: 'Sci-Fi Looter',
    badge: '🥷 Space Ninja',
    coverUrl: steamCover(230410),
    gradient: 'linear-gradient(135deg, #0284c7, #0f172a)',
  },
  {
    id: 'bg3',
    source: 'steam',
    appId: 1086940,
    ticker: 'BG3',
    title: "Baldur's Gate 3",
    genre: 'CRPG',
    badge: '🐉 GOTY Winner',
    coverUrl: steamCover(1086940),
    gradient: 'linear-gradient(135deg, #7e22ce, #1e1b4b)',
  },
  {
    id: 'bloxfruits',
    source: 'roblox',
    universeId: 994732206,
    ticker: 'BLOX',
    title: 'Blox Fruits (Roblox)',
    genre: 'Anime Action RPG',
    badge: '🏴‍☠️ Roblox Mega-Hit',
    coverUrl: '',
    gradient: 'linear-gradient(135deg, #2563eb, #0f172a)',
  },
  {
    id: 'brookhaven',
    source: 'roblox',
    universeId: 1686885941,
    ticker: 'BRKH',
    title: 'Brookhaven RP (Roblox)',
    genre: 'Social Roleplay',
    badge: '🏡 Roblox #1 RP',
    coverUrl: '',
    gradient: 'linear-gradient(135deg, #0d9488, #134e4a)',
  },
];

const calcPrice = (players) => Number(Math.max(0.5, players / 1000).toFixed(2));

const getTodayKey = () => new Date().toISOString().slice(0, 10);

const formatTimeAgo = (ts) => {
  if (!ts) return '';
  const diffMin = Math.max(0, Math.floor((Date.now() - ts) / 60000));
  if (diffMin < 1) return 'just now';
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
};

function InteractiveRealChart({ realHistory, hourlyHistory, avgBuyPrice, livePrice }) {
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [chartMode, setChartMode] = useState('price');
  const [timeframe, setTimeframe] = useState('1D');

  const sourceSeries =
    timeframe === '1D'
      ? (realHistory || []).slice(-288)
      : hourlyHistory && hourlyHistory.length > 1
      ? hourlyHistory.slice(timeframe === '1W' ? -168 : -720)
      : (realHistory || []).slice(-288);

  if (!sourceSeries || sourceSeries.length === 0) {
    return (
      <div
        style={{
          height: '230px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          color: '#8b949e',
        }}
      >
        Waiting for 24/7 cloud collector to record first tick...
      </div>
    );
  }

  const series =
    sourceSeries.length === 1
      ? [
          { ...sourceSeries[0], timeLabel: `${sourceSeries[0].timeLabel} (Start)` },
          { ...sourceSeries[0], timeLabel: `${sourceSeries[0].timeLabel} (Latest)` },
        ]
      : sourceSeries;

  const width = 700;
  const height = 220;
  const padLeft = 14;
  const padRight = 62;
  const padTop = 22;
  const padBottom = 26;
  const chartW = width - padLeft - padRight;
  const chartH = height - padTop - padBottom;

  const rawPrimary = series.map((d, idx) => {
    if (chartMode === 'price') {
      if (idx === series.length - 1 && livePrice > 0) return livePrice;
      return calcPrice(d.fairPlayers ?? d.rollingAvg ?? d.players);
    }
    return d.players;
  });

  // Exponential smoothing on price line to eliminate 5-minute sawtooth noise
  const primaryValues =
    chartMode === 'price'
      ? rawPrimary.reduce((acc, val, i) => {
          if (i === 0 || i === rawPrimary.length - 1) {
            acc.push(val);
          } else {
            acc.push(Number((0.35 * val + 0.65 * acc[i - 1]).toFixed(2)));
          }
          return acc;
        }, [])
      : rawPrimary;

  const yesterdayValues =
    chartMode === 'compare'
      ? series.map((d) => (typeof d.yesterdayPlayers === 'number' ? d.yesterdayPlayers : null))
      : [];

  const validYesterday = yesterdayValues.filter((v) => v !== null);
  const allValsForScale =
    chartMode === 'compare' && validYesterday.length > 0
      ? [...primaryValues, ...validYesterday]
      : primaryValues;

  const avgPrimary =
    primaryValues.reduce((a, b) => a + b, 0) / (primaryValues.length || 1);

  const rawMin = Math.min(...allValsForScale, avgPrimary);
  const rawMax = Math.max(...allValsForScale, avgPrimary);
  const spread = rawMax - rawMin || Math.max(0.5, rawMax * 0.005);
  const minVal = rawMin - spread * 0.22;
  const maxVal = rawMax + spread * 0.22;
  const range = maxVal - minVal || 1;

  const getX = (idx) => padLeft + (idx / (series.length - 1)) * chartW;
  const getY = (val) => padTop + chartH - ((val - minVal) / range) * chartH;

  const coords = series.map((d, i) => ({
    x: getX(i),
    y: getY(primaryValues[i]),
    val: primaryValues[i],
    yestVal: yesterdayValues[i] ?? null,
    livePlayers: d.players,
    price:
      chartMode === 'price'
        ? primaryValues[i]
        : i === series.length - 1 && livePrice > 0
        ? livePrice
        : calcPrice(d.fairPlayers ?? d.rollingAvg ?? d.players),
    timeLabel: d.timeLabel || (d.ts ? new Date(d.ts).toLocaleDateString() : ''),
  }));

  const linePath = coords.map((c, i) => `${i === 0 ? 'M' : 'L'} ${c.x} ${c.y}`).join(' ');
  const areaPath = `${linePath} L ${coords[coords.length - 1].x} ${padTop + chartH} L ${
    coords[0].x
  } ${padTop + chartH} Z`;

  let yesterdayPath = '';
  if (chartMode === 'compare') {
    let penDown = false;
    coords.forEach((c) => {
      if (c.yestVal !== null) {
        const yY = getY(c.yestVal);
        yesterdayPath += `${penDown ? 'L' : 'M'} ${c.x} ${yY} `;
        penDown = true;
      } else {
        penDown = false;
      }
    });
  }

  const activeIdx =
    selectedIndex !== null && selectedIndex < coords.length ? selectedIndex : coords.length - 1;
  const activePt = coords[activeIdx];

  const isPositive =
    chartMode === 'compare' && activePt.yestVal
      ? activePt.val >= activePt.yestVal
      : activePt.val >= coords[0].val;

  const strokeColor = isPositive ? '#3fb950' : '#f85149';

  const buyY =
    chartMode === 'price' && avgBuyPrice && avgBuyPrice >= minVal && avgBuyPrice <= maxVal
      ? getY(avgBuyPrice)
      : null;

  const formatAxis = (v) =>
    chartMode === 'price' ? `$${v.toFixed(2)}` : `${(v / 1000).toFixed(0)}k`;

  const hasMultiWeekData = hourlyHistory && hourlyHistory.length > 24;

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          marginBottom: '10px',
        }}
      >
        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
          {[
            { id: 'price', label: '📈 Price' },
            { id: 'compare', label: '⚔️ vs. Yesterday' },
            { id: 'live', label: '👥 Players' },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => {
                setChartMode(tab.id);
                setSelectedIndex(null);
              }}
              style={{
                padding: '6px 10px',
                borderRadius: '6px',
                border: chartMode === tab.id ? '1px solid #58a6ff' : '1px solid #30363d',
                background: chartMode === tab.id ? '#1f2937' : '#0d1117',
                color: chartMode === tab.id ? '#58a6ff' : '#8b949e',
                fontSize: '0.78rem',
                fontWeight: 700,
                cursor: 'pointer',
              }}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '4px' }}>
          {['1D', '1W', '1M'].map((tf) => (
            <button
              key={tf}
              onClick={() => {
                setTimeframe(tf);
                setSelectedIndex(null);
              }}
              style={{
                padding: '5px 10px',
                borderRadius: '6px',
                border: timeframe === tf ? '1px solid #3fb950' : '1px solid #30363d',
                background: timeframe === tf ? 'rgba(63, 185, 80, 0.14)' : '#0d1117',
                color: timeframe === tf ? '#3fb950' : '#8b949e',
                fontSize: '0.76rem',
                fontWeight: 800,
                cursor: 'pointer',
              }}
            >
              {tf}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: '10px', marginBottom: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'baseline', gap: '12px', flexWrap: 'wrap' }}>
          {chartMode === 'price' && (
            <>
              <span style={{ fontSize: '1.45rem', fontWeight: 800, color: '#f0f6fc' }}>
                ${activePt.price.toFixed(2)}
              </span>
              <span style={{ fontSize: '0.9rem', color: '#8b949e' }}>
                👥 {activePt.livePlayers.toLocaleString()} live players
              </span>
            </>
          )}

          {chartMode === 'compare' && (
            <>
              <span style={{ fontSize: '1.25rem', fontWeight: 800, color: '#f0f6fc' }}>
                Today: {activePt.livePlayers.toLocaleString()}
              </span>
              {activePt.yestVal ? (
                <span style={{ fontSize: '0.95rem', color: isPositive ? '#3fb950' : '#f85149', fontWeight: 700 }}>
                  vs. Yesterday: {activePt.yestVal.toLocaleString()} (
                  {(((activePt.livePlayers - activePt.yestVal) / activePt.yestVal) * 100).toFixed(1)}%)
                </span>
              ) : (
                <span style={{ fontSize: '0.85rem', color: '#d29922' }}>
                  Collecting 24h baseline for yesterday's dotted line...
                </span>
              )}
            </>
          )}

          {chartMode === 'live' && (
            <span style={{ fontSize: '1.35rem', fontWeight: 800, color: '#f0f6fc' }}>
              👥 {activePt.livePlayers.toLocaleString()} live concurrent players
            </span>
          )}
        </div>

        <div style={{ fontSize: '0.78rem', color: '#8b949e' }}>
          {selectedIndex !== null ? `📌 ${activePt.timeLabel}` : `🟢 ${activePt.timeLabel}`}
        </div>
      </div>

      {timeframe !== '1D' && !hasMultiWeekData && (
        <div style={{ fontSize: '0.76rem', color: '#d29922', marginBottom: '6px' }}>
          ⏳ Building {timeframe} history—chart expands automatically as each new hour is recorded.
        </div>
      )}

      <svg
        viewBox={`0 0 ${width} ${height}`}
        style={{ width: '100%', height: '220px', cursor: 'crosshair', userSelect: 'none' }}
        onMouseLeave={() => setSelectedIndex(null)}
      >
        <defs>
          <linearGradient id="realAreaGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.25" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((ratio, idx) => {
          const gy = padTop + chartH * ratio;
          const valAtLine = maxVal - range * ratio;
          return (
            <g key={idx}>
              <line x1={padLeft} y1={gy} x2={width - padRight} y2={gy} stroke="#21262d" strokeWidth="1" />
              <text x={width - padRight + 6} y={gy + 4} fill="#6e7681" fontSize="10">
                {formatAxis(valAtLine)}
              </text>
            </g>
          );
        })}

        {buyY !== null && (
          <>
            <line
              x1={padLeft}
              y1={buyY}
              x2={width - padRight}
              y2={buyY}
              stroke="#58a6ff"
              strokeWidth="1.5"
              strokeDasharray="3,3"
            />
            <text x={padLeft + 4} y={buyY - 5} fill="#58a6ff" fontSize="10" fontWeight="700">
              Your Avg Buy (${avgBuyPrice.toFixed(2)})
            </text>
          </>
        )}

        {chartMode === 'compare' && yesterdayPath && (
          <path
            d={yesterdayPath}
            fill="none"
            stroke="#8b949e"
            strokeWidth="2"
            strokeDasharray="5,5"
          />
        )}

        <path d={areaPath} fill="url(#realAreaGrad)" />
        <path
          d={linePath}
          fill="none"
          stroke={strokeColor}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        <circle
          cx={activePt.x}
          cy={activePt.y}
          r="5.5"
          fill={strokeColor}
          stroke="#0d1117"
          strokeWidth="2"
        />

        <line
          x1={activePt.x}
          y1={padTop}
          x2={activePt.x}
          y2={padTop + chartH}
          stroke="#8b949e"
          strokeWidth="1"
          strokeDasharray="3,3"
        />

        {coords.map((c, idx) => {
          const colWidth = chartW / coords.length;
          return (
            <rect
              key={idx}
              x={c.x - colWidth / 2}
              y={padTop}
              width={colWidth}
              height={chartH}
              fill="transparent"
              onMouseEnter={() => setSelectedIndex(idx)}
              onClick={() => setSelectedIndex(idx)}
            />
          );
        })}
      </svg>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          fontSize: '0.78rem',
          color: '#8b949e',
          marginTop: '4px',
        }}
      >
        <span>{series[0]?.timeLabel}</span>
        <span>
          {chartMode === 'compare'
            ? 'Solid = Today • Dotted = Same Time Yesterday'
            : `${timeframe} Smoothed Chart • Hover or tap to inspect`}
        </span>
        <span>{series[series.length - 1]?.timeLabel}</span>
      </div>
    </div>
  );
}

function HowItWorksModal({ onClose }) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-box"
        style={{ maxWidth: '480px', padding: '26px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '14px',
          }}
        >
          <h2>How GameStox Works</h2>
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', color: '#c9d1d9', fontSize: '0.93rem', lineHeight: 1.5 }}>
          <p>
            <strong>1. Powered by Real Players:</strong> Every 5 minutes, our 24/7 cloud collector pulls live player counts from Steam, Epic Games, Roblox, and Hypixel.
          </p>
          <p>
            <strong>2. Now vs. Yesterday Pricing:</strong> Instead of letting people cheat by buying at 3 AM and selling at 7 PM, prices compare <strong>right now</strong> against the <strong>exact same time yesterday</strong>. If a game beats yesterday's pace (new update, weekend surge, viral stream), its stock jumps immediately.
          </p>
          <p>
            <strong>3. Daily Call (+$250 Bonus):</strong> Once per day on the Market tab, predict whether a game's price will be <strong>Higher</strong> or <strong>Lower</strong> 24 hours later to earn +$250 and build your streak.
          </p>
          <p style={{ fontSize: '0.82rem', color: '#8b949e', borderTop: '1px solid #21262d', paddingTop: '10px' }}>
            🚧 <strong>Beta Notice:</strong> GameStox is currently in Beta. Wallets and leaderboards may be reset before v1.0.
          </p>
        </div>
      </div>
    </div>
  );
}

function AuthModal({ onClose }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleGoogleLogin = async () => {
    setError('');
    setSubmitting(true);
    try {
      await signInWithPopup(auth, googleProvider);
      onClose();
    } catch (err) {
      setError(err.message.replace('Firebase: ', ''));
    } finally {
      setSubmitting(false);
    }
  };

  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (isSignUp) {
        await createUserWithEmailAndPassword(auth, email, password);
      } else {
        await signInWithEmailAndPassword(auth, email, password);
      }
      onClose();
    } catch (err) {
      setError(err.message.replace('Firebase: ', ''));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal-box"
        style={{ maxWidth: '420px', padding: '28px' }}
        onClick={(e) => e.stopPropagation()}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '16px',
          }}
        >
          <h2>{isSignUp ? 'Create GameStox Account' : 'Sign In to Trade'}</h2>
          <button className="close-btn" onClick={onClose}>
            ✕
          </button>
        </div>

        <p style={{ color: '#8b949e', fontSize: '0.9rem', marginBottom: '18px' }}>
          New accounts start with <strong>$10,000.00</strong> in cloud-saved trading cash.
        </p>

        <button
          type="button"
          onClick={handleGoogleLogin}
          disabled={submitting}
          style={{
            width: '100%',
            padding: '12px',
            borderRadius: '8px',
            border: '1px solid #30363d',
            background: '#f0f6fc',
            color: '#0d1117',
            fontWeight: 700,
            fontSize: '0.95rem',
            cursor: 'pointer',
            marginBottom: '16px',
          }}
        >
          Continue with Google
        </button>

        <div
          style={{
            textAlign: 'center',
            color: '#8b949e',
            fontSize: '0.8rem',
            marginBottom: '16px',
          }}
        >
          OR WITH EMAIL
        </div>

        <form onSubmit={handleEmailSubmit}>
          <input
            type="email"
            placeholder="Email address"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="amount-input"
            style={{ marginBottom: '10px' }}
          />
          <input
            type="password"
            placeholder="Password (min 6 characters)"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="amount-input"
            style={{ marginBottom: '14px' }}
          />

          {error && (
            <div style={{ color: '#f85149', fontSize: '0.85rem', marginBottom: '12px' }}>
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="action-btn buy-btn"
            style={{ width: '100%' }}
          >
            {submitting ? 'Please wait...' : isSignUp ? 'Create Account ($10k)' : 'Sign In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '14px', fontSize: '0.88rem', color: '#8b949e' }}>
          {isSignUp ? 'Already have an account? ' : "Don't have an account? "}
          <button
            type="button"
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError('');
            }}
            style={{
              background: 'none',
              border: 'none',
              color: '#58a6ff',
              fontWeight: 700,
              cursor: 'pointer',
            }}
          >
            {isSignUp ? 'Sign In' : 'Sign Up'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showHelpModal, setShowHelpModal] = useState(false);
  const [toast, setToast] = useState(null);

  const [historyMap, setHistoryMap] = useState({});
  const [hourlyMap, setHourlyMap] = useState({});
  const [cash, setCash] = useState(10000);
  const [portfolio, setPortfolio] = useState({});
  const [displayName, setDisplayName] = useState('');
  const [friendIds, setFriendIds] = useState([]);
  const [friendsData, setFriendsData] = useState({});
  const [allUsers, setAllUsers] = useState([]);
  const [recentTrades, setRecentTrades] = useState([]);

  // Daily Call state
  const [dailyCall, setDailyCall] = useState(null);
  const [callStreak, setCallStreak] = useState(0);
  const [callGameId, setCallGameId] = useState('cs2');

  const [friendSearch, setFriendSearch] = useState('');
  const [friendMsg, setFriendMsg] = useState('');
  const [newNameInput, setNewNameInput] = useState('');
  const [nameMsg, setNameMsg] = useState('');

  const [activeTab, setActiveTab] = useState('market');
  const [leaderboardScope, setLeaderboardScope] = useState('global');
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('default');
  const [selectedGameId, setSelectedGameId] = useState(null);
  const [tradeAmount, setTradeAmount] = useState('500');
  const [isLoading, setIsLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);

  const showToast = (message, type = 'buy') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3200);
  };

  useEffect(() => {
    const unsubAuth = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsubAuth();
  }, []);

  useEffect(() => {
    if (!authReady) return;

    if (!user) {
      setCash(10000);
      setPortfolio({});
      setDisplayName('');
      setFriendIds([]);
      setFriendsData({});
      setAllUsers([]);
      setRecentTrades([]);
      setDailyCall(null);
      setCallStreak(0);
      return;
    }

    const userDocRef = doc(db, 'users', user.uid);
    let unsubUser = () => {};

    const initAndSubscribeUser = async () => {
      try {
        const snap = await getDoc(userDocRef);
        const defaultName = user.displayName || user.email?.split('@')[0] || 'Trader';

        if (!snap.exists()) {
          await setDoc(userDocRef, {
            displayName: defaultName,
            nameLower: defaultName.toLowerCase(),
            cash: 10000,
            portfolio: {},
            friends: [],
            recentTrades: [],
            callStreak: 0,
            createdAt: Date.now(),
          });
        } else if (!snap.data().nameLower) {
          const existingName = snap.data().displayName || defaultName;
          await setDoc(
            userDocRef,
            { displayName: existingName, nameLower: existingName.toLowerCase() },
            { merge: true }
          );
        }

        unsubUser = onSnapshot(userDocRef, (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            const currentName = data.displayName || defaultName;
            setCash(typeof data.cash === 'number' ? data.cash : 10000);
            setPortfolio(data.portfolio || {});
            setDisplayName(currentName);
            setNewNameInput((prev) => (prev === '' ? currentName : prev));
            setFriendIds(Array.isArray(data.friends) ? data.friends : []);
            setRecentTrades(Array.isArray(data.recentTrades) ? data.recentTrades : []);
            setDailyCall(data.dailyCall || null);
            setCallStreak(typeof data.callStreak === 'number' ? data.callStreak : 0);
          }
        });
      } catch (err) {
        console.error('Failed loading user portfolio:', err);
      }
    };

    initAndSubscribeUser();
    return () => unsubUser();
  }, [user, authReady]);

  useEffect(() => {
    if (!user || friendIds.length === 0) {
      setFriendsData({});
      return;
    }

    const unsubs = friendIds.map((fUid) =>
      onSnapshot(doc(db, 'users', fUid), (docSnap) => {
        if (docSnap.exists()) {
          setFriendsData((prev) => ({
            ...prev,
            [fUid]: { uid: fUid, ...docSnap.data() },
          }));
        }
      })
    );

    return () => unsubs.forEach((unsub) => unsub());
  }, [user, friendIds.join(',')]);

  useEffect(() => {
    if (!user || activeTab !== 'leaderboard') return;

    const unsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
      const list = [];
      snapshot.forEach((docSnap) => {
        list.push({ uid: docSnap.id, ...docSnap.data() });
      });
      setAllUsers(list);
    });

    return () => unsubscribe();
  }, [user, activeTab]);

  useEffect(() => {
    const unsubscribe = onSnapshot(collection(db, 'market'), (snapshot) => {
      const nextMap = {};
      const nextHourly = {};
      let latestTimestamp = 0;

      snapshot.forEach((docSnap) => {
        const data = docSnap.data();
        if (Array.isArray(data.history)) {
          nextMap[docSnap.id] = data.history;
        }
        if (Array.isArray(data.hourlyHistory)) {
          nextHourly[docSnap.id] = data.hourlyHistory;
        }
        if (data.updatedAt && data.updatedAt > latestTimestamp) {
          latestTimestamp = data.updatedAt;
        }
      });

      setHistoryMap(nextMap);
      setHourlyMap(nextHourly);
      if (latestTimestamp > 0) {
        setLastUpdated(new Date(latestTimestamp).toLocaleTimeString());
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const enrichedGames = INITIAL_GAMES.map((g) => {
    const playersHistory = historyMap[g.id] || [];
    const hourlyHistory = hourlyMap[g.id] || [];
    const len = playersHistory.length;
    const latestEntry = len > 0 ? playersHistory[len - 1] : null;
    const recent24h = playersHistory.slice(-288);
    const openEntry = recent24h.length > 0 ? recent24h[0] : latestEntry;

    const currentPlayers = latestEntry ? latestEntry.players : 0;
    const yesterdayPlayers = latestEntry?.yesterdayPlayers ?? null;
    const basePlayers = latestEntry
      ? latestEntry.fairPlayers ?? latestEntry.rollingAvg ?? latestEntry.players
      : 0;
    const openBasePlayers = openEntry
      ? openEntry.fairPlayers ?? openEntry.rollingAvg ?? openEntry.players
      : basePlayers;

    const price = basePlayers > 0 ? calcPrice(basePlayers) : 0;
    const openPrice = openBasePlayers > 0 ? calcPrice(openBasePlayers) : price;

    let changePct = 0;
    if (yesterdayPlayers && yesterdayPlayers > 0 && currentPlayers > 0) {
      changePct = Number(
        (((currentPlayers - yesterdayPlayers) / yesterdayPlayers) * 100).toFixed(2)
      );
    } else if (openPrice > 0) {
      changePct = Number((((price - openPrice) / openPrice) * 100).toFixed(2));
    }

    return {
      ...g,
      playersHistory,
      hourlyHistory,
      currentPlayers,
      yesterdayPlayers,
      price,
      changePct,
    };
  });

  // Auto-settle expired Daily Call once 24 hours have passed
  useEffect(() => {
    if (!user || !dailyCall || dailyCall.settled || isLoading) return;
    if (Date.now() < dailyCall.settlesAt) return;

    const targetGame = enrichedGames.find((g) => g.id === dailyCall.gameId);
    if (!targetGame || targetGame.price <= 0) return;

    const won =
      (dailyCall.direction === 'up' && targetGame.price > dailyCall.startPrice) ||
      (dailyCall.direction === 'down' && targetGame.price < dailyCall.startPrice);

    const bonus = won ? 250 : 0;
    const nextCash = Number((cash + bonus).toFixed(2));
    const nextStreak = won ? callStreak + 1 : 0;

    updateDoc(doc(db, 'users', user.uid), {
      cash: nextCash,
      callStreak: nextStreak,
      dailyCall: {
        ...dailyCall,
        settled: true,
        won,
        endPrice: targetGame.price,
      },
      updatedAt: Date.now(),
    }).then(() => {
      if (won) {
        showToast(
          `🎯 Daily Call HIT on ${dailyCall.ticker}! +$250.00 bonus (Streak: ${nextStreak})`,
          'buy'
        );
      } else {
        showToast(
          `Daily Call missed on ${dailyCall.ticker} ($${dailyCall.startPrice.toFixed(2)} → $${targetGame.price.toFixed(2)})`,
          'sell'
        );
      }
    });
  }, [user, dailyCall, isLoading, enrichedGames]);

  const holdingsList = Object.entries(portfolio)
    .filter(([, data]) => data.shares > 0.0001)
    .map(([gameId, data]) => {
      const game = enrichedGames.find((g) => g.id === gameId);
      const currentPrice = game?.price || 0;
      const currentValue = data.shares * currentPrice;
      const profit = currentValue - data.totalCost;
      const profitPct = data.totalCost > 0 ? (profit / data.totalCost) * 100 : 0;
      const avgBuyPrice = data.totalCost / data.shares;
      return {
        ...game,
        shares: data.shares,
        totalCost: data.totalCost,
        avgBuyPrice,
        currentValue,
        profit,
        profitPct,
      };
    });

  const investedValue = holdingsList.reduce((sum, h) => sum + h.currentValue, 0);
  const totalCostBasis = holdingsList.reduce((sum, h) => sum + h.totalCost, 0);
  const totalNetWorth = cash + investedValue;
  const totalProfit = investedValue - totalCostBasis;

  const enrichedFriends = friendIds
    .map((fUid) => friendsData[fUid])
    .filter(Boolean)
    .map((f) => {
      const fCash = typeof f.cash === 'number' ? f.cash : 0;
      const fHoldings = Object.entries(f.portfolio || {})
        .filter(([, data]) => data.shares > 0.0001)
        .map(([gameId, data]) => {
          const game = enrichedGames.find((g) => g.id === gameId);
          const currentPrice = game?.price || 0;
          const currentValue = data.shares * currentPrice;
          const profit = currentValue - data.totalCost;
          return {
            id: gameId,
            ticker: game?.ticker || gameId.toUpperCase(),
            title: game?.title || gameId,
            shares: data.shares,
            currentValue,
            profit,
          };
        })
        .sort((a, b) => b.currentValue - a.currentValue);

      const fInvested = fHoldings.reduce((sum, h) => sum + h.currentValue, 0);
      return {
        uid: f.uid,
        name: f.displayName || 'Trader',
        cash: fCash,
        investedValue: fInvested,
        netWorth: fCash + fInvested,
        holdings: fHoldings,
        callStreak: f.callStreak || 0,
      };
    })
    .sort((a, b) => b.netWorth - a.netWorth);

  // Live Friend Activity Feed ("Tape") combining your trades + friends' trades
  const friendActivityFeed = [
    ...(user
      ? recentTrades.map((t) => ({
          ...t,
          traderName: `${displayName || 'You'} (You)`,
          isMe: true,
        }))
      : []),
    ...Object.values(friendsData).flatMap((f) =>
      (Array.isArray(f.recentTrades) ? f.recentTrades : []).map((t) => ({
        ...t,
        traderName: f.displayName || 'Friend',
        isMe: false,
      }))
    ),
  ]
    .sort((a, b) => (b.ts || 0) - (a.ts || 0))
    .slice(0, 12);

  const leaderboardList = allUsers
    .map((u) => {
      const uCash = typeof u.cash === 'number' ? u.cash : 10000;
      let uInvested = 0;
      let topGame = null;
      let topVal = 0;

      Object.entries(u.portfolio || {}).forEach(([gameId, data]) => {
        if (data.shares > 0.0001) {
          const game = enrichedGames.find((g) => g.id === gameId);
          const val = data.shares * (game?.price || 0);
          uInvested += val;
          if (val > topVal) {
            topVal = val;
            topGame = game?.ticker || gameId.toUpperCase();
          }
        }
      });

      const netWorth = uCash + uInvested;
      const returnPct = ((netWorth - 10000) / 10000) * 100;

      return {
        uid: u.uid,
        name: u.displayName || 'Trader',
        cash: uCash,
        investedValue: uInvested,
        netWorth,
        returnPct,
        topGame,
        callStreak: u.callStreak || 0,
      };
    })
    .sort((a, b) => b.netWorth - a.netWorth);

  const displayedLeaderboard =
    leaderboardScope === 'friends' && user
      ? leaderboardList.filter((t) => t.uid === user.uid || friendIds.includes(t.uid))
      : leaderboardList;

  const selectedGame = enrichedGames.find((g) => g.id === selectedGameId);
  const selectedHolding = selectedGameId ? portfolio[selectedGameId] : null;
  const selectedAvgBuy =
    selectedHolding && selectedHolding.shares > 0.0001
      ? selectedHolding.totalCost / selectedHolding.shares
      : null;

  const saveUserState = async (nextCash, nextPortfolio, tradeEntry = null) => {
    if (!user) return;
    const userDocRef = doc(db, 'users', user.uid);
    const nextTrades = tradeEntry
      ? [tradeEntry, ...recentTrades].slice(0, 10)
      : recentTrades;

    if (tradeEntry) setRecentTrades(nextTrades);

    await updateDoc(userDocRef, {
      cash: nextCash,
      portfolio: nextPortfolio,
      recentTrades: nextTrades,
      updatedAt: Date.now(),
    });
  };

  const handleDailyCall = async (direction) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const today = getTodayKey();
    if (dailyCall?.dateKey === today) return;

    const targetGame = enrichedGames.find((g) => g.id === callGameId);
    if (!targetGame || targetGame.price <= 0) return;

    const nextCall = {
      dateKey: today,
      gameId: targetGame.id,
      ticker: targetGame.ticker,
      direction,
      startPrice: targetGame.price,
      settlesAt: Date.now() + 24 * 60 * 60 * 1000,
      settled: false,
    };

    setDailyCall(nextCall);
    await updateDoc(doc(db, 'users', user.uid), {
      dailyCall: nextCall,
      updatedAt: Date.now(),
    });

    showToast(
      `Locked in ${targetGame.ticker} ${direction === 'up' ? 'HIGHER ▲' : 'LOWER ▼'} from $${targetGame.price.toFixed(2)}!`,
      'buy'
    );
  };

  const handleSaveName = async (e) => {
    e.preventDefault();
    if (!user) return;
    const clean = newNameInput.trim();
    if (clean.length < 2 || clean.length > 20) {
      setNameMsg('Name must be 2–20 characters.');
      return;
    }

    setNameMsg('Saving...');
    try {
      const q = query(collection(db, 'users'), where('nameLower', '==', clean.toLowerCase()));
      const snap = await getDocs(q);
      const takenByOther = snap.docs.some((d) => d.id !== user.uid);
      if (takenByOther) {
        setNameMsg('That Trader Name is already taken.');
        return;
      }

      await setDoc(
        doc(db, 'users', user.uid),
        { displayName: clean, nameLower: clean.toLowerCase(), updatedAt: Date.now() },
        { merge: true }
      );
      setNameMsg('Saved! Friends can now search you by this name.');
    } catch (err) {
      setNameMsg(`Error: ${err.message}`);
    }
  };

  const handleAddFriend = async (e) => {
    e.preventDefault();
    if (!user) return;
    const target = friendSearch.trim().toLowerCase();
    if (!target) return;

    setFriendMsg('Searching...');
    try {
      const q = query(collection(db, 'users'), where('nameLower', '==', target));
      const snap = await getDocs(q);

      if (snap.empty) {
        setFriendMsg('No trader found with that exact name. Ask them to check their Trader Name!');
        return;
      }

      const found = snap.docs[0];
      if (found.id === user.uid) {
        setFriendMsg("That's you!");
        return;
      }
      if (friendIds.includes(found.id)) {
        setFriendMsg(`${found.data().displayName} is already in your friends list.`);
        return;
      }

      await setDoc(
        doc(db, 'users', user.uid),
        { friends: arrayUnion(found.id) },
        { merge: true }
      );
      setFriendSearch('');
      setFriendMsg(`Added ${found.data().displayName}!`);
    } catch (err) {
      setFriendMsg(`Failed to add friend: ${err.message}`);
    }
  };

  const handleRemoveFriend = async (fUid) => {
    if (!user) return;
    await setDoc(
      doc(db, 'users', user.uid),
      { friends: arrayRemove(fUid) },
      { merge: true }
    );
  };

  const handleBuy = async (game, dollarAmt) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const amount = Number(dollarAmt);
    if (!amount || amount <= 0 || amount > cash || game.price <= 0) return;
    const sharesBought = amount / game.price;

    const nextCash = Number((cash - amount).toFixed(2));
    const existing = portfolio[game.id] || { shares: 0, totalCost: 0 };
    const nextPortfolio = {
      ...portfolio,
      [game.id]: {
        shares: existing.shares + sharesBought,
        totalCost: existing.totalCost + amount,
      },
    };

    const tradeEntry = {
      type: 'buy',
      gameId: game.id,
      ticker: game.ticker,
      amount: Number(amount.toFixed(2)),
      shares: Number(sharesBought.toFixed(3)),
      price: game.price,
      ts: Date.now(),
    };

    setCash(nextCash);
    setPortfolio(nextPortfolio);
    await saveUserState(nextCash, nextPortfolio, tradeEntry);
    showToast(`Bought ${sharesBought.toFixed(3)} ${game.ticker} for $${amount.toFixed(2)}`, 'buy');
  };

  const handleSell = async (game, dollarAmt) => {
    if (!user) {
      setShowAuthModal(true);
      return;
    }

    const existing = portfolio[game.id];
    if (!existing || existing.shares <= 0.0001 || game.price <= 0) return;

    const maxDollarValue = existing.shares * game.price;
    const sellDollars = Math.min(Number(dollarAmt), maxDollarValue);
    if (!sellDollars || sellDollars <= 0) return;

    const sharesSold = sellDollars / game.price;
    const fractionSold = sharesSold / existing.shares;
    const costRemoved = existing.totalCost * fractionSold;

    const nextCash = Number((cash + sellDollars).toFixed(2));
    const remainingShares = existing.shares - sharesSold;

    const nextPortfolio = {
      ...portfolio,
      [game.id]:
        remainingShares < 0.0001
          ? { shares: 0, totalCost: 0 }
          : {
              shares: remainingShares,
              totalCost: existing.totalCost - costRemoved,
            },
    };

    const tradeEntry = {
      type: 'sell',
      gameId: game.id,
      ticker: game.ticker,
      amount: Number(sellDollars.toFixed(2)),
      shares: Number(sharesSold.toFixed(3)),
      price: game.price,
      ts: Date.now(),
    };

    setCash(nextCash);
    setPortfolio(nextPortfolio);
    await saveUserState(nextCash, nextPortfolio, tradeEntry);
    showToast(`Sold ${sharesSold.toFixed(3)} ${game.ticker} for $${sellDollars.toFixed(2)}`, 'sell');
  };

  const resetAccount = async () => {
    if (!user) return;
    if (!window.confirm('Reset your cash back to $10,000 and clear all shares?')) return;
    setCash(10000);
    setPortfolio({});
    setRecentTrades([]);
    await updateDoc(doc(db, 'users', user.uid), {
      cash: 10000,
      portfolio: {},
      recentTrades: [],
      updatedAt: Date.now(),
    });
    showToast('Wallet reset to $10,000.00', 'buy');
  };

  const filteredGames = enrichedGames
    .filter((g) => {
      if (filter === 'gainers' && g.changePct <= 0) return false;
      if (filter === 'popular' && g.currentPlayers < 100000) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.trim().toLowerCase();
        return (
          g.title.toLowerCase().includes(q) ||
          g.ticker.toLowerCase().includes(q) ||
          g.genre.toLowerCase().includes(q)
        );
      }
      return true;
    })
    .sort((a, b) => {
      if (sortBy === 'players') return b.currentPlayers - a.currentPlayers;
      if (sortBy === 'gainers') return b.changePct - a.changePct;
      if (sortBy === 'price') return b.price - a.price;
      return 0;
    });

  const todayKey = getTodayKey();
  const hasCalledToday = dailyCall?.dateKey === todayKey;
  const activeCallGame = dailyCall
    ? enrichedGames.find((g) => g.id === dailyCall.gameId)
    : null;

  return (
    <div>
      <div className="ticker-bar">
        <span>🟢 24/7 CLOUD MARKET {lastUpdated ? `(Last Sync: ${lastUpdated})` : ''}:</span>
        {enrichedGames.map((g) => (
          <span key={g.id}>
            <strong>{g.ticker}</strong>{' '}
            {g.price > 0 ? `$${g.price.toFixed(2)}` : 'Waiting...'}{' '}
            {g.price > 0 && (
              <span style={{ color: g.changePct >= 0 ? '#3fb950' : '#f85149' }}>
                ({g.changePct >= 0 ? '+' : ''}
                {g.changePct}%)
              </span>
            )}
          </span>
        ))}
      </div>

      <nav className="navbar">
        <div className="brand" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>🎮 GameStox</span>
          <span
            style={{
              fontSize: '0.68rem',
              fontWeight: 800,
              background: '#1f6feb',
              color: '#ffffff',
              padding: '2px 7px',
              borderRadius: '999px',
              letterSpacing: '0.05em',
            }}
          >
            BETA
          </span>
          <button
            onClick={() => setShowHelpModal(true)}
            title="How Prices Work"
            style={{
              width: '24px',
              height: '24px',
              borderRadius: '50%',
              border: '1px solid #30363d',
              background: '#161b22',
              color: '#8b949e',
              fontWeight: 800,
              fontSize: '0.8rem',
              cursor: 'pointer',
            }}
          >
            ?
          </button>
        </div>

        <div className="nav-tabs">
          <button
            className={`tab-btn ${activeTab === 'market' ? 'active' : ''}`}
            onClick={() => setActiveTab('market')}
          >
            Market
          </button>
          <button
            className={`tab-btn ${activeTab === 'shares' ? 'active' : ''}`}
            onClick={() => setActiveTab('shares')}
          >
            My Shares ({holdingsList.length})
          </button>
          <button
            className={`tab-btn ${activeTab === 'friends' ? 'active' : ''}`}
            onClick={() => setActiveTab('friends')}
          >
            👥 Friends ({friendIds.length})
          </button>
          <button
            className={`tab-btn ${activeTab === 'leaderboard' ? 'active' : ''}`}
            onClick={() => setActiveTab('leaderboard')}
          >
            🏆 Leaderboard
          </button>
        </div>

        <div className="wallet-stats">
          {user ? (
            <>
              <div className="stat-pill">
                <div className="stat-label">Available Cash</div>
                <div className="stat-value">
                  $
                  {cash.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </div>
              <div className="stat-pill">
                <div className="stat-label">Net Worth</div>
                <div className="stat-value" style={{ color: '#58a6ff' }}>
                  $
                  {totalNetWorth.toLocaleString('en-US', {
                    minimumFractionDigits: 2,
                    maximumFractionDigits: 2,
                  })}
                </div>
              </div>
              <div className="stat-pill" style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <div>
                  <div className="stat-label">Trader</div>
                  <div className="stat-value" style={{ fontSize: '0.88rem', color: '#f0f6fc' }}>
                    {displayName || user.email?.split('@')[0]}
                  </div>
                </div>
                <button
                  className="small-btn"
                  style={{ background: '#21262d', color: '#c9d1d9', padding: '6px 10px' }}
                  onClick={() => signOut(auth)}
                >
                  Log Out
                </button>
              </div>
            </>
          ) : (
            <button
              className="sim-btn"
              style={{ padding: '10px 18px', fontWeight: 700 }}
              onClick={() => setShowAuthModal(true)}
            >
              Sign In / Start with $10k
            </button>
          )}
        </div>
      </nav>

      <div className="container">
        {activeTab === 'market' ? (
          <>
            {/* Daily Up or Down Call Card */}
            <div
              className="summary-card"
              style={{
                marginBottom: '20px',
                border: '1px solid #30363d',
                background: 'linear-gradient(135deg, rgba(31,111,235,0.12), rgba(22,27,34,0.95))',
              }}
            >
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                    <h3 style={{ margin: 0, color: '#f0f6fc', fontSize: '1.05rem' }}>
                      🎯 Daily Market Call (+$250 Bonus)
                    </h3>
                    {callStreak > 0 && (
                      <span
                        style={{
                          fontSize: '0.75rem',
                          fontWeight: 800,
                          background: 'rgba(210, 153, 34, 0.2)',
                          color: '#e3b341',
                          padding: '2px 8px',
                          borderRadius: '999px',
                        }}
                      >
                        🔥 {callStreak} Streak
                      </span>
                    )}
                  </div>
                  <p style={{ fontSize: '0.84rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    {!user
                      ? 'Sign in to make a free daily prediction and win +$250 if your game beats its price in 24h.'
                      : dailyCall && !dailyCall.settled
                      ? `Active Call: ${dailyCall.ticker} ${
                          dailyCall.direction === 'up' ? 'HIGHER ▲' : 'LOWER ▼'
                        } from $${dailyCall.startPrice.toFixed(2)} • Now: $${
                          activeCallGame?.price ? activeCallGame.price.toFixed(2) : '...'
                        } (Settles in ${Math.max(
                          1,
                          Math.ceil((dailyCall.settlesAt - Date.now()) / 3600000)
                        )}h)`
                      : 'Pick one game and predict if its share price will be Higher or Lower 24 hours from now.'}
                  </p>
                </div>

                {!user ? (
                  <button className="sim-btn" onClick={() => setShowAuthModal(true)}>
                    Sign In to Play
                  </button>
                ) : hasCalledToday ? (
                  <span
                    style={{
                      fontSize: '0.84rem',
                      fontWeight: 700,
                      color: '#58a6ff',
                      background: 'rgba(88, 166, 255, 0.12)',
                      padding: '8px 12px',
                      borderRadius: '8px',
                    }}
                  >
                    ✓ Today's Call Locked ({dailyCall.ticker}{' '}
                    {dailyCall.direction === 'up' ? '▲' : '▼'})
                  </span>
                ) : (
                  <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <select
                      className="amount-input"
                      value={callGameId}
                      onChange={(e) => setCallGameId(e.target.value)}
                      style={{ marginBottom: 0, width: 'auto', minWidth: '155px', cursor: 'pointer' }}
                    >
                      {enrichedGames.map((g) => (
                        <option key={g.id} value={g.id}>
                          {g.ticker} (${g.price.toFixed(2)})
                        </option>
                      ))}
                    </select>
                    <button
                      className="small-btn"
                      style={{ background: '#238636', color: 'white', fontWeight: 700 }}
                      onClick={() => handleDailyCall('up')}
                    >
                      ▲ Higher
                    </button>
                    <button
                      className="small-btn"
                      style={{ background: '#da3633', color: 'white', fontWeight: 700 }}
                      onClick={() => handleDailyCall('down')}
                    >
                      ▼ Lower
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="controls-row">
              <h2>24/7 Live Game Stocks {isLoading ? '(Syncing...)' : ''}</h2>
              <div className="filter-pills">
                <button
                  className={`pill ${filter === 'all' ? 'active' : ''}`}
                  onClick={() => setFilter('all')}
                >
                  All ({enrichedGames.length})
                </button>
                <button
                  className={`pill ${filter === 'gainers' ? 'active' : ''}`}
                  onClick={() => setFilter('gainers')}
                >
                  🔥 Rising
                </button>
                <button
                  className={`pill ${filter === 'popular' ? 'active' : ''}`}
                  onClick={() => setFilter('popular')}
                >
                  👑 100K+
                </button>
              </div>
            </div>

            <div className="search-sort-row">
              <input
                type="text"
                className="amount-input"
                placeholder="🔍 Search game, ticker, or genre..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{ marginBottom: 0, flex: 1, minWidth: '200px' }}
              />
              <select
                className="amount-input"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                style={{ marginBottom: 0, width: 'auto', minWidth: '175px', cursor: 'pointer' }}
              >
                <option value="default">Sort: Featured</option>
                <option value="players">Sort: Most Players</option>
                <option value="gainers">Sort: Top Gainers (%)</option>
                <option value="price">Sort: Highest Price</option>
              </select>
            </div>

            <div className="game-grid">
              {filteredGames.map((game) => {
                const owned = portfolio[game.id]?.shares > 0.0001 ? portfolio[game.id] : null;
                return (
                  <div
                    key={game.id}
                    className="game-card"
                    onClick={() => {
                      setSelectedGameId(game.id);
                      setTradeAmount('500');
                    }}
                  >
                    <div
                      className="card-banner"
                      style={{
                        backgroundImage: game.coverUrl
                          ? `url(${game.coverUrl}), ${game.gradient}`
                          : game.gradient,
                      }}
                    >
                      <span className="badge">{game.badge}</span>
                      <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#f0f6fc' }}>
                        {game.genre}
                      </span>
                    </div>

                    <div className="card-body">
                      <div className="card-title-row">
                        <div>
                          <div className="game-title">{game.title}</div>
                          <div className="ticker-tag">{game.ticker} • LIVE MARKET</div>
                        </div>
                        <div className="price-block">
                          <div className="share-price">
                            {game.price > 0 ? `$${game.price.toFixed(2)}` : '...'}
                          </div>
                          {game.price > 0 && (
                            <span className={`pct-badge ${game.changePct >= 0 ? 'up' : 'down'}`}>
                              {game.changePct >= 0 ? '▲' : '▼'} {Math.abs(game.changePct)}%
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="card-footer">
                        <span>
                          👥 {game.currentPlayers > 0 ? game.currentPlayers.toLocaleString() : '---'} live
                        </span>
                        {owned ? (
                          <span style={{ color: '#58a6ff', fontWeight: 700 }}>
                            Owned: {owned.shares.toFixed(2)} sh
                          </span>
                        ) : (
                          <span>Click to trade →</span>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </>
        ) : activeTab === 'shares' ? (
          !user ? (
            <div className="summary-card" style={{ textAlign: 'center', padding: '50px 20px' }}>
              <h2 style={{ marginBottom: '10px' }}>Sign In to View Your Portfolio</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
                Create an account to claim $10,000 in virtual trading cash and track your shares across devices.
              </p>
              <button className="sim-btn" onClick={() => setShowAuthModal(true)}>
                Sign In / Create Account
              </button>
            </div>
          ) : (
            <div>
              <div className="controls-row">
                <h2>My Shares & Live Profit</h2>
                <button
                  className="small-btn"
                  style={{ background: 'var(--bg-card)', color: '#8b949e' }}
                  onClick={resetAccount}
                >
                  Reset $10k Wallet
                </button>
              </div>

              <div className="portfolio-summary">
                <div className="summary-card">
                  <h3>Total Net Worth</h3>
                  <div className="big-num">
                    $
                    {totalNetWorth.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>
                </div>
                <div className="summary-card">
                  <h3>Invested Value</h3>
                  <div className="big-num">
                    $
                    {investedValue.toLocaleString('en-US', {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </div>
                </div>
                <div className="summary-card">
                  <h3>Open Profit / Loss</h3>
                  <div
                    className="big-num"
                    style={{ color: totalProfit >= 0 ? '#3fb950' : '#f85149' }}
                  >
                    {totalProfit >= 0 ? '+' : ''}${totalProfit.toFixed(2)}
                  </div>
                </div>
              </div>

              {holdingsList.length === 0 ? (
                <div className="summary-card" style={{ textAlign: 'center', padding: '40px' }}>
                  <p style={{ color: 'var(--text-muted)', marginBottom: '14px' }}>
                    You don't own any game shares yet.
                  </p>
                  <button className="sim-btn" onClick={() => setActiveTab('market')}>
                    Browse Live Games
                  </button>
                </div>
              ) : (
                holdingsList.map((h) => (
                  <div key={h.id} className="holding-row">
                    <div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 700 }}>
                        {h.title} <span className="ticker-tag">({h.ticker})</span>
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {h.shares.toFixed(3)} shares • Avg Buy: ${h.avgBuyPrice.toFixed(2)} • Price: $
                        {h.price.toFixed(2)} ({h.currentPlayers.toLocaleString()} live players)
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                        ${h.currentValue.toFixed(2)}
                      </div>
                      <div
                        style={{
                          fontSize: '0.88rem',
                          fontWeight: 700,
                          color: h.profit >= 0 ? '#3fb950' : '#f85149',
                        }}
                      >
                        {h.profit >= 0 ? '+' : ''}${h.profit.toFixed(2)} ({h.profitPct >= 0 ? '+' : ''}
                        {h.profitPct.toFixed(2)}%)
                      </div>
                    </div>

                    <div className="holding-actions">
                      <button
                        className="small-btn"
                        style={{ background: 'var(--bg-hover)', color: 'white' }}
                        onClick={() => setSelectedGameId(h.id)}
                      >
                        Graph / Trade
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          )
        ) : activeTab === 'leaderboard' ? (
          !user ? (
            <div className="summary-card" style={{ textAlign: 'center', padding: '50px 20px' }}>
              <h2 style={{ marginBottom: '10px' }}>Sign In to View the Leaderboard</h2>
              <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
                See who has the highest Net Worth on GameStox in real time.
              </p>
              <button className="sim-btn" onClick={() => setShowAuthModal(true)}>
                Sign In / Create Account
              </button>
            </div>
          ) : (
            <div>
              <div className="controls-row">
                <h2>
                  {leaderboardScope === 'friends' ? '👥 Friends Leaderboard' : '🏆 Global Leaderboard'}
                </h2>
                <div className="filter-pills">
                  <button
                    className={`pill ${leaderboardScope === 'global' ? 'active' : ''}`}
                    onClick={() => setLeaderboardScope('global')}
                  >
                    🌍 Global ({leaderboardList.length})
                  </button>
                  <button
                    className={`pill ${leaderboardScope === 'friends' ? 'active' : ''}`}
                    onClick={() => setLeaderboardScope('friends')}
                  >
                    👥 Friends ({friendIds.length + 1})
                  </button>
                </div>
              </div>

              {displayedLeaderboard.map((trader, idx) => {
                const isMe = trader.uid === user.uid;
                const isFriend = friendIds.includes(trader.uid);
                const medal = idx === 0 ? '🥇' : idx === 1 ? '🥈' : idx === 2 ? '🥉' : `#${idx + 1}`;

                return (
                  <div
                    key={trader.uid}
                    className="holding-row"
                    style={{
                      border: isMe ? '1px solid #58a6ff' : undefined,
                      background: isMe ? 'rgba(88, 166, 255, 0.08)' : undefined,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '1.15rem', fontWeight: 800 }}>
                        {medal} {trader.name}{' '}
                        {isMe && (
                          <span style={{ fontSize: '0.78rem', color: '#58a6ff', fontWeight: 700 }}>
                            (You)
                          </span>
                        )}
                        {trader.callStreak > 0 && (
                          <span
                            style={{
                              marginLeft: '6px',
                              fontSize: '0.74rem',
                              color: '#e3b341',
                              fontWeight: 700,
                            }}
                          >
                            🔥{trader.callStreak}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Cash: $
                        {trader.cash.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}{' '}
                        • Invested: $
                        {trader.investedValue.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                        {trader.topGame ? ` • Top Pick: ${trader.topGame}` : ''}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f0f6fc' }}>
                        $
                        {trader.netWorth.toLocaleString('en-US', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 2,
                        })}
                      </div>
                      <div
                        style={{
                          fontSize: '0.86rem',
                          fontWeight: 700,
                          color: trader.returnPct >= 0 ? '#3fb950' : '#f85149',
                        }}
                      >
                        {trader.returnPct >= 0 ? '+' : ''}
                        {trader.returnPct.toFixed(2)}% all-time
                      </div>
                    </div>

                    <div className="holding-actions">
                      {!isMe && !isFriend && (
                        <button
                          className="small-btn"
                          style={{ background: '#1f6feb', color: 'white' }}
                          onClick={() =>
                            setDoc(
                              doc(db, 'users', user.uid),
                              { friends: arrayUnion(trader.uid) },
                              { merge: true }
                            )
                          }
                        >
                          + Add Friend
                        </button>
                      )}
                      {!isMe && isFriend && (
                        <span style={{ fontSize: '0.82rem', color: '#3fb950', fontWeight: 700 }}>
                          ✓ Friend
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )
        ) : !user ? (
          <div className="summary-card" style={{ textAlign: 'center', padding: '50px 20px' }}>
            <h2 style={{ marginBottom: '10px' }}>Sign In to Add Friends</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
              Sign in to set your Trader Name, add friends, and track their net worth and investments live.
            </p>
            <button className="sim-btn" onClick={() => setShowAuthModal(true)}>
              Sign In / Create Account
            </button>
          </div>
        ) : (
          <div>
            <div className="controls-row">
              <h2>👥 Friends & Live Portfolios</h2>
            </div>

            <div className="portfolio-summary" style={{ marginBottom: '22px' }}>
              <div className="summary-card">
                <h3>Your Searchable Trader Name</h3>
                <form
                  onSubmit={handleSaveName}
                  style={{ display: 'flex', gap: '8px', marginTop: '10px' }}
                >
                  <input
                    type="text"
                    className="amount-input"
                    value={newNameInput}
                    onChange={(e) => setNewNameInput(e.target.value)}
                    placeholder="Choose a unique name"
                    style={{ marginBottom: 0 }}
                  />
                  <button
                    type="submit"
                    className="small-btn"
                    style={{ background: '#238636', color: 'white', whiteSpace: 'nowrap' }}
                  >
                    Save Name
                  </button>
                </form>
                {nameMsg && (
                  <div style={{ fontSize: '0.82rem', color: '#58a6ff', marginTop: '8px' }}>
                    {nameMsg}
                  </div>
                )}
              </div>

              <div className="summary-card">
                <h3>Add a Friend by Name</h3>
                <form
                  onSubmit={handleAddFriend}
                  style={{ display: 'flex', gap: '8px', marginTop: '10px' }}
                >
                  <input
                    type="text"
                    className="amount-input"
                    value={friendSearch}
                    onChange={(e) => setFriendSearch(e.target.value)}
                    placeholder="Type friend's Trader Name..."
                    style={{ marginBottom: 0 }}
                  />
                  <button
                    type="submit"
                    className="small-btn"
                    style={{ background: '#1f6feb', color: 'white', whiteSpace: 'nowrap' }}
                  >
                    + Add Friend
                  </button>
                </form>
                {friendMsg && (
                  <div style={{ fontSize: '0.82rem', color: '#d29922', marginTop: '8px' }}>
                    {friendMsg}
                  </div>
                )}
              </div>
            </div>

            {/* Live Friend Activity Tape */}
            {friendActivityFeed.length > 0 && (
              <div className="summary-card" style={{ marginBottom: '22px', padding: '18px' }}>
                <h3 style={{ marginBottom: '12px', color: '#f0f6fc' }}>
                  📡 Live Crew Activity Feed
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {friendActivityFeed.map((item, i) => (
                    <div
                      key={`${item.ts}-${i}`}
                      onClick={() => item.gameId && setSelectedGameId(item.gameId)}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '8px',
                        padding: '8px 12px',
                        borderRadius: '8px',
                        background: '#0d1117',
                        border: '1px solid #21262d',
                        fontSize: '0.86rem',
                        cursor: item.gameId ? 'pointer' : 'default',
                      }}
                    >
                      <span>
                        <strong>{item.traderName}</strong>{' '}
                        <span
                          style={{
                            color: item.type === 'buy' ? '#3fb950' : '#f85149',
                            fontWeight: 700,
                          }}
                        >
                          {item.type === 'buy' ? 'bought' : 'sold'}
                        </span>{' '}
                        <strong>${item.amount?.toFixed(2)}</strong> of{' '}
                        <strong>{item.ticker}</strong> @ ${item.price?.toFixed(2)}
                      </span>
                      <span style={{ fontSize: '0.78rem', color: '#8b949e' }}>
                        {formatTimeAgo(item.ts)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {enrichedFriends.length === 0 ? (
              <div className="summary-card" style={{ textAlign: 'center', padding: '40px' }}>
                <p style={{ color: 'var(--text-muted)' }}>
                  No friends added yet. Share your Trader Name (<strong>{displayName}</strong>) and type a friend's name above!
                </p>
              </div>
            ) : (
              enrichedFriends.map((f, index) => (
                <div
                  key={f.uid}
                  className="summary-card"
                  style={{ marginBottom: '16px', padding: '20px' }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '12px',
                      borderBottom: '1px solid #21262d',
                      paddingBottom: '12px',
                      marginBottom: '12px',
                    }}
                  >
                    <div>
                      <div style={{ fontSize: '1.2rem', fontWeight: 800 }}>
                        #{index + 1} {f.name}{' '}
                        {f.callStreak > 0 && (
                          <span style={{ fontSize: '0.8rem', color: '#e3b341' }}>
                            🔥{f.callStreak}
                          </span>
                        )}
                      </div>
                      <div style={{ fontSize: '0.86rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        Cash:{' '}
                        <strong style={{ color: '#f0f6fc' }}>
                          ${f.cash.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </strong>{' '}
                        • Invested:{' '}
                        <strong style={{ color: '#f0f6fc' }}>
                          ${f.investedValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </strong>
                      </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                      <div style={{ textAlign: 'right' }}>
                        <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          NET WORTH
                        </div>
                        <div style={{ fontSize: '1.3rem', fontWeight: 800, color: '#58a6ff' }}>
                          ${f.netWorth.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </div>
                      </div>
                      <button
                        className="small-btn"
                        style={{ background: '#21262d', color: '#f85149' }}
                        onClick={() => handleRemoveFriend(f.uid)}
                      >
                        Remove
                      </button>
                    </div>
                  </div>

                  {f.holdings.length === 0 ? (
                    <div style={{ fontSize: '0.88rem', color: 'var(--text-muted)' }}>
                      No active investments right now (100% cash).
                    </div>
                  ) : (
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                      {f.holdings.map((h) => (
                        <button
                          key={h.id}
                          onClick={() => setSelectedGameId(h.id)}
                          style={{
                            background: '#0d1117',
                            border: '1px solid #30363d',
                            borderRadius: '8px',
                            padding: '8px 12px',
                            color: '#f0f6fc',
                            cursor: 'pointer',
                            textAlign: 'left',
                            fontSize: '0.84rem',
                          }}
                        >
                          <strong>{h.ticker}</strong> • {h.shares.toFixed(2)} sh •{' '}
                          <span style={{ color: '#58a6ff', fontWeight: 700 }}>
                            ${h.currentValue.toFixed(2)}
                          </span>{' '}
                          <span
                            style={{
                              color: h.profit >= 0 ? '#3fb950' : '#f85149',
                              fontWeight: 700,
                            }}
                          >
                            ({h.profit >= 0 ? '+' : ''}${h.profit.toFixed(2)})
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {selectedGame && (
        <div className="modal-backdrop" onClick={() => setSelectedGameId(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <div
              style={{
                height: '130px',
                borderRadius: '10px',
                backgroundImage: selectedGame.coverUrl
                  ? `linear-gradient(to top, rgba(22,27,34,1) 5%, rgba(22,27,34,0.25) 100%), url(${selectedGame.coverUrl})`
                  : selectedGame.gradient,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
                marginBottom: '14px',
                display: 'flex',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                padding: '14px',
              }}
            >
              <div>
                <h2>
                  {selectedGame.title} ({selectedGame.ticker})
                </h2>
                <span style={{ color: '#c9d1d9', fontSize: '0.9rem' }}>
                  👥 {selectedGame.currentPlayers.toLocaleString()} Live Players • Share Price:{' '}
                  <strong style={{ color: 'white' }}>${selectedGame.price.toFixed(2)}</strong>
                </span>
              </div>
              <button className="close-btn" onClick={() => setSelectedGameId(null)}>
                ✕
              </button>
            </div>

            <div className="chart-box">
              <InteractiveRealChart
                realHistory={selectedGame.playersHistory}
                hourlyHistory={selectedGame.hourlyHistory}
                avgBuyPrice={selectedAvgBuy}
                livePrice={selectedGame.price}
              />
            </div>

            {!user ? (
              <div
                style={{
                  background: '#161b22',
                  border: '1px solid #30363d',
                  borderRadius: '10px',
                  padding: '20px',
                  textAlign: 'center',
                }}
              >
                <p style={{ color: '#c9d1d9', marginBottom: '12px' }}>
                  Sign in to buy or sell <strong>{selectedGame.ticker}</strong> with your $10,000 portfolio.
                </p>
                <button
                  className="action-btn buy-btn"
                  style={{ maxWidth: '260px', margin: '0 auto' }}
                  onClick={() => {
                    setSelectedGameId(null);
                    setShowAuthModal(true);
                  }}
                >
                  Sign In to Trade
                </button>
              </div>
            ) : (
              <div className="trade-panel">
                <div className="trade-box">
                  <h4 style={{ marginBottom: '8px' }}>Trade Amount ($)</h4>
                  <input
                    type="number"
                    className="amount-input"
                    value={tradeAmount}
                    onChange={(e) => setTradeAmount(e.target.value)}
                    min="1"
                  />
                  <div className="quick-amounts">
                    <button className="amt-btn" onClick={() => setTradeAmount('100')}>
                      $100
                    </button>
                    <button className="amt-btn" onClick={() => setTradeAmount('500')}>
                      $500
                    </button>
                    <button
                      className="amt-btn"
                      onClick={() => setTradeAmount(Math.floor(cash * 0.25).toString())}
                    >
                      25% Cash
                    </button>
                    <button
                      className="amt-btn"
                      onClick={() => setTradeAmount(Math.floor(cash).toString())}
                    >
                      MAX
                    </button>
                  </div>
                  <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>
                    ≈{' '}
                    {selectedGame.price > 0
                      ? ((Number(tradeAmount) || 0) / selectedGame.price).toFixed(3)
                      : '0.000'}{' '}
                    shares of {selectedGame.ticker}
                  </div>
                </div>

                <div
                  className="trade-box"
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div>
                    <h4 style={{ marginBottom: '6px' }}>Your Position</h4>
                    {portfolio[selectedGame.id]?.shares > 0.0001 ? (
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        You own <strong>{portfolio[selectedGame.id].shares.toFixed(3)} shares</strong>{' '}
                        worth{' '}
                        <strong style={{ color: 'white' }}>
                          ${(portfolio[selectedGame.id].shares * selectedGame.price).toFixed(2)}
                        </strong>
                      </p>
                    ) : (
                      <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                        You don't own shares in this game yet.
                      </p>
                    )}
                  </div>

                  <div>
                    <button
                      className="action-btn buy-btn"
                      disabled={
                        !Number(tradeAmount) || Number(tradeAmount) > cash || selectedGame.price <= 0
                      }
                      onClick={() => handleBuy(selectedGame, tradeAmount)}
                    >
                      Buy ${Number(tradeAmount) || 0} of {selectedGame.ticker}
                    </button>

                    <button
                      className="action-btn sell-btn"
                      disabled={
                        !portfolio[selectedGame.id] ||
                        portfolio[selectedGame.id].shares <= 0.0001 ||
                        !Number(tradeAmount) ||
                        selectedGame.price <= 0
                      }
                      onClick={() => handleSell(selectedGame, tradeAmount)}
                    >
                      Sell ${Number(tradeAmount) || 0} of {selectedGame.ticker}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {showAuthModal && <AuthModal onClose={() => setShowAuthModal(false)} />}
      {showHelpModal && <HowItWorksModal onClose={() => setShowHelpModal(false)} />}

      {toast && (
        <div className={`toast-banner ${toast.type === 'sell' ? 'toast-sell' : 'toast-buy'}`}>
          {toast.type === 'sell' ? '💰 ' : '✅ '}
          {toast.message}
        </div>
      )}
    </div>
  );
}
