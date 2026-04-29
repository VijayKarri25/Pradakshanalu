import { useState } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import Auth from './pages/Auth';
import Tracking from './pages/Tracking';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(!!localStorage.getItem('jwt_token'));

  return (
    <ErrorBoundary>
      {isLoggedIn ? (
        <Tracking onLogout={() => setIsLoggedIn(false)} />
      ) : (
        <Auth onLogin={() => setIsLoggedIn(true)} />
      )}
    </ErrorBoundary>
  );
}