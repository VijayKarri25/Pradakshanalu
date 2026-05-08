import { Routes, Route, Navigate, useNavigate, useLocation } from 'react-router-dom';
import { LogOut } from 'lucide-react'; // Added Logout icon
import MapView from './pages/MapView';
import AuthView from './pages/AuthView';
import SongsView from './pages/SongsView';
import HistoryView from './pages/HistoryView';
import MobileNav from './components/MobileNav';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('jwt_token');
  if (!token) return <Navigate to="/auth" replace />;
  return children;
}

export default function App() {
  const navigate = useNavigate();
  const location = useLocation();
  const isAuthPage = location.pathname === '/auth';
  const currentPage = location.pathname.replace('/', '') || 'map';

  const handleNav = (id) => navigate(`/${id}`);

  // ✅ LOGOUT FUNCTION
  const handleLogout = () => {
    localStorage.removeItem('jwt_token');
    navigate('/auth');
  };

  return (
    <div className="h-screen w-screen overflow-hidden bg-cream flex flex-col md:flex-row">
      
      {/* Desktop Sidebar */}
      {!isAuthPage && (
        <div className="hidden md:flex w-72 bg-white shadow-xl flex-col border-r border-saffron-100 z-30">
          <div className="p-6 bg-gradient-to-br from-saffron-500 to-saffron-700">
            <h1 className="text-2xl font-devotional text-white text-center">🙏 Pradakshanalu</h1>
            <p className="text-saffron-100 text-center text-xs mt-1 tracking-widest">DIVINE CIRCUMAMBULATION</p>
          </div>
          
          <nav className="flex-1 py-4 space-y-1 px-3">
            {[
              { id: 'map', icon: '🪷', label: 'Live Track' },
              { id: 'songs', icon: '🎵', label: "Today's Songs" },
              { id: 'history', icon: '📜', label: 'History' },
            ].map((item) => (
              <button
                key={item.id}
                onClick={() => handleNav(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left transition-all duration-200 ${
                  currentPage === item.id 
                    ? 'bg-saffron-50 text-saffron-700 font-bold border-l-4 border-saffron-500' 
                    : 'text-gray-600 hover:bg-saffron-50'
                }`}
              >
                <span className="text-2xl">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </button>
            ))}
          </nav>

          {/* ✅ LOGOUT BUTTON ADDED HERE */}
          <div className="p-3 border-t border-gray-100">
            <button
              onClick={handleLogout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-left text-red-500 hover:bg-red-50 transition-colors font-medium"
            >
              <LogOut className="w-5 h-5" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 relative overflow-hidden">
        <Routes>
          <Route path="/auth" element={<AuthView />} />
          <Route path="/map" element={<ProtectedRoute><MapView /></ProtectedRoute>} />
          <Route path="/songs" element={<ProtectedRoute><SongsView /></ProtectedRoute>} />
          <Route path="/history" element={<ProtectedRoute><HistoryView /></ProtectedRoute>} />
          <Route path="*" element={<Navigate to="/map" replace />} />
        </Routes>
      </div>

      {/* Mobile Bottom Nav */}
      {!isAuthPage && (
        <div className="md:hidden fixed bottom-0 left-0 right-0 z-50 safe-bottom bg-white border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.1)]">
          <MobileNav page={currentPage} setPage={handleNav} />
        </div>
      )}
    </div>
  );
}