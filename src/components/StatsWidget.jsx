
import React, { useState, useEffect } from 'react';
import { BarChart2, Activity, Database } from 'lucide-react';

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
    <div className="cyber-panel p-4 relative overflow-hidden h-full">
      <div className="flex items-center gap-2 mb-4 text-pink-500 border-b border-pink-900/50 pb-2">
        <Activity size={14} />
        <h2 className="font-mono text-[10px] font-bold uppercase tracking-widest">Perf_Metrics</h2>
      </div>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <div className="text-[9px] uppercase tracking-widest text-gray-500 mb-1">Total_Focus</div>
          <div className="font-display text-2xl text-white">
            {stats.focusTime}<span className="text-[10px] text-pink-500 ml-1">MIN</span>
          </div>
          <div className="w-full h-0.5 bg-gray-900 mt-1">
             <div className="h-full bg-pink-500" style={{ width: `${Math.min(stats.focusTime / 60 * 100, 100)}%` }}></div>
          </div>
        </div>

        <div>
          <div className="text-[9px] uppercase tracking-widest text-gray-500 mb-1">Sessions</div>
          <div className="font-display text-2xl text-white">
            {stats.pomodoros}<span className="text-[10px] text-pink-500 ml-1">CYC</span>
          </div>
           <div className="w-full h-0.5 bg-gray-900 mt-1">
             <div className="h-full bg-pink-500" style={{ width: `${Math.min(stats.pomodoros * 10, 100)}%` }}></div>
          </div>
        </div>
      </div>
      
      {/* Decorative Matrix Background */}
      <div className="absolute bottom-1 right-2 text-[8px] font-mono text-gray-800 text-right">
         Processing...<br/>
         0x4F 0xA1 0x00
      </div>
    </div>
  );
};

export default StatsWidget;
