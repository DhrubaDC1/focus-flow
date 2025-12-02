import React, { useState, useEffect, useRef } from 'react';
import { Moon, Clock, X } from 'lucide-react';

const SleepTimer = ({ onTimerEnd }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isActive, setIsActive] = useState(false);
  const timerRef = useRef(null);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && isActive) {
      // Timer finished
      setIsActive(false);
      clearInterval(timerRef.current);
      if (onTimerEnd) onTimerEnd();
    }

    return () => clearInterval(timerRef.current);
  }, [isActive, timeLeft, onTimerEnd]);

  const startTimer = (minutes) => {
    setTimeLeft(minutes * 60);
    setIsActive(true);
    setIsOpen(false);
  };

  const cancelTimer = () => {
    setIsActive(false);
    setTimeLeft(0);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="relative">
      {isActive ? (
        <div className="flex items-center gap-2 px-3 py-2 bg-primary-100 dark:bg-primary-900/30 text-primary-600 dark:text-primary-400 rounded-lg">
          <Moon size={16} />
          <span className="font-mono font-medium">{formatTime(timeLeft)}</span>
          <button 
            onClick={cancelTimer}
            className="hover:text-red-500 transition-colors"
            title="Cancel Sleep Timer"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <button 
          onClick={() => setIsOpen(!isOpen)}
          className={`p-2 rounded-full transition-colors ${isOpen ? 'bg-primary-100 text-primary-600 dark:bg-primary-900/50 dark:text-primary-400' : 'bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-700'}`}
          title="Sleep Timer"
        >
          <Moon size={20} />
        </button>
      )}

      {isOpen && !isActive && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 p-2 z-50 animate-in fade-in zoom-in-95 duration-200">
          <div className="text-xs font-medium text-gray-500 dark:text-gray-400 px-2 py-1 mb-1 uppercase tracking-wider">
            Set Sleep Timer
          </div>
          <div className="grid grid-cols-1 gap-1">
            {[15, 30, 45, 60].map((min) => (
              <button
                key={min}
                onClick={() => startTimer(min)}
                className="flex items-center gap-2 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors text-left"
              >
                <Clock size={14} />
                {min} Minutes
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SleepTimer;
