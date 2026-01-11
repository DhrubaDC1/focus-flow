
import React, { useState, useEffect } from 'react';
import { Wind, ChevronDown, Activity, Cpu } from 'lucide-react';

const PATTERNS = {
  box: { 
    name: 'SYS.BOX', 
    desc: '4-4-4-4',
    phases: [4000, 4000, 4000, 4000], 
    texts: ['INPUT', 'PROC', 'OUTPUT', 'WAIT'] 
  },
  relax: { 
    name: 'DEEP_SLEEP', 
    desc: '4-7-8',
    phases: [4000, 7000, 8000, 0], 
    texts: ['CHARGE', 'HOLD', 'DISCHARGE', ''] 
  },
  balance: { 
    name: 'CORE_SYNC', 
    desc: '4-4', 
    phases: [4000, 0, 4000, 0], 
    texts: ['SYNC_IN', '', 'SYNC_OUT', ''] 
  }
};

const BreathingCircle = () => {
    const [isActive, setIsActive] = useState(false);
    const [patternKey, setPatternKey] = useState(() => localStorage.getItem('focusFlowBreathingPattern') || 'box');
    const [text, setText] = useState('INIT');
    const [scale, setScale] = useState('scale-100');
    const [visualState, setVisualState] = useState('idle'); 
    const [duration, setDuration] = useState(1000); 
    const [showMenu, setShowMenu] = useState(false);

    useEffect(() => {
        localStorage.setItem('focusFlowBreathingPattern', patternKey);
    }, [patternKey]);

    useEffect(() => {
        if (!isActive) {
            setText('INIT');
            setScale('scale-100');
            setVisualState('idle');
            setDuration(1000);
            return;
        }

        let mounted = true;
        const pattern = PATTERNS[patternKey];

        const runCycle = async () => {
            while (mounted && isActive) {
                for (let i = 0; i < 4; i++) {
                    if (!mounted || !isActive) break;
                    
                    const phaseDuration = pattern.phases[i];
                    if (phaseDuration === 0) continue;

                    setDuration(phaseDuration);
                    setText(pattern.texts[i]);

                    if (i === 0) {
                        setScale('scale-125');
                        setVisualState('inhale');
                    } else if (i === 1) {
                        setVisualState('hold-full');
                    } else if (i === 2) {
                        setScale('scale-75');
                        setVisualState('exhale');
                    } else if (i === 3) {
                        setVisualState('hold-empty');
                    }

                    await new Promise(r => setTimeout(r, phaseDuration));
                }
            }
        };

        runCycle();

        return () => { mounted = false; };
    }, [isActive, patternKey]);

    // Styles based on state
    const getCircleStyles = () => {
        if (!isActive) return 'border-gray-800 bg-gray-900/50 scale-100';
        
        switch (visualState) {
            case 'inhale':
                return 'border-cyan-500 bg-cyan-900/40 shadow-[0_0_30px_rgba(0,255,255,0.4)]';
            case 'hold-full':
                return 'border-cyan-400 bg-cyan-800/40 shadow-[0_0_40px_rgba(0,255,255,0.6)]';
            case 'exhale':
                return 'border-pink-500 bg-pink-900/40 shadow-[0_0_10px_rgba(255,0,255,0.2)]';
            case 'hold-empty':
                return 'border-pink-800 bg-pink-950/40 shadow-none';
            default:
                return 'border-gray-800';
        }
    };

    return (
        <div className="cyber-panel p-4 h-full relative overflow-visible flex flex-col items-center">
            {/* Header */}
            <div className="flex items-center justify-between w-full mb-6 border-b border-gray-800 pb-2">
                <div className="flex items-center gap-2 text-cyan-500">
                    <Cpu size={14} />
                    <h2 className="font-mono text-[10px] font-bold uppercase tracking-widest">Bio-Sync</h2>
                </div>
                
                <div className="relative">
                    <button 
                        onClick={() => !isActive && setShowMenu(!showMenu)}
                        disabled={isActive}
                        className={`text-[10px] font-mono px-2 py-1 border border-cyan-900 text-cyan-500 hover:bg-cyan-900/30 flex items-center gap-1 transition-colors ${isActive ? 'opacity-50 cursor-not-allowed' : ''}`}
                    >
                        {PATTERNS[patternKey].name} <ChevronDown size={10} />
                    </button>
                    
                    {showMenu && (
                        <div className="absolute right-0 top-full mt-1 w-32 bg-black border border-cyan-500 z-50">
                            {Object.entries(PATTERNS).map(([key, p]) => (
                                <button
                                    key={key}
                                    onClick={() => { setPatternKey(key); setShowMenu(false); }}
                                    className="w-full text-left px-2 py-2 text-[10px] font-mono hover:bg-cyan-900/30 text-cyan-400"
                                >
                                    {p.name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Breathing Core */}
            <div className="relative flex items-center justify-center flex-grow py-4">
                {/* Decoration Rings */}
                <div className="absolute w-40 h-40 border border-dashed border-gray-800 rounded-full animate-[spin_10s_linear_infinite] opacity-30"></div>
                <div className="absolute w-32 h-32 border border-gray-800 rounded-full opacity-50"></div>

                <div 
                    onClick={() => setIsActive(!isActive)}
                    className={`
                        w-24 h-24 rounded-full border-2 flex items-center justify-center cursor-pointer
                        transition-all ease-in-out relative z-10
                        ${getCircleStyles()}
                        ${scale}
                    `}
                    style={{ transitionDuration: `${duration}ms` }}
                >
                    <div className="text-center">
                        <span className={`block text-xs font-mono font-bold tracking-widest ${isActive ? 'text-white glitch-text' : 'text-gray-600'}`}>
                            {text}
                        </span>
                    </div>
                </div>
            </div>
            
            <div className="w-full mt-2 h-1 bg-gray-900 overflow-hidden">
                <div className={`h-full bg-cyan-500 transition-all duration-300 ${isActive ? 'w-full animate-pulse' : 'w-0'}`}></div>
            </div>
        </div>
    );
};

export default BreathingCircle;
