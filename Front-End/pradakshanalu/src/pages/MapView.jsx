import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { MapContainer, TileLayer, Marker, Polyline, useMap } from "react-leaflet"
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import "leaflet/dist/leaflet"; 
import { Send, CheckCircle, Flag, Navigation, SkipBack, SkipForward, Repeat, Play, Pause, Radio } from 'lucide-react';
import { sessionApi, songApi } from '../services/api';
import { connectWebSocket, sendLocation, disconnectWebSocket } from '../services/websocket';
import { getGodImagePath } from '../utils/godImages';
import DivineLight from '../components/DivineLight';


delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  shadowUrl: `https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png`,
});

function RecenterMap({ pos, trigger }) {
  const map = useMap();
  useEffect(() => { 
    if (trigger) map.setView(pos, 17, { animate: true });
  }, [trigger, pos, map]);
  return null;
}

const formatTime = (seconds) => {
  if (isNaN(seconds) || !isFinite(seconds)) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

export default function MapView() {
  const [sessionId, setSessionId] = useState(null);
  const [currentRound, setCurrentRound] = useState(0);
  const [totalRounds, setTotalRounds] = useState(3); 
  const [distance, setDistance] = useState(500); 
  const [path, setPath] = useState([]);
  const [pos, setPos] = useState([12.9716, 77.5946]); 
  const [statusMsg, setStatusMsg] = useState("Tap the Lotus to begin");
  const [showControls, setShowControls] = useState(false);
  const [showSetup, setShowSetup] = useState(true); 
  
  const [isTracking, setIsTracking] = useState(false);
  const [gpsAccuracy, setGpsAccuracy] = useState(null);
  const [recenterTrigger, setRecenterTrigger] = useState(false);
  
  const [todaysSongs, setTodaysSongs] = useState([]);
  const [activeSong, setActiveSong] = useState(null);
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isLooping, setIsLooping] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [isSeeking, setIsSeeking] = useState(false);
  
  const audioRef = useRef(null);
  const seekBarRef = useRef(null);
  const watchRef = useRef(null);
  const pathUpdateTimerRef = useRef(null);
  const pendingPointsRef = useRef([]);

  const geoOptions = { enableHighAccuracy: true, timeout: 15000, maximumAge: 2000 };
  const MIN_PATH_DISTANCE = 2.0;

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371000.0; 
    const dLat = Math.toRadians(lat2 - lat1);
    const dLon = Math.toRadians(lon2 - lon1);
    const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
              Math.cos(Math.toRadians(lat1)) * Math.cos(Math.toRadians(lat2)) *
              Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
  };

  const customMarkerIcon = useMemo(() => L.divIcon({
    html: '<div style="font-size: 24px; line-height: 1;">🪷</div>',
    className: '',
    iconSize: [40, 40],
    iconAnchor: [20, 40]
  }), []);

  useEffect(() => {
    songApi.getTodaysSongs().then(res => {
      if (res.data.length > 0) {
        setTodaysSongs(res.data);
        setActiveSong(res.data[0]);
        setCurrentSongIndex(0);
      }
    });
    return () => {
      disconnectWebSocket();
      if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current);
      if (pathUpdateTimerRef.current) clearTimeout(pathUpdateTimerRef.current);
    };
  }, []);

  const flushPathBuffer = useCallback(() => {
    const points = pendingPointsRef.current;
    if (points.length > 0) {
      setPath(prev => {
        const newPoints = [];
        let lastPoint = prev.length > 0 ? prev[prev.length - 1] : null;
        for (const newPos of points) {
          if (!lastPoint || calculateDistance(lastPoint[0], lastPoint[1], newPos[0], newPos[1]) >= MIN_PATH_DISTANCE) {
            newPoints.push(newPos);
            lastPoint = newPos;
          }
        }
        return newPoints.length > 0 ? [...prev, ...newPoints] : prev;
      });
      pendingPointsRef.current = [];
    }
    pathUpdateTimerRef.current = null;
  }, []);

  const addPathPoint = useCallback((newPos) => {
    pendingPointsRef.current.push(newPos);
    if (!pathUpdateTimerRef.current) pathUpdateTimerRef.current = setTimeout(flushPathBuffer, 2000);
  }, [flushPathBuffer]);

  const handleSongChange = useCallback((song) => {
    if (audioRef.current) { audioRef.current.pause(); setIsPlaying(false); setCurrentTime(0); setDuration(0); }
    setActiveSong(song);
  }, []);

  useEffect(() => {
    if (activeSong && audioRef.current) {
      audioRef.current.load();
      const timer = setTimeout(() => { audioRef.current?.play().then(() => setIsPlaying(true)).catch(err => console.log("Autoplay blocked:", err)); }, 100);
      return () => clearTimeout(timer);
    }
  }, [activeSong]);

  const togglePlayPause = () => {
    if (!audioRef.current) return;
    if (isPlaying) { audioRef.current.pause(); setIsPlaying(false); } 
    else { audioRef.current.play().then(() => setIsPlaying(true)).catch(err => console.log("Play error:", err)); }
  };

  const handleTimeUpdate = () => { if (!isSeeking && audioRef.current) setCurrentTime(audioRef.current.currentTime); };
  const handleLoadedMetadata = () => { if (audioRef.current) setDuration(audioRef.current.duration); };
  
  const handleSeek = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const percent = Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    const newTime = percent * duration;
    if (audioRef.current) { audioRef.current.currentTime = newTime; setCurrentTime(newTime); }
  };

  const handleSeekStart = (e) => { e.preventDefault(); setIsSeeking(true); handleSeek(e); };
  const handleSeekMove = (e) => { if (isSeeking) { e.preventDefault(); handleSeek(e); } };
  const handleSeekEnd = () => setIsSeeking(false);

  const handleSongEnd = () => { if (isLooping) { audioRef.current.currentTime = 0; audioRef.current.play(); } else { playNextSong(); } };

  const playNextSong = () => {
    if (todaysSongs.length === 0) return;
    const nextIndex = (currentSongIndex + 1) % todaysSongs.length;
    setCurrentSongIndex(nextIndex); handleSongChange(todaysSongs[nextIndex]);
  };

  const playPrevSong = () => {
    if (todaysSongs.length === 0) return;
    if (audioRef.current && audioRef.current.currentTime > 3) { audioRef.current.currentTime = 0; setCurrentTime(0); return; }
    const prevIndex = (currentSongIndex - 1 + todaysSongs.length) % todaysSongs.length;
    setCurrentSongIndex(prevIndex); handleSongChange(todaysSongs[prevIndex]);
  };

  const toggleLoop = () => {
    const newLoopState = !isLooping;
    setIsLooping(newLoopState);
    if (audioRef.current) audioRef.current.loop = newLoopState;
  };

  const { currentRoundDistance, distanceToStart } = useMemo(() => {
    if (path.length < 2) return { currentRoundDistance: 0, distanceToStart: 0 };
    let dist = 0;
    for (let i = 1; i < path.length; i++) {
      const d = calculateDistance(path[i-1][0], path[i-1][1], path[i][0], path[i][1]);
      if (d > 1.0) dist += d;
    }
    const distToStart = calculateDistance(path[0][0], path[0][1], path[path.length - 1][0], path[path.length - 1][1]);
    return { currentRoundDistance: dist, distanceToStart: distToStart };
  }, [path]);

  const updateStatus = useCallback((msg) => {
    if (typeof msg === 'object' && msg.status === "SUCCESS") { 
      setCurrentRound(msg.round); setStatusMsg("Round Complete! 🙏"); 
      if (pathUpdateTimerRef.current) { clearTimeout(pathUpdateTimerRef.current); pathUpdateTimerRef.current = null; }
      flushPathBuffer(); setPath([]); pendingPointsRef.current = [];
    } else { setStatusMsg(typeof msg === 'string' ? msg : msg.message); }
  }, [flushPathBuffer]);

  const startSession = async () => {
    try {
      const res = await sessionApi.startSession({ numberOfRounds: totalRounds, distancePerRound: distance });
      setSessionId(res.data.id);
      setShowSetup(false); // <--- THIS UNMOUNTS THE 3D CANVAS INSTANTLY
      setShowControls(true);
      setStatusMsg("Acquiring GPS signal...");
      setPath([]); pendingPointsRef.current = [];
      if (pathUpdateTimerRef.current) { clearTimeout(pathUpdateTimerRef.current); pathUpdateTimerRef.current = null; }
      
      connectWebSocket(res.data.id, () => {}, (update) => updateStatus(update));

      if (watchRef.current) navigator.geolocation.clearWatch(watchRef.current);

      watchRef.current = navigator.geolocation.watchPosition(
        (position) => {
          const { latitude, longitude, accuracy } = position.coords;
          const newPos = [latitude, longitude];
          setPos(newPos); setGpsAccuracy(accuracy); setIsTracking(true);
          addPathPoint(newPos);
          try { sendLocation(res.data.id, latitude, longitude, accuracy); } catch (wsError) { console.warn("WS send failed:", wsError); }
          if (accuracy < 10) setStatusMsg("GPS: Excellent accuracy • Tracking active");
          else if (accuracy < 25) setStatusMsg("GPS: Good accuracy • Tracking active");
          else setStatusMsg("GPS: Low accuracy • Move to open area");
        },
        (error) => {
          setIsTracking(false);
          if (error.code === error.PERMISSION_DENIED) updateStatus("❌ GPS permission denied.");
          else if (error.code === error.POSITION_UNAVAILABLE) updateStatus("⚠️ GPS unavailable.");
          else if (error.code === error.TIMEOUT) updateStatus("⏱️ GPS timeout. Retrying...");
          else updateStatus("GPS Error: " + error.message);
        },
        geoOptions
      );
    } catch (error) { console.error("Failed to start session:", error); updateStatus("Failed to start session"); }
  };

  const triggerRoundComplete = async () => {
    try { await sessionApi.updateRound(sessionId, currentRound + 1); } 
    catch (error) { console.error("Round validation failed:", error); updateStatus("Round validation failed"); }
  };

  const recenterMap = () => {
    navigator.geolocation.getCurrentPosition(
      (position) => { setPos([position.coords.latitude, position.coords.longitude]); setRecenterTrigger(prev => !prev); },
      (error) => { console.error("GPS Error: ", error); updateStatus("Could not get location"); },
      geoOptions
    );
  };

  const endSession = () => {
    disconnectWebSocket();
    if (watchRef.current) { navigator.geolocation.clearWatch(watchRef.current); watchRef.current = null; }
    if (pathUpdateTimerRef.current) { clearTimeout(pathUpdateTimerRef.current); pathUpdateTimerRef.current = null; }
    pendingPointsRef.current = []; setIsTracking(false); setGpsAccuracy(null);
    setShowControls(false); setSessionId(null); setShowSetup(true);
    setStatusMsg("Tap the Lotus to begin"); setPath([]);
  };

  const progressPercentage = Math.min((currentRoundDistance / distance) * 100, 100);
  const seekProgress = duration > 0 ? (currentTime / duration) * 100 : 0;

  const getAccuracyColor = () => { if (!gpsAccuracy) return 'text-gray-400'; if (gpsAccuracy < 10) return 'text-green-500'; if (gpsAccuracy < 25) return 'text-yellow-500'; return 'text-red-500'; };
  const getAccuracyLabel = () => { if (!gpsAccuracy) return '—'; if (gpsAccuracy < 10) return 'Excellent'; if (gpsAccuracy < 25) return 'Good'; return 'Low'; };

  return (
    <div className="relative h-full w-full bg-gray-900">
      {/* Full Screen Map */}
      <div className="absolute inset-0 z-0">
        <MapContainer center={pos} zoom={16} className="h-full w-full" zoomControl={false} attributionControl={false}>
          <TileLayer url="https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png" />
          <Marker position={pos} icon={customMarkerIcon} />
          {path.length > 1 && (
            <Polyline positions={path} pathOptions={{ color: '#ffc966', weight: 6, opacity: 0.9, lineJoin: 'round', lineCap: 'round' }} />
          )}
          <RecenterMap pos={pos} trigger={recenterTrigger} />
        </MapContainer>
      </div>

      {/* GPS Status Indicator (bottom left) */}
      {showControls && (
        <div className="absolute bottom-4 left-4 z-10 pointer-events-auto">
          <div className={`flex items-center gap-2 px-3 py-2 rounded-full shadow-lg backdrop-blur-md ${isTracking ? 'bg-green-900/80 border border-green-500/50' : 'bg-red-900/80 border border-red-500/50'}`}>
            <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${isTracking ? 'bg-green-400' : 'bg-red-400'}`} />
            <div className="text-white text-xs">
              <span className="font-semibold">{isTracking ? 'TRACKING' : 'OFFLINE'}</span>
              {gpsAccuracy && <span className={`ml-2 ${getAccuracyColor()}`}>±{gpsAccuracy.toFixed(0)}m</span>}
            </div>
          </div>
        </div>
      )}

      {/* Floating UI Overlay */}
      <div className="absolute top-4 left-0 right-0 z-10 p-4 pointer-events-none">
        <div className="pointer-events-auto max-w-sm mx-auto space-y-3">
          
          <div className="bg-black/70 backdrop-blur-md text-white px-4 py-2 rounded-xl text-sm text-center shadow-lg animate-fade-in">
            {statusMsg}
            {path.length > 0 && <div className="text-[10px] text-gray-400 mt-0.5">{path.length} points recorded</div>}
          </div>

          {/* ✅ 3D IMMERSIVE SETUP PANEL */}
          {showSetup && (
            <div className="pointer-events-auto relative">
              {/* 3D BACKGROUND: Unmounts immediately when walk starts to save battery */}
              <DivineLight />

              {/* UI Overlay on top of 3D */}
              <div className="relative z-10 bg-black/40 backdrop-blur-md rounded-2xl shadow-2xl p-5 border border-saffron-500/30 space-y-4 mx-4 mt-[-2rem]">
                <h3 className="font-devotional text-2xl text-saffron-200 text-center drop-shadow-lg">
                  Setup Session
                </h3>
                
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-saffron-200 mb-1 uppercase tracking-wide">Rounds</label>
                    <input 
                      type="number" 
                      value={totalRounds} 
                      onChange={(e) => setTotalRounds(parseInt(e.target.value) || 0)} 
                      className="w-full px-3 py-2.5 bg-white/10 border border-saffron-500/50 rounded-lg text-sm text-white placeholder-saffron-200 focus:ring-2 focus:ring-saffron-400 outline-none" 
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-saffron-200 mb-1 uppercase tracking-wide">Target Distance (meters)</label>
                    <input 
                      type="number" 
                      value={distance} 
                      onChange={(e) => setDistance(parseInt(e.target.value) || 0)} 
                      className="w-full px-3 py-2.5 bg-white/10 border border-saffron-500/50 rounded-lg text-sm text-white placeholder-saffron-200 focus:ring-2 focus:ring-saffron-400 outline-none" 
                    />
                  </div>
                </div>

                <button 
                  onClick={startSession} 
                  className="w-full py-3.5 bg-gradient-to-r from-saffron-500 to-saffron-700 text-white rounded-xl shadow-glow-saffron hover:shadow-xl active:scale-[0.98] transition-transform flex items-center justify-center gap-2 font-bold text-base"
                >
                  <Send className="w-5 h-5" /><span>Begin Pradakshanalu</span>
                </button>
              </div>
            </div>
          )}

          {showControls && (
            <div className="pointer-events-auto bg-white/90 backdrop-blur-xl rounded-2xl shadow-2xl p-4 border border-saffron-100 space-y-3 animate-slide-up">
              <div className="flex justify-between items-center text-sm font-bold text-gray-800 bg-saffron-50 p-2 rounded-lg">
                <span className="font-devotional text-lg text-saffron-800">Round Progress</span>
                <span className="text-saffron-600 text-2xl font-devotional">{currentRound}/{totalRounds}</span>
              </div>
              
              <div className="flex items-center justify-between bg-gray-50 px-3 py-2 rounded-lg">
                <div className="flex items-center gap-2">
                  <Radio className={`w-4 h-4 ${getAccuracyColor()}`} />
                  <span className="text-xs font-semibold text-gray-600">GPS Signal</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold ${getAccuracyColor()}`}>{getAccuracyLabel()}</span>
                  {gpsAccuracy && <span className="text-[10px] text-gray-400">(±{gpsAccuracy.toFixed(0)}m)</span>}
                </div>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 p-3 rounded-xl space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-semibold text-blue-600 uppercase tracking-wide">Distance Walked</span>
                  <span className="text-base font-bold text-blue-800">{currentRoundDistance.toFixed(1)}m</span>
                </div>
                <div className="w-full bg-blue-200 rounded-full h-2.5 overflow-hidden">
                  <div className="bg-blue-600 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progressPercentage}%` }} />
                </div>
                <div className="flex justify-between text-xs text-gray-500 font-medium">
                  <span>Target: {distance}m</span>
                  <span>{progressPercentage.toFixed(0)}%</span>
                </div>
                {path.length > 10 && (
                  <div className="flex justify-between items-center pt-2 mt-1 border-t border-blue-100">
                    <span className="text-xs text-gray-500">Return to Start</span>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${distanceToStart <= 15 ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-600'}`}>
                      {distanceToStart.toFixed(1)}m {distanceToStart <= 15 ? '✓' : '🏃'}
                    </span>
                  </div>
                )}
              </div>

              <button onClick={triggerRoundComplete} className="w-full py-3 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl shadow-lg flex items-center justify-center gap-2 active:scale-[0.98] transition-transform">
                <CheckCircle className="w-5 h-5" /> Finish Round {currentRound + 1}
              </button>

              <div className="flex gap-2">
                <button onClick={recenterMap} className="flex-1 py-2.5 bg-gray-100 text-gray-700 rounded-xl font-bold hover:bg-gray-200 flex items-center justify-center gap-2 transition-colors">
                  <Navigation className="w-4 h-4" /> Re-center
                </button>
                <button onClick={endSession} className="flex-1 py-2.5 border-2 border-red-400 text-red-500 rounded-xl font-bold hover:bg-red-50 flex items-center justify-center gap-2 transition-colors">
                  <Flag className="w-4 h-4" /> End
                </button>
              </div>
            </div>
          )}

          {/* Custom Audio Player */}
          {todaysSongs.length > 0 && activeSong && (
            <div className="pointer-events-auto bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-saffron-100 overflow-hidden animate-slide-up">
              <audio ref={audioRef} preload="metadata" onTimeUpdate={handleTimeUpdate} onLoadedMetadata={handleLoadedMetadata} onEnded={handleSongEnd} onPlay={() => setIsPlaying(true)} onPause={() => setIsPlaying(false)}>
                <source src={activeSong.songUrl} type="audio/mpeg" />
              </audio>

              <div className="flex items-center gap-3 bg-gradient-to-r from-saffron-500 to-saffron-700 px-3 py-2">
                <div className="h-11 w-9 rounded-md overflow-hidden shadow-md bg-black/20 flex-shrink-0 flex items-center justify-center">
                  <img src={getGodImagePath(activeSong.godName)} alt={activeSong.godName} className="h-full w-auto object-cover" />
                </div>
                <div className="flex-1 min-w-0 text-right">
                  <p className="text-white text-xs font-bold truncate">{activeSong.songName}</p>
                  <p className="text-saffron-100 text-[10px] truncate font-medium">{activeSong.godName} • {currentSongIndex + 1}/{todaysSongs.length}</p>
                </div>
              </div>

              <div className="px-3 pt-2 pb-1 bg-white">
                <div ref={seekBarRef} className="relative w-full h-2 bg-gray-200 rounded-full cursor-pointer group" onMouseDown={handleSeekStart} onMouseMove={handleSeekMove} onMouseUp={handleSeekEnd} onMouseLeave={handleSeekEnd} onTouchStart={handleSeekStart} onTouchMove={handleSeekMove} onTouchEnd={handleSeekEnd}>
                  <div className="absolute left-0 top-0 h-full bg-gradient-to-r from-saffron-400 to-saffron-600 rounded-full" style={{ width: `${seekProgress}%` }} />
                  <div className="absolute top-1/2 -translate-y-1/2 w-4 h-4 bg-white border-2 border-saffron-600 rounded-full shadow-md opacity-0 group-hover:opacity-100 transition-opacity" style={{ left: `calc(${seekProgress}% - 8px)` }} />
                </div>
                <div className="flex justify-between mt-1">
                  <span className="text-[10px] text-gray-400 font-mono">{formatTime(currentTime)}</span>
                  <span className="text-[10px] text-gray-400 font-mono">{formatTime(duration)}</span>
                </div>
              </div>

              <div className="flex items-center justify-center gap-6 py-2 bg-saffron-50/50">
                <button onClick={playPrevSong} className="text-saffron-700 hover:text-saffron-900 active:scale-90 transition-all p-1" title="Previous Song"><SkipBack className="w-5 h-5" fill="currentColor" /></button>
                <button onClick={toggleLoop} className={`transition-all active:scale-90 p-1 ${isLooping ? 'text-green-600' : 'text-gray-400 hover:text-gray-600'}`} title={isLooping ? "Disable Loop" : "Enable Loop"}><Repeat className="w-5 h-5" fill={isLooping ? "currentColor" : "none"} /></button>
                <button onClick={togglePlayPause} className="w-10 h-10 bg-gradient-to-br from-saffron-500 to-saffron-700 text-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl active:scale-90 transition-all" title={isPlaying ? "Pause" : "Play"}>
                  {isPlaying ? <Pause className="w-5 h-5" fill="currentColor" /> : <Play className="w-5 h-5 ml-0.5" fill="currentColor" />}
                </button>
                <button onClick={playNextSong} className="text-saffron-700 hover:text-saffron-900 active:scale-90 transition-all p-1" title="Next Song"><SkipForward className="w-5 h-5" fill="currentColor" /></button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}