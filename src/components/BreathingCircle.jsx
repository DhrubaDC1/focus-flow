import React, { useState, useEffect } from 'react';
import { Wind, ChevronDown } from 'lucide-react';

const PATTERNS = {
  box: { 
    name: 'Box (4-4-4-4)', 
    phases: [4000, 4000, 4000, 4000], 
    texts: ['INHALE', 'HOLD', 'EXHALE', 'HOLD'] 
  },
  relax: { 
    name: 'Relax (4-7-8)', 
    phases: [4000, 7000, 8000, 0], 
    texts: ['INHALE', 'HOLD', 'EXHALE', ''] 
  },
  balance: { 
    name: 'Balance (4-4)', 
    phases: [4000, 0, 4000, 0], 
    texts: ['INHALE', '', 'EXHALE', ''] 
  }
};

const BreathingCircle = () => {
    const [isActive, setIsActive] = useState(false);
    const [patternKey, setPatternKey] = useState(() => localStorage.getItem('focusFlowBreathingPattern') || 'box');
    const [text, setText] = useState('START');
    const [scale, setScale] = useState('scale-75');
    const [color, setColor] = useState('border-gray-200 dark:border-gray-600 bg-gray-100 dark:bg-gray-700/30');
    const [duration, setDuration] = useState(1000); // Dynamic duration
    const [showMenu, setShowMenu] = useState(false);

    useEffect(() => {
        localStorage.setItem('focusFlowBreathingPattern', patternKey);
    }, [patternKey]);

    useEffect(() => {
        if (!isActive) {
            setText('START');
            setScale('scale-75');
            setColor('border-gray-200 dark:border-gray-600 bg-gray-100 dark:bg-gray-700/30');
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

                    // Visual states based on phase index
                    // 0: Inhale (Expand)
                    // 1: Hold (Stay Expanded)
                    // 2: Exhale (Contract)
                    // 3: Hold (Stay Contracted)
                    
                    if (i === 0) {
                        setScale('scale-125');
                        setColor('border-cyan-400 bg-cyan-500/20 shadow-[0_0_30px_rgba(34,211,238,0.3)]');
                    } else if (i === 1) {
                        // Hold Full - keep scale/color
                    } else if (i === 2) {
                        setScale('scale-50');
                        setColor('border-primary-400 bg-primary-500/20 shadow-none');
                    } else if (i === 3) {
                        // Hold Empty - keep scale/color
                    }

                    await new Promise(r => setTimeout(r, phaseDuration));
                }
            }
        };

        runCycle();

        return () => { mounted = false; };
    }, [isActive, patternKey]);

    return (
        <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 backdrop-blur-sm shadow-sm dark:shadow-none transition-colors relative">
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2 text-cyan-500 dark:text-cyan-400">
                    <Wind size={20} />
                    <h2 className="font-medium uppercase tracking-wider text-sm">Breathing</h2>
                </div>
                
                <div className="relative">
                    <button 
                        onClick={() => !isActive && setShowMenu(!showMenu)}
                        disabled={isActive}
                        className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-lg transition-colors ${isActive ? 'opacity-50 cursor-not-allowed text-gray-400' : 'hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400'}`}
                    >
                        {PATTERNS[patternKey].name.split(' ')[0]} <ChevronDown size={12} />
                    </button>
                    
                    {showMenu && (
                        <div className="absolute right-0 top-full mt-1 w-32 bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 z-10 overflow-hidden">
                            {Object.entries(PATTERNS).map(([key, p]) => (
                                <button
                                    key={key}
                                    onClick={() => { setPatternKey(key); setShowMenu(false); }}
                                    className={`w-full text-left px-3 py-2 text-xs hover:bg-gray-100 dark:hover:bg-gray-700 ${patternKey === key ? 'text-cyan-500 font-medium' : 'text-gray-600 dark:text-gray-300'}`}
                                >
                                    {p.name}
                                </button>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <div className="flex flex-col items-center justify-center py-4">
                <button 
                    onClick={() => setIsActive(!isActive)}
                    className={`
                        w-32 h-32 rounded-full border-4 flex items-center justify-center transition-all ease-in-out
                        ${scale} ${color}
                    `}
                    style={{ transitionDuration: `${duration}ms` }}
                >
                    <span className="text-gray-900 dark:text-white font-medium text-sm tracking-widest">{text}</span>
                </button>
                
                <p className="mt-6 text-gray-500 dark:text-gray-400 text-sm h-5 text-center">
                    {isActive ? PATTERNS[patternKey].name : 'Tap circle to start'}
                </p>
            </div>
        </div>
    );
};

export default BreathingCircle;
