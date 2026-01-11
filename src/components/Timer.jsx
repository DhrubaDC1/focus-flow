
import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw } from 'lucide-react';
import { soundEngine } from '../utils/SoundEngine';

const Timer = () => {
    const [timeLeft, setTimeLeft] = useState(25 * 60);
    const [isActive, setIsActive] = useState(false);
    const [mode, setMode] = useState('focus'); // focus, shortBreak, longBreak

    useEffect(() => {
        let interval = null;
        if (isActive && timeLeft > 0) {
            interval = setInterval(() => {
                setTimeLeft(timeLeft - 1);
            }, 1000);
        } else if (timeLeft === 0) {
            setIsActive(false);
            soundEngine.playTone(440, 'sine', 1); // Simple beep
        }
        return () => clearInterval(interval);
    }, [isActive, timeLeft]);

    const toggleTimer = () => setIsActive(!isActive);

    const resetTimer = () => {
        setIsActive(false);
        if (mode === 'focus') setTimeLeft(25 * 60);
        else if (mode === 'shortBreak') setTimeLeft(5 * 60);
        else setTimeLeft(15 * 60);
    };

    const changeMode = (newMode) => {
        setMode(newMode);
        setIsActive(false);
        if (newMode === 'focus') setTimeLeft(25 * 60);
        else if (newMode === 'shortBreak') setTimeLeft(5 * 60);
        else setTimeLeft(15 * 60);
    };

    const formatTime = (seconds) => {
        const mins = Math.floor(seconds / 60);
        const secs = seconds % 60;
        return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    };

    return (
        <div className="flex flex-col items-center w-full">
            {/* Mode Selectors - Tabs */}
            <div className="flex w-full mb-4 border-b border-gray-800">
                {[
                    { id: 'focus', label: 'FOCUS' },
                    { id: 'shortBreak', label: 'SHORT FLUSH' },
                    { id: 'longBreak', label: 'REBOOT' }
                ].map((m) => (
                    <button
                        key={m.id}
                        onClick={() => changeMode(m.id)}
                        className={`flex-1 py-2 text-[10px] font-mono uppercase tracking-widest transition-all
                            ${mode === m.id 
                                ? 'bg-green-500/10 text-green-500 border-b-2 border-green-500' 
                                : 'text-gray-600 hover:text-green-400 hover:bg-green-900/10'
                            }`}
                    >
                        {m.label}
                    </button>
                ))}
            </div>

            {/* Digital Display */}
            <div className="relative mb-6">
                <div className="text-7xl md:text-8xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-b from-green-400 to-green-600 tracking-tighter" style={{ textShadow: '0 0 20px rgba(57,255,20,0.5)' }}>
                    {formatTime(timeLeft)}
                </div>
                {/* Milliseconds decorative (static for now) */}
                <div className="absolute -bottom-4 right-0 text-xl font-mono text-green-800">
                    :00
                </div>
            </div>

            {/* Controls */}
            <div className="flex gap-4 w-full">
                <button
                    onClick={toggleTimer}
                    className={`flex-1 py-3 font-bold uppercase tracking-widest text-sm flex items-center justify-center gap-2 border transition-all
                        ${isActive 
                            ? 'bg-transparent border-green-500 text-green-500 hover:bg-green-500/10' 
                            : 'bg-green-600 border-green-600 text-black hover:bg-green-500 hover:shadow-[0_0_20px_rgba(57,255,20,0.5)]'
                        }
                    `}
                    style={{ clipPath: 'polygon(10px 0, 100% 0, 100% 100%, 0 100%, 0 10px)' }}
                >
                    {isActive ? <><Pause size={16} /> HALT</> : <><Play size={16} /> EXECUTE</>}
                </button>
                
                <button
                    onClick={resetTimer}
                    className="px-4 border border-gray-700 text-gray-500 hover:text-white hover:border-white transition-colors"
                >
                    <RotateCcw size={18} />
                </button>
            </div>
            
            {/* Decorative progress bas */}
            <div className="w-full h-1 bg-gray-900 mt-6 relative overflow-hidden">
                <div 
                    className="absolute top-0 left-0 h-full bg-green-500 shadow-[0_0_10px_rgba(57,255,20,0.8)]"
                    style={{ width: `${(1 - timeLeft / (mode === 'focus' ? 1500 : mode === 'shortBreak' ? 300 : 900)) * 100}%` }}
                ></div>
            </div>
        </div>
    );
};

export default Timer;
