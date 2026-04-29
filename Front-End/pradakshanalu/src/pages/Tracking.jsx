import { useState, useEffect, useRef, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { sessionApi, songApi } from '../services/api';
import { connectWebSocket, sendLocation, disconnectWebSocket } from '../services/websocket';
import { getGodVisual } from '../utils/godImages';
import { useAudio } from '../hooks/useAudio';
import ThemeToggle from '../components/ThemeToggle';

/* ─── Pulsing GPS marker ─── */
const pulsingIcon = L.divIcon({
  className: 'custom-map-marker',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
});

function RecenterMap({ pos }) {
  const map = useMap();
  useEffect(() => {
    map.setView(pos, map.getZoom(), { animate: true });
  }, [pos, map]);
  return null;
}

/* ─── Icons (proper SVG) ─── */
const IconSpeaker = ({ className = 'w-4 h-4' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 010 7.07" />
    <path d="M19.07 4.93a10 10 0 010 14.14" />
  </svg>
);

const IconMuted = ({ className = 'w-4 h-4' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="23" y1="9" x2="17" y2="15" />
    <line x1="17" y1="9" x2="23" y2="15" />
  </svg>
);

const IconPlay = ({ className = 'w-4 h-4' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M8 5v14l11-7z" />
  </svg>
);

const IconPause = ({ className = 'w-4 h-4' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <path d="M6 4h4v16H6V4zm8 0h4v16h-4V4z" />
  </svg>
);

const IconStop = ({ className = 'w-4 h-4' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className}>
    <rect x="6" y="6" width="12" height="12" rx="1" />
  </svg>
);

const IconMusic = ({ className = 'w-4 h-4' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </svg>
);

const IconVolumeDown = ({ className = 'w-3.5 h-3.5' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 010 7.07" />
  </svg>
);

const IconVolumeUp = ({ className = 'w-3.5 h-3.5' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 010 7.07" />
    <path d="M19.07 4.93a10 10 0 010 14.14" />
  </svg>
);

const IconLogout = ({ className = 'w-4 h-4' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
    <polyline points="16 17 21 12 16 7" />
    <line x1="21" y1="12" x2="9" y2="12" />
  </svg>
);

const IconList = ({ className = 'w-4 h-4' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);

const IconX = ({ className = 'w-4 h-4' }) => (
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

/* ─── God Visual Card ─── */
function GodCard({ godName, songName }) {
  const visual = getGodVisual(godName);
  return (
    <div
      className="relative h-36 overflow-hidden"
      style={{ background: visual.bg }}
    >
      {/* Radial pattern overlay */}
      <div
        className="absolute inset-0"
        style={{ background: visual.pattern }}
      />
      {/* Emoji */}
      <div className="absolute top-3 right-3 text-3xl drop-shadow-lg opacity-90">
        {visual.emoji}
      </div>
      {/* Bottom gradient with text */}
      <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/80 via-black/40 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-3.5">
        <h3 className="font-bold text-base text-white drop-shadow-md leading-tight truncate">
          {godName}
        </h3>
        <p className="text-[11px] text-gray-300 drop-shadow-md leading-tight truncate mt-0.5">
          {songName}
        </p>
      </div>
    </div>
  );
}

/* ═══════════════════════════════════════════════
   Main Tracking Component
   ═══════════════════════════════════════════════ */
export default function Tracking({ onLogout }) {
  const [sessionId, setSessionId] = useState(null);
  const [currentRound, setCurrentRound] = useState(0);
  const [totalRounds, setTotalRounds] = useState(5);
  const [distance, setDistance] = useState(500);
  const [path, setPath] = useState([]);
  const [pos, setPos] = useState([17.385, 78.486]);

  const [alert, setAlert] = useState({ msg: 'Start a session to begin tracking', type: 'info' });
  const [gpsStatus, setGpsStatus] = useState('idle');
  const [showSuccess, setShowSuccess] = useState(false);
  const [songs, setSongs] = useState([]);
  const [activeSong, setActiveSong] = useState(null);
  const [showSongs, setShowSongs] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  const watchRef = useRef(null);
  const gpsStatusRef = useRef('idle');

  const {
    isPlaying, volume, isMuted, currentTrackName,
    playSingle, playAll, stopAll, toggleMute, changeVolume,
  } = useAudio();

  /* ─── Theme sync ─── */
  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.classList.contains('dark'));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
    return () => observer.disconnect();
  }, []);

  /* ─── Fetch today's songs ─── */
  useEffect(() => {
    songApi
      .getTodaysSongs()
      .then((res) => {
        setSongs(res.data);
        if (res.data.length > 0) setActiveSong(res.data[0]);
      })
      .catch(() => setSongs([]));

    return () => {
      disconnectWebSocket();
      stopAll();
    };
  }, [stopAll]);

  /* ─── Song handlers ─── */
  const handleSelectSong = useCallback(
    (song) => {
      setActiveSong(song);
      setShowSongs(false);
      playSingle(song);
    },
    [playSingle]
  );

  const handlePlayAll = useCallback(() => {
    if (songs.length > 0) {
      playAll(songs);
      setActiveSong(songs[0]);
      setShowSongs(false);
    }
  }, [songs, playAll]);

  /* ─── Start session ─── */
  const startSession = async (e) => {
    e.preventDefault();
    setIsStarting(true);
    setGpsStatus('acquiring');
    gpsStatusRef.current = 'acquiring';
    setAlert({ msg: 'Acquiring GPS signal...', type: 'info' });

    try {
      const res = await sessionApi.startSession({
        numberOfRounds: totalRounds,
        distancePerRound: distance,
      });
      const sid = res.data.id;
      setSessionId(sid);
      setCurrentRound(0);
      setPath([]);

      connectWebSocket(
        sid,
        (loc) => {
          setPath((prev) => [...prev, [loc.latitude, loc.longitude]]);
          if (gpsStatusRef.current === 'acquiring') {
            gpsStatusRef.current = 'locked';
            setGpsStatus('locked');
            setAlert({ msg: 'GPS Locked! Walk towards the temple...', type: 'info' });
          }
        },
        (update) => {
          if (update.status === 'SUCCESS') {
            setCurrentRound(update.round);
            setAlert({ msg: update.message, type: 'success' });
            setShowSuccess(true);
            setTimeout(() => setShowSuccess(false), 2500);
          } else {
            setAlert({ msg: update.message, type: 'error' });
          }
        }
      );

      watchRef.current = navigator.geolocation.watchPosition(
        (p) => {
          setPos([p.coords.latitude, p.coords.longitude]);
          sendLocation(sid, p.coords.latitude, p.coords.longitude, p.coords.accuracy);
        },
        () => {
          gpsStatusRef.current = 'idle';
          setGpsStatus('idle');
          setAlert({ msg: 'GPS Signal Lost. Please enable location.', type: 'error' });
        },
        { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 }
      );

      setIsStarting(false);
    } catch {
      setIsStarting(false);
      gpsStatusRef.current = 'idle';
      setGpsStatus('idle');
      setAlert({ msg: 'Failed to start session. Please try again.', type: 'error' });
    }
  };

  /* ─── Complete round ─── */
  const completeRound = async () => {
    setAlert({ msg: 'Checking distance...', type: 'info' });
    try {
      await sessionApi.updateRound(sessionId, currentRound + 1);
    } catch {
      /* handled via WebSocket */
    }
  };

  /* ─── End session ─── */
  const endSession = async () => {
    try {
      await sessionApi.completeSession(sessionId);
    } catch {
      /* proceed with cleanup regardless */
    }
    disconnectWebSocket();
    if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current);
    setSessionId(null);
    setPath([]);
    gpsStatusRef.current = 'idle';
    setGpsStatus('idle');
    stopAll();
    setActiveSong(null);
    setAlert({ msg: 'Session ended. Great devotion!', type: 'info' });
  };

  /* ─── Logout ─── */
  const handleLogout = () => {
    if (sessionId) endSession();
    localStorage.removeItem('jwt_token');
    onLogout();
  };

  /* ─── Map tile URL based on theme ─── */
  const tileUrl = isDark
    ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
    : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-gray-900">
      {/* ── Map ── */}
      <div className="absolute inset-0 z-0">
        <MapContainer
          center={pos}
          zoom={17}
          className="h-full w-full"
          zoomControl={false}
          attributionControl={false}
        >
          <TileLayer url={tileUrl} />
          <Marker position={pos} icon={pulsingIcon} />
          <Polyline
            positions={path}
            color="#f97316"
            weight={6}
            opacity={0.9}
            lineJoin="round"
            lineCap="round"
          />
          <RecenterMap pos={pos} />
        </MapContainer>
      </div>

      {/* ── Round Complete Overlay ── */}
      {showSuccess && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-emerald-600/90 dark:bg-emerald-900/90 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-3xl p-10 shadow-2xl text-center animate-scale-in max-w-xs mx-4">
            <div className="text-6xl mb-4" aria-hidden="true">🙏</div>
            <h2 className="text-2xl font-extrabold text-gray-800 dark:text-amber-100 mb-2">
              Round Complete!
            </h2>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Pradakshanalu completed successfully.
            </p>
            <div className="w-16 h-1 bg-gradient-to-r from-orange-400 to-emerald-400 mx-auto mt-5 rounded-full" />
          </div>
        </div>
      )}

      {/* ── GPS Acquiring Overlay ── */}
      {gpsStatus === 'acquiring' && !sessionId && (
        <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/40 dark:bg-black/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 text-center animate-scale-in shadow-xl">
            <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent animate-spin rounded-full mx-auto mb-4" />
            <p className="text-gray-700 dark:text-gray-200 font-semibold text-sm">Waiting for GPS...</p>
            <p className="text-gray-400 dark:text-gray-500 text-xs mt-1">Ensure Location is enabled</p>
          </div>
        </div>
      )}

      {/* ── Top Bar ── */}
      <div className="absolute top-0 left-0 right-0 z-40 flex items-center justify-between pt-3 px-3 pointer-events-none">
        {/* Alert pill */}
        <div
          className={`pointer-events-auto max-w-[70%] text-center px-4 py-2 rounded-full shadow-lg text-xs sm:text-sm font-semibold text-white transition-all duration-300 ${
            alert.type === 'success'
              ? 'bg-emerald-600'
              : alert.type === 'error'
              ? 'bg-red-600'
              : 'bg-gray-800/90 dark:bg-gray-900/90'
          }`}
          role="status"
          aria-live="polite"
        >
          {gpsStatus === 'locked' && (
            <span className="inline-block w-2 h-2 bg-emerald-400 rounded-full mr-2 animate-pulse" />
          )}
          {alert.msg}
        </div>

        {/* Controls cluster */}
        <div className="pointer-events-auto flex items-center gap-2">
          <ThemeToggle className="scale-75 origin-right" />
          <button
            onClick={handleLogout}
            aria-label="Logout"
            className="w-8 h-8 rounded-full bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm flex items-center justify-center text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors shadow-md"
          >
            <IconLogout />
          </button>
        </div>
      </div>

      {/* ── Song Card (top-left) ── */}
      {activeSong && sessionId && (
        <div className="absolute top-14 left-3 z-30 w-72 glass dark:glass-dark rounded-2xl shadow-2xl overflow-hidden animate-slide-up border border-white/30 dark:border-gray-700/30">
          <GodCard godName={activeSong.godName} songName={currentTrackName || activeSong.songName} />

          {/* Controls row */}
          <div className="px-3 py-2.5 bg-white/70 dark:bg-gray-800/70 backdrop-blur-sm border-t border-gray-100 dark:border-gray-700/50 flex items-center gap-2">
            <button
              onClick={() => playSingle(activeSong)}
              aria-label={isPlaying ? 'Pause' : 'Play'}
              className="w-8 h-8 bg-gradient-to-br from-orange-500 to-amber-500 rounded-full flex items-center justify-center text-white shadow-md hover:shadow-lg transition-all active:scale-95 flex-shrink-0"
            >
              {isPlaying ? <IconPause className="w-3.5 h-3.5" /> : <IconPlay className="w-3.5 h-3.5 ml-0.5" />}
            </button>

            <button
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute' : 'Mute'}
              className="text-gray-500 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 transition-colors flex-shrink-0"
            >
              {isMuted ? <IconMuted /> : <IconSpeaker />}
            </button>

            <button
              onClick={() => changeVolume({ target: { value: Math.max(0, volume - 0.15) } })}
              aria-label="Volume down"
              className="text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              <IconVolumeDown />
            </button>

            <input
              type="range"
              min="0"
              max="1"
              step="0.01"
              value={isMuted ? 0 : volume}
              onChange={changeVolume}
              aria-label="Volume"
              className="h-1 flex-1 accent-orange-500 cursor-pointer"
            />

            <button
              onClick={() => changeVolume({ target: { value: Math.min(1, volume + 0.15) } })}
              aria-label="Volume up"
              className="text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors"
            >
              <IconVolumeUp />
            </button>

            <button
              onClick={() => setShowSongs((p) => !p)}
              aria-label={showSongs ? 'Close playlist' : 'Open playlist'}
              className={`text-gray-400 dark:text-gray-500 hover:text-gray-700 dark:hover:text-gray-300 transition-colors flex-shrink-0 ${
                showSongs ? 'text-orange-500 dark:text-amber-400' : ''
              }`}
            >
              {showSongs ? <IconX /> : <IconList />}
            </button>
          </div>

          {/* Playlist dropdown */}
          {showSongs && (
            <div className="max-h-44 overflow-y-auto bg-white/90 dark:bg-gray-800/90 backdrop-blur-sm border-t border-gray-100 dark:border-gray-700/50 divide-y divide-gray-100 dark:divide-gray-700/50 animate-slide-up">
              <button
                onClick={handlePlayAll}
                className="w-full text-left px-3 py-2.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-900/20 transition-colors flex items-center gap-2"
              >
                <IconMusic className="w-3.5 h-3.5" />
                Play All Today ({songs.length} Songs)
              </button>
              {songs.map((s) => (
                <button
                  key={s.id}
                  onClick={() => handleSelectSong(s)}
                  className={`w-full text-left px-3 py-2 text-xs font-medium hover:bg-orange-50 dark:hover:bg-orange-900/20 transition-colors flex justify-between items-center ${
                    activeSong?.id === s.id
                      ? 'bg-orange-50 dark:bg-orange-900/20 text-orange-700 dark:text-amber-300 font-bold'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <span className="truncate flex-1">{s.songName}</span>
                  {currentTrackName === s.songName && isPlaying && (
                    <span className="text-orange-500 dark:text-amber-400 ml-2 flex-shrink-0">
                      <IconMusic className="w-3 h-3" />
                    </span>
                  )}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Now Playing Bar ── */}
      {isPlaying && sessionId && (
        <div className="absolute bottom-[145px] sm:bottom-[135px] left-3 right-3 z-40 pointer-events-none">
          <div className="pointer-events-auto max-w-lg mx-auto glass dark:glass-dark rounded-xl shadow-lg border border-white/30 dark:border-gray-700/30 px-4 py-2.5 flex items-center justify-between animate-slide-up">
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-orange-400 to-amber-500 flex items-center justify-center shadow-md flex-shrink-0">
                <span className="text-white text-sm">🪷</span>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-gray-700 dark:text-gray-200 truncate">{currentTrackName}</p>
                <p className="text-[10px] text-gray-400 dark:text-gray-500 truncate">Now Playing</p>
              </div>
            </div>
            <button
              onClick={stopAll}
              aria-label="Stop music"
              className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors p-1.5 flex-shrink-0"
            >
              <IconStop className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* ── Bottom Panel ── */}
      <div className="absolute bottom-0 left-0 right-0 z-40 p-3 flex justify-center pointer-events-none">
        <div className="pointer-events-auto w-full max-w-lg glass dark:glass-dark rounded-t-3xl rounded-b-xl shadow-2xl border-t border-white/30 dark:border-gray-700/30 overflow-hidden">

          {!sessionId ? (
            /* ── Session Setup Form ── */
            <form onSubmit={startSession} className="p-5 space-y-3 animate-slide-up">
              <p className="text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-widest">
                Session Setup
              </p>
              <div className="flex gap-2">
                <div className="flex-1">
                  <label htmlFor="dist" className="block text-[10px] font-semibold text-gray-400 dark:text-gray-500 mb-1 ml-0.5">
                    Meters / Round
                  </label>
                  <input
                    id="dist"
                    type="number"
                    min="50"
                    max="10000"
                    placeholder="500"
                    value={distance}
                    onChange={(e) => setDistance(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-100 dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-orange-400/50 transition-all"
                  />
                </div>
                <div className="w-24">
                  <label htmlFor="rounds" className="block text-[10px] font-semibold text-gray-400 dark:text-gray-500 mb-1 ml-0.5">
                    Rounds
                  </label>
                  <input
                    id="rounds"
                    type="number"
                    min="1"
                    max="108"
                    placeholder="5"
                    value={totalRounds}
                    onChange={(e) => setTotalRounds(e.target.value)}
                    className="w-full px-3 py-2.5 bg-gray-100 dark:bg-gray-700/60 text-gray-800 dark:text-gray-100 rounded-xl text-sm font-medium outline-none focus:ring-2 focus:ring-orange-400/50 transition-all"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={isStarting}
                className="w-full py-3.5 bg-gradient-to-r from-orange-500 via-orange-500 to-amber-500 dark:from-amber-600 dark:via-amber-500 dark:to-orange-500 text-white font-bold rounded-xl shadow-lg shadow-orange-500/25 dark:shadow-amber-500/15 hover:shadow-xl transition-all flex items-center justify-center gap-2 disabled:opacity-60 disabled:cursor-not-allowed active:scale-[0.98]"
              >
                {isStarting ? (
                  <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24" fill="none">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                  </svg>
                ) : (
                  <>
                    <span className="text-lg">🪷</span>
                    <span>Start Pradakshanala</span>
                  </>
                )}
              </button>
            </form>
          ) : (
            /* ── Active Session Controls ── */
            <div className="p-5 space-y-3 animate-fade-in">
              {/* Progress bar */}
              <div>
                <div className="flex justify-between text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1.5 uppercase tracking-wider">
                  <span>Round Progress</span>
                  <span className="text-orange-600 dark:text-amber-400 text-sm normal-case font-extrabold">
                    {currentRound} / {totalRounds}
                  </span>
                </div>
                <div className="w-full bg-gray-200/50 dark:bg-gray-700/50 rounded-full h-2.5 overflow-hidden shadow-inner">
                  <div
                    className="h-full bg-gradient-to-r from-orange-400 via-orange-500 to-amber-500 rounded-full transition-all duration-700 ease-out"
                    style={{ width: `${totalRounds > 0 ? (currentRound / totalRounds) * 100 : 0}%` }}
                  />
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex gap-2">
                <button
                  onClick={completeRound}
                  className="flex-1 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-xl transition-all flex items-center justify-center gap-2 active:scale-[0.98]"
                >
                  <span>✅</span>
                  <span>Finish Round {currentRound + 1}</span>
                </button>
                <button
                  onClick={endSession}
                  className="px-5 py-3 border-2 border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 font-bold rounded-xl hover:bg-red-50 dark:hover:bg-red-900/20 hover:border-red-400 dark:hover:border-red-500 hover:text-red-600 dark:hover:text-red-400 active:scale-[0.98] transition-all"
                >
                  End
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}