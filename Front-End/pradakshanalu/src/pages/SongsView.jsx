import { useState, useEffect, useRef } from 'react';
import { Music, ChevronDown, ChevronUp, Play, Pause } from 'lucide-react';
import { songApi } from '../services/api';
import { getGodImagePath, getGodVisual } from '../utils/godImages';

const DAY_MAP = {
  MONDAY: { label: 'Monday', god: 'Lord Shiva' },
  TUESDAY: { label: 'Tuesday', god: 'Hanuman & Subramanyam' },
  WEDNESDAY: { label: 'Wednesday', god: 'Ganesha & Ayyappa' },
  THURSDAY: { label: 'Thursday', god: 'Sai Baba & Guru Datta' },
  FRIDAY: { label: 'Friday', god: 'Lakshmi & Durga' },
  SATURDAY: { label: 'Saturday', god: 'Vishnu & Shani' },
  SUNDAY: { label: 'Sunday', god: 'Lord Surya' }
};

const DAY_ORDER = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

export default function SongsView() {
  const [groupedSongs, setGroupedSongs] = useState({});
  const [expandedDay, setExpandedDay] = useState(null);
  const [activeSong, setActiveSong] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef(null);

  useEffect(() => {
    songApi.getAllSongs().then(res => {
      const grouped = res.data.reduce((acc, song) => {
        const day = song.dayOfWeek || 'SUNDAY';
        if (!acc[day]) acc[day] = [];
        acc[day].push(song);
        return acc;
      }, {});
      setGroupedSongs(grouped);
      
      const jsDay = new Date().getDay();
      const todayIndex = jsDay === 0 ? 6 : jsDay - 1;
      setExpandedDay(DAY_ORDER[todayIndex]);
    }).catch(err => console.error("Failed to load songs", err));
  }, []);

  const handlePlaySong = (song) => {
    if (activeSong?.id === song.id) {
      isPlaying ? audioRef.current?.pause() : audioRef.current?.play();
      setIsPlaying(!isPlaying);
    } else {
      setActiveSong(song);
      setIsPlaying(true);
      setTimeout(() => audioRef.current?.play(), 100);
    }
  };

  const toggleDay = (day) => setExpandedDay(prev => (prev === day ? null : day));

  return (
    <div className="h-full flex flex-col bg-cream relative">
      <div className="bg-white shadow-sm p-4 border-b border-saffron-100 z-10">
        <h1 className="text-2xl font-devotional text-saffron-800 text-center">Daily Bhajans</h1>
        <p className="text-gray-500 text-xs text-center mt-1">Divine songs for every day of the week</p>
      </div>

      <div className="flex-1 overflow-y-auto p-4 pb-36 space-y-4">
        {DAY_ORDER.map(day => {
          const songs = groupedSongs[day];
          if (!songs || songs.length === 0) return null;
          
          const dayInfo = DAY_MAP[day];
          const isExpanded = expandedDay === day;

          // DYNAMIC LOGIC: Show the image of the God whose song is currently playing
          const currentPlayingGod = activeSong ? activeSong.godName : null;
          const displayGod = songs.find(s => s.godName === currentPlayingGod)?.godName || songs[0].godName;
          
          const visual = getGodVisual(displayGod);
          const imgPath = getGodImagePath(displayGod);

          return (
            <div key={day} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all">
              {/* Accordion Header */}
              <button
                onClick={() => toggleDay(day)}
                className="w-full flex items-center justify-between p-4 hover:bg-saffron-50/50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <span className="text-3xl">{visual.emoji}</span>
                  <div className="text-left">
                    <h3 className="font-bold text-gray-800 text-lg">{dayInfo.label}</h3>
                    <p className="text-xs text-gray-500">{dayInfo.god} • {songs.length} songs</p>
                  </div>
                </div>
                <div className="text-saffron-600">
                  {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                </div>
              </button>

              {/* Accordion Body */}
              {isExpanded && (
                <div className="border-t border-gray-100">
                  
                  {/* ✅ AUTO-SIZING GOD IMAGE BANNER */}
                  <div className="relative w-full h-56 sm:h-64 md:h-72 flex items-center justify-center overflow-hidden bg-gray-900">
                    {/* Background Gradients */}
                    <div className="absolute inset-0 transition-all duration-700" style={{ background: visual.bg }}></div>
                    <div className="absolute inset-0 transition-all duration-700" style={{ background: visual.pattern }}></div>
                    
                    {/* Image Container: h-full w-auto scales it perfectly based on screen height */}
                    <img 
                      src={imgPath} 
                      alt={displayGod}
                      className="relative z-10 h-full w-auto object-contain drop-shadow-2xl transition-all duration-500"
                    />
                  </div>

                  {/* Song List */}
                  <div className="bg-gray-50/50 divide-y divide-gray-100">
                    {songs.map((song) => (
                      <button
                        key={song.id}
                        onClick={() => handlePlaySong(song)}
                        className={`w-full flex items-center gap-3 p-3 transition-all text-left
                          ${activeSong?.id === song.id ? 'bg-saffron-100 border-l-4 border-l-saffron-500' : 'hover:bg-white pl-4'}`}
                      >
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                          activeSong?.id === song.id ? 'bg-saffron-500 text-white' : 'bg-gray-200 text-gray-600'
                        }`}>
                          {activeSong?.id === song.id && isPlaying ? (
                            <Pause className="w-4 h-4" fill="currentColor" />
                          ) : (
                            <Play className="w-4 h-4 ml-0.5" fill="currentColor" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className={`font-semibold text-sm truncate ${activeSong?.id === song.id ? 'text-saffron-700' : 'text-gray-800'}`}>
                            {song.songName}
                          </p>
                          <p className="text-xs text-gray-400 truncate">{song.godName}</p>
                        </div>
                        <Music className="w-4 h-4 text-gray-300 flex-shrink-0" />
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Sticky Bottom Player */}
      {activeSong && (
        <div className="absolute bottom-0 left-0 right-0 bg-white border-t border-saffron-100 shadow-[0_-4px_20px_rgba(0,0,0,0.1)] z-20 p-3">
          <div className="flex items-center gap-3 max-w-4xl mx-auto">
            
            {/* ✅ Auto-sized thumbnail for the actively playing God */}
            <div className="relative w-11 h-14 flex-shrink-0 rounded-lg overflow-hidden shadow-md bg-gray-200 hidden sm:flex">
               <img 
                  src={getGodImagePath(activeSong.godName)} 
                  alt={activeSong.godName}
                  className="h-full w-auto object-cover"
               />
            </div>

            <button 
              onClick={() => handlePlaySong(activeSong)} 
              className="w-12 h-12 bg-gradient-to-br from-saffron-500 to-saffron-700 rounded-full flex items-center justify-center text-white shadow-lg flex-shrink-0 active:scale-95 transition-transform"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
            </button>
            
            <div className="flex-1 min-w-0">
              <p className="text-sm font-bold text-gray-800 truncate">{activeSong.songName}</p>
              <p className="text-xs text-gray-500 truncate">{activeSong.godName}</p>
            </div>

            <audio
              ref={audioRef}
              src={activeSong.songUrl}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              onEnded={() => setIsPlaying(false)}
              className="hidden"
            />
          </div>
        </div>
      )}
    </div>
  );
}