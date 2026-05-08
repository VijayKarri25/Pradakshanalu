import { useState, useEffect } from 'react';
import { Calendar,  Flag, TrendingUp } from 'lucide-react';
import { sessionApi } from '../services/api';

export default function HistoryView() {
  const [sessions, setSessions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchSessions = async () => {
      try {
        const res = await sessionApi.getMySessions();
        setSessions(res.data);
      } catch (err) {
        console.error("Failed to load history:", err);
        setError("Failed to load session history.");
      } finally {
        setLoading(false);
      }
    };

    fetchSessions();
  }, []);

  const formatDateTime = (dateString) => {
    if (!dateString) return "N/A";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-IN', { 
      weekday: 'short', year: 'numeric', month: 'short', day: 'numeric' 
    }) + " " + date.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <div className="h-full flex flex-col bg-cream">
      {/* Header */}
      <div className="bg-white shadow-sm p-4 border-b border-saffron-100">
        <h1 className="text-2xl font-devotional text-saffron-800 text-center">My Pradakshanalu</h1>
        <p className="text-gray-500 text-xs text-center mt-1">History of your divine circumambulations</p>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-4">
        {loading && (
          <div className="flex justify-center items-center h-40">
            <p className="text-gray-500 animate-pulse">Loading history...</p>
          </div>
        )}

        {error && (
          <div className="bg-red-50 text-red-600 p-4 rounded-xl text-center border border-red-200">
            {error}
          </div>
        )}

        {!loading && !error && sessions.length === 0 && (
          <div className="flex flex-col items-center justify-center h-40 text-gray-400">
            <Flag className="w-12 h-12 mb-3 opacity-50" />
            <p className="text-lg font-medium">No Sessions Yet</p>
            <p className="text-sm">Complete your first Pradakshanalu to see it here!</p>
          </div>
        )}

        {!loading && sessions.length > 0 && (
          <div className="space-y-4">
            {sessions.map((session) => {
              const isCompleted = !session.active;
              return (
                <div 
                  key={session.id} 
                  className={`bg-white rounded-2xl shadow-sm border overflow-hidden transition-all hover:shadow-md ${
                    isCompleted ? 'border-green-200' : 'border-orange-200'
                  }`}
                >
                  {/* Status Banner */}
                  <div className={`px-4 py-2 flex items-center justify-between ${
                    isCompleted ? 'bg-green-50' : 'bg-orange-50'
                  }`}>
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      isCompleted ? 'bg-green-200 text-green-800' : 'bg-orange-200 text-orange-800'
                    }`}>
                      {isCompleted ? '✅ Completed' : '⏸️ Incomplete'}
                    </span>
                    <span className="text-xs text-gray-500 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {formatDateTime(session.startTime)}
                    </span>
                  </div>

                  {/* Stats Grid */}
                  <div className="p-4 grid grid-cols-3 gap-4 text-center">
                    <div className="bg-gray-50 rounded-xl p-2">
                      <p className="text-lg font-bold text-saffron-700">{session.currentRound}/{session.numberOfRounds}</p>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wide mt-1">Rounds</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-2">
                      <p className="text-lg font-bold text-blue-700">{session.totalDistance ? session.totalDistance.toFixed(0) : 0}m</p>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wide mt-1">Total Dist</p>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-2">
                      <p className="text-lg font-bold text-purple-700">{session.distancePerRound ? session.distancePerRound.toFixed(0) : 0}m</p>
                      <p className="text-[10px] text-gray-500 uppercase tracking-wide mt-1">Per Round</p>
                    </div>
                  </div>

                  {/* Song Info */}
                  {session.selectedGodSong && (
                    <div className="px-4 pb-3 flex items-center gap-2 text-xs text-gray-500">
                      <TrendingUp className="w-3.5 h-3.5 text-saffron-500" />
                      <span className="truncate">Song: {session.selectedGodSong.songName}</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}