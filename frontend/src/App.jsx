import React, { useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import ClaimControl from './components/ClaimControl';
import Features from './components/Features';
import Footer from './components/Footer';
import Dashboard from './components/Dashboard';
import CaseSetup from './components/CaseSetup';
import Login from './components/Login';

function App() {
  const [currentView, setCurrentView] = useState('landing');
  const [isAuthenticated, setIsAuthenticated] = useState(() => !!localStorage.getItem('token'));

  if (!isAuthenticated) {
    return <Login onLogin={() => setIsAuthenticated(true)} />;
  }

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsAuthenticated(false);
  };

  return (
    <div className="min-h-screen bg-white selection:bg-blue-100 selection:text-trust-blue">
      <Navbar currentView={currentView} onViewChange={setCurrentView} onLogout={handleLogout} />
      <main>
        {currentView === 'landing' && (
          <>
            <Hero onViewChange={setCurrentView} />
            <Features />
            <ClaimControl />
          </>
        )}
        
        {currentView === 'dashboard' && (
          <Dashboard currentView={currentView} onViewChange={setCurrentView} />
        )}
        
        {currentView === 'create_claim' && (
          <div className="py-8">
            <ClaimControl />
          </div>
        )}

        {currentView === 'case_setup' && (
          <CaseSetup onViewChange={setCurrentView} />
        )}
      </main>
      <Footer />
    </div>
  );
}

export default App;
