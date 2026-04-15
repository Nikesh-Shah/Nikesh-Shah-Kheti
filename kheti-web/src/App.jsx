import './App.css'
import { BrowserRouter as Router } from 'react-router-dom';
import React, { useEffect } from 'react'
import { Toaster } from 'sonner'
import { useSelector } from 'react-redux'
import { initializeSocket, disconnectSocket } from './config/socket';
import AppRoutes from './routes/AppRoutes';

function App() {
  const { token, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated && token) {
      initializeSocket(token);
    } else {
      disconnectSocket();
    }

    return () => {
      disconnectSocket();
    };
  }, [isAuthenticated, token]);

  return (
    <>
      <Toaster position="top-right" richColors closeButton visibleToasts={1} />
      <Router>
        <AppRoutes />
      </Router>
    </>
  );
}

export default App
