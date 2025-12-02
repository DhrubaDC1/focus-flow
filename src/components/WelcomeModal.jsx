import React, { useState, useEffect } from 'react';
import { X, Sparkles, Clock, Wind, Save } from 'lucide-react';

const WelcomeModal = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const hasVisited = localStorage.getItem('focusFlowHasVisited');
    if (!hasVisited) {
      setIsOpen(true);
    }
  }, []);

  const handleClose = () => {
    localStorage.setItem('focusFlowHasVisited', 'true');
    setIsOpen(false);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-lg w-full shadow-2xl border border-gray-200 dark:border-gray-700 relative animate-in zoom-in-95 duration-300">
        <button 
          onClick={handleClose}
          className="absolute right-4 top-4 text-gray-400 hover:text-gray-600 dark:hover:text-white transition-colors"
        >
          <X size={24} />
        </button>

        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-primary-100 dark:bg-primary-900/50 text-primary-600 dark:text-primary-400 mb-4">
            <Sparkles size={32} />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Welcome to Focus Flow</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Your personal sanctuary for productivity and relaxation.
          </p>
        </div>

        <div className="space-y-6 mb-8">
          <div className="flex items-start gap-4">
            <div className="p-2 rounded-lg bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 shrink-0">
              <Wind size={20} />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">Mix Your Soundscape</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Combine rain, wind, and white noise to create your perfect environment.</p>
            </div>
          </div>
          
          <div className="flex items-start gap-4">
            <div className="p-2 rounded-lg bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 shrink-0">
              <Clock size={20} />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">Focus with Pomodoro</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Use the built-in timer to manage your work and break sessions.</p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <div className="p-2 rounded-lg bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 shrink-0">
              <Save size={20} />
            </div>
            <div>
              <h3 className="font-medium text-gray-900 dark:text-white">Save & Share</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400">Save your favorite mixes as presets or share them with a link.</p>
            </div>
          </div>
        </div>

        <button 
          onClick={handleClose}
          className="w-full py-3 px-4 bg-gradient-to-r from-primary-500 to-cyan-500 hover:from-primary-600 hover:to-cyan-600 text-white font-medium rounded-xl shadow-lg shadow-primary-500/20 transition-all transform hover:scale-[1.02] active:scale-[0.98]"
        >
          Get Started
        </button>
      </div>
    </div>
  );
};

export default WelcomeModal;
