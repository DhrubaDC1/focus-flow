import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Timer as TimerIcon, Settings, X, Check } from 'lucide-react';
import { soundEngine } from '../utils/SoundEngine';

const Timer = () => {
  // Load settings from local storage or default
  const [workDuration, setWorkDuration] = useState(() => parseInt(localStorage.getItem('focusFlowWork')) || 25);
  const [breakDuration, setBreakDuration] = useState(() => parseInt(localStorage.getItem('focusFlowBreak')) || 5);
  
  const [timeLeft, setTimeLeft] = useState(workDuration * 60);
  const [isActive, setIsActive] = useState(false);
  const [mode, setMode] = useState('work'); // 'work' or 'break'
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  
  const timerRef = useRef(null);

  useEffect(() => {
    localStorage.setItem('focusFlowWork', workDuration);
    localStorage.setItem('focusFlowBreak', breakDuration);
  }, [workDuration, breakDuration]);

  // Reset timer when durations change if not active
  useEffect(() => {
    if (!isActive) {
      setTimeLeft(mode === 'work' ? workDuration * 60 : breakDuration * 60);
    }
  }, [workDuration, breakDuration, mode, isActive]); // Added mode and isActive to dependencies

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
        
        // Update Focus Time Stats (only in work mode)
        if (mode === 'work') {
          const today = new Date().toLocaleDateString();
          const statsKey = `focusFlowStats_${today}`;
          const currentStats = JSON.parse(localStorage.getItem(statsKey) || '{"focusTime": 0, "pomodoros": 0}');
          
          // We increment by 1 second, but store in minutes. 
          // To avoid frequent writes, maybe we should store seconds or write less often?
          // For simplicity, let's just update a "seconds" counter in a separate key or just update every minute?
          // Let's stick to the plan: "When timer ticks (work mode), increment daily focus time."
          // Actually, writing to localStorage every second is bad for performance.
          // Let's update stats every minute (when timeLeft % 60 === 0)
          
          if (timeLeft % 60 === 0 && timeLeft !== workDuration * 60) {
             currentStats.focusTime += 1;
             localStorage.setItem(statsKey, JSON.stringify(currentStats));
             window.dispatchEvent(new Event('statsUpdated'));
          }
        }
      }, 1000);
    } else if (timeLeft === 0) {
      // Timer finished
      soundEngine.playBeep();
      setIsActive(false);
      clearInterval(timerRef.current);
      
      // Update Pomodoro Stats
      if (mode === 'work') {
        const today = new Date().toLocaleDateString();
        const statsKey = `focusFlowStats_${today}`;
        const currentStats = JSON.parse(localStorage.getItem(statsKey) || '{"focusTime": 0, "pomodoros": 0}');
        currentStats.pomodoros += 1;
        // Also add the last minute if it wasn't caught by the interval
        // (e.g. if duration was 25:00, we added 24 mins, the last one finishes now)
        // Actually, the interval check `timeLeft % 60 === 0` happens at 24:00, 23:00... 1:00. 
        // At 0:00 it doesn't run because we are in the `else if (timeLeft === 0)` block.
        // So we need to add the last minute here.
        currentStats.focusTime += 1;
        
        localStorage.setItem(statsKey, JSON.stringify(currentStats));
        window.dispatchEvent(new Event('statsUpdated'));
      }
      
      // Switch mode
      if (mode === 'work') {
        setMode('break');
        setTimeLeft(breakDuration * 60);
      } else {
        setMode('work');
        setTimeLeft(workDuration * 60);
      }
    }

    return () => clearInterval(timerRef.current);
  }, [isActive, timeLeft, mode, workDuration, breakDuration]);

  const toggleTimer = () => {
    setIsActive(!isActive);
  };

  const resetTimer = () => {
    setIsActive(false);
    setMode('work');
    setTimeLeft(workDuration * 60);
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  if (isSettingsOpen) {
    return (
      <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 backdrop-blur-sm shadow-sm dark:shadow-none transition-colors">
        <div className="flex items-center justify-between mb-4 text-primary-500 dark:text-primary-400">
          <div className="flex items-center gap-2">
            <Settings size={20} />
            <h2 className="font-medium uppercase tracking-wider text-sm">Timer Settings</h2>
          </div>
          <button onClick={() => setIsSettingsOpen(false)} className="text-gray-400 hover:text-gray-600 dark:hover:text-white">
            <X size={18} />
          </button>
        </div>

        <div className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Work (min)</label>
            <input 
              type="number" 
              min="1" 
              max="60"
              value={workDuration}
              onChange={(e) => setWorkDuration(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1">Break (min)</label>
            <input 
              type="number" 
              min="1" 
              max="30"
              value={breakDuration}
              onChange={(e) => setBreakDuration(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
            />
          </div>
          <button 
            onClick={() => { setIsSettingsOpen(false); resetTimer(); }}
            className="w-full py-2 bg-primary-500 hover:bg-primary-600 text-white rounded-lg flex items-center justify-center gap-2 transition-colors"
          >
            <Check size={16} /> Save & Reset
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 backdrop-blur-sm shadow-sm dark:shadow-none transition-colors group relative">
      <button 
        onClick={() => setIsSettingsOpen(true)}
        className="absolute top-4 right-4 text-gray-400 hover:text-primary-500 dark:hover:text-primary-400 opacity-0 group-hover:opacity-100 transition-opacity"
        title="Timer Settings"
      >
        <Settings size={16} />
      </button>

      <div className="flex items-center gap-2 mb-4 text-indigo-500 dark:text-indigo-400">
        <TimerIcon size={20} />
        <h2 className="font-medium uppercase tracking-wider text-sm">Pomodoro Timer</h2>
      </div>
      
      <div className="text-center mb-6">
        <div className="text-5xl font-mono font-bold text-gray-900 dark:text-white mb-2">
          {formatTime(timeLeft)}
        </div>
        <div className="text-sm text-gray-500 dark:text-gray-400 uppercase tracking-widest">
          {mode === 'work' ? 'Focus Time' : 'Break Time'}
        </div>
      </div>

      <div className="flex justify-center gap-4">
        <button
          onClick={toggleTimer}
          className={`p-3 rounded-full transition-all ${isActive ? 'bg-amber-100 text-amber-600 dark:bg-amber-500/20 dark:text-amber-400 hover:bg-amber-200 dark:hover:bg-amber-500/30' : 'bg-indigo-500 text-white hover:bg-indigo-600 shadow-lg shadow-indigo-500/20'}`}
        >
          {isActive ? <Pause size={24} /> : <Play size={24} />}
        </button>
        <button
          onClick={resetTimer}
          className="p-3 rounded-full bg-gray-200 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600 hover:text-gray-900 dark:hover:text-white transition-all"
        >
          <RotateCcw size={24} />
        </button>
      </div>
    </div>
  );
};

export default Timer;
