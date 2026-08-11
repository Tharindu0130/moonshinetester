import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import { Home } from './pages/Home';
import { Comparison } from './pages/Comparison';
import { Stethoscope, Mic, GitCompare } from 'lucide-react';

const AppContent = () => {
  const location = useLocation();

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-gray-800 bg-gray-900/50 sticky top-0 z-10 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="bg-primary/20 p-2 rounded-lg text-primary">
                <Stethoscope size={24} />
              </div>
              <div>
                <h1 className="font-bold text-lg tracking-tight">Moonshine Speech-to-Text Test</h1>
                <p className="text-xs text-muted-foreground">Moonshine Voice Evaluator</p>
              </div>
            </div>
            
            <nav className="flex gap-2">
              <Link 
                to="/" 
                className={`px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium transition-colors ${
                  location.pathname === '/' 
                    ? 'bg-gray-800 text-white' 
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <Mic size={16} />
                Tester
              </Link>
              <Link 
                to="/compare" 
                className={`px-4 py-2 rounded-md flex items-center gap-2 text-sm font-medium transition-colors ${
                  location.pathname === '/compare' 
                    ? 'bg-gray-800 text-white' 
                    : 'text-gray-400 hover:text-white hover:bg-gray-800/50'
                }`}
              >
                <GitCompare size={16} />
                Compare
              </Link>
            </nav>
          </div>
        </div>
      </header>

      <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/compare" element={<Comparison />} />
        </Routes>
      </main>
      
      <footer className="border-t border-gray-800 py-6 text-center text-sm text-gray-500">
        <p>Proof of Concept for evaluating Moonshine Speech-to-Text</p>
      </footer>
    </div>
  );
};

function App() {
  return (
    <Router>
      <AppContent />
    </Router>
  );
}

export default App;
