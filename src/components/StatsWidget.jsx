import React, { useState, useEffect } from 'react';
import { BarChart2, Clock, CheckCircle } from 'lucide-react';

const StatsWidget = () => {
  const [stats, setStats] = useState({ focusTime: 0, pomodoros: 0 });

  useEffect(() => {
    const updateStats = () => {
      const today = new Date().toLocaleDateString();
      const saved = localStorage.getItem(`focusFlowStats_${today}`);
      if (saved) {
        setStats(JSON.parse(saved));
      } else {
        setStats({ focusTime: 0, pomodoros: 0 });
      }
    };

    updateStats();
    
    // Listen for custom event to update stats in real-time
    window.addEventListener('statsUpdated', updateStats);
    
    return () => {
      window.removeEventListener('statsUpdated', updateStats);
    };
  }, []);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700 transition-colors duration-300">
      <div className="flex items-center gap-2 mb-4 text-primary-500 dark:text-primary-400">
        <BarChart2 size={24} />
        <h2 className="text-xl font-bold">Today's Stats</h2>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="p-3 bg-primary-50 dark:bg-primary-900/20 rounded-xl">
          <div className="flex items-center gap-2 text-primary-600 dark:text-primary-400 mb-1">
            <Clock size={16} />
            <span className="text-xs font-medium uppercase tracking-wider">Focus Time</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {stats.focusTime} <span className="text-sm font-normal text-gray-500 dark:text-gray-400">min</span>
          </p>
        </div>

        <div className="p-3 bg-cyan-50 dark:bg-cyan-900/20 rounded-xl">
          <div className="flex items-center gap-2 text-cyan-600 dark:text-cyan-400 mb-1">
            <CheckCircle size={16} />
            <span className="text-xs font-medium uppercase tracking-wider">Sessions</span>
          </div>
          <p className="text-2xl font-bold text-gray-900 dark:text-white">
            {stats.pomodoros}
          </p>
        </div>
      </div>
    </div>
  );
};

export default StatsWidget;
