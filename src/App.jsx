
import React, { useState, useEffect } from 'react';
import { CloudRain, Wind, Waves, Zap, Sun, Moon, Volume2, VolumeX, Maximize, Minimize, Share2, HelpCircle, X, Keyboard, Eye, EyeOff, Radio, Cpu, Terminal, LayoutGrid } from 'lucide-react';
import SoundCard from './components/SoundCard';
import Timer from './components/Timer';
import BreathingCircle from './components/BreathingCircle';
import QuoteWidget from './components/QuoteWidget';
import PresetSelector from './components/PresetSelector';
import Visualizer from './components/Visualizer';
import WelcomeModal from './components/WelcomeModal';
import StatsWidget from './components/StatsWidget';
import DistractionLog from './components/DistractionLog';
import SleepTimer from './components/SleepTimer';
import ThemeSelector from './components/ThemeSelector';
import SessionTasks from './components/SessionTasks';
import DataManagement from './components/DataManagement';
import { soundEngine } from './utils/SoundEngine';

function App() {
  const [isDark, setIsDark] = useState(true); // Always dark for Cyberpunk
  
  const [theme, setTheme] = useState(() => {
    return localStorage.getItem('focusFlowTheme') || 'default';
  });

  const [isGlobalMuted, setIsGlobalMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isHelpOpen, setIsHelpOpen] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);

  useEffect(() => {
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setDeferredPrompt(null);
    }
  };

  useEffect(() => {
    // Force Dark Mode
    document.documentElement.classList.add('dark');
  }, []);

  useEffect(() => {
    localStorage.setItem('focusFlowTheme', theme);
    // Remove all theme classes first
    document.body.classList.remove('theme-forest', 'theme-ocean', 'theme-sunset', 'theme-lavender');
    if (theme !== 'default') {
      document.body.classList.add(`theme-${theme}`);
    }
  }, [theme]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      // Toggle Mute (Space)
      if (e.code === 'Space' && e.target.tagName !== 'INPUT') {
        e.preventDefault();
        const muted = soundEngine.toggleMute();
        setIsGlobalMuted(muted);
      }
      // Toggle Fullscreen (f)
      if (e.key === 'f' && e.target.tagName !== 'INPUT') {
        toggleFullscreen();
      }
      // Toggle Help (?)
      if (e.key === '?' && e.target.tagName !== 'INPUT') {
        setIsHelpOpen(prev => !prev);
      }
      // Close Help (Esc)
      if (e.key === 'Escape' && isHelpOpen) {
        setIsHelpOpen(false);
      }
    };

    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, [isHelpOpen]);

  const [masterVolume, setMasterVolume] = useState(1.0);

  const toggleMute = () => {
    const muted = soundEngine.toggleMute();
    setIsGlobalMuted(muted);
  };

  const handleMasterVolumeChange = (e) => {
    const vol = parseFloat(e.target.value);
    setMasterVolume(vol);
    soundEngine.setMasterVolume(vol);
  };

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.error(`Error attempting to enable fullscreen: ${err.message}`);
      });
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      }
    }
  };

  const SOUND_DEFINITIONS = [
    { id: 'rain', name: 'Acid Rain', type: 'rain', icon: CloudRain },
    { id: 'heavy_rain', name: 'Heavy Downpour', type: 'heavy_rain', icon: CloudRain },
    { id: 'river', name: 'Cooling Stream', type: 'river', icon: Waves },
    { id: 'white', name: 'Static Noise', type: 'white_noise', icon: Radio },
    { id: 'wind', name: 'Cyber Wind', type: 'rain', icon: Wind },
    { id: 'binaural_focus', name: 'Neural Focus', type: 'binaural_focus', icon: Zap },
    { id: 'binaural_relax', name: 'Synapse Relax', type: 'binaural_relax', icon: Cpu },
    { id: 'binaural_sleep', name: 'System Sleep', type: 'binaural_sleep', icon: Moon },
  ];

  const PRESETS = [
    { name: 'Deep Dive', sounds: { rain: 0.6, white: 0.2 } },
    { name: 'Neon City', sounds: { wind: 0.5, river: 0.7 } },
    { name: 'Server Room', sounds: { rain: 0.8, wind: 0.4 } },
    { name: 'Void', sounds: {} }
  ];

  // Initialize state for all sounds
  const [soundState, setSoundState] = useState(
    SOUND_DEFINITIONS.reduce((acc, sound) => ({
      ...acc,
      [sound.id]: { isPlaying: false, volume: 0.5 }
    }), {})
  );

  // Load from URL on mount
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const newSoundState = { ...soundState };
    let hasParams = false;

    SOUND_DEFINITIONS.forEach(sound => {
      const vol = params.get(sound.id);
      if (vol !== null) {
        hasParams = true;
        const volume = parseFloat(vol);
        if (!isNaN(volume) && volume > 0) {
          newSoundState[sound.id] = { isPlaying: true, volume };
        }
      }
    });

    if (hasParams) {
      setSoundState(newSoundState);
    }
  }, []);

  const [customPresets, setCustomPresets] = useState(() => {
    const saved = localStorage.getItem('focusFlowPresets');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('focusFlowPresets', JSON.stringify(customPresets));
  }, [customPresets]);

  const handleSavePreset = () => {
    const name = window.prompt("Enter a name for your preset:");
    if (!name) return;

    // Capture current state
    const sounds = {};
    Object.entries(soundState).forEach(([id, state]) => {
      if (state.isPlaying) {
        sounds[id] = state.volume;
      }
    });

    if (Object.keys(sounds).length === 0) {
      alert("Please play some sounds first!");
      return;
    }

    setCustomPresets(prev => {
      const filtered = prev.filter(p => p.name !== name); // Overwrite if exists
      return [...filtered, { name, sounds }];
    });
  };

  const handleDeletePreset = (name) => {
    if (window.confirm(`Delete preset "${name}"?`)) {
      setCustomPresets(prev => prev.filter(p => p.name !== name));
    }
  };

  const handleShare = () => {
    const params = new URLSearchParams();
    let hasActive = false;
    
    Object.entries(soundState).forEach(([id, state]) => {
      if (state.isPlaying) {
        params.set(id, state.volume);
        hasActive = true;
      }
    });

    if (!hasActive) {
      alert("Play some sounds to share a mix!");
      return;
    }

    const url = `${window.location.origin}${window.location.pathname}?${params.toString()}`;
    navigator.clipboard.writeText(url).then(() => {
      alert("Mix link copied to clipboard!");
    });
  };

  const handleToggleSound = (id, type) => {
    setSoundState(prev => {
      const newState = { ...prev };
      const sound = newState[id];
      
      if (sound.isPlaying) {
        soundEngine.stopSound(id);
        newState[id] = { ...sound, isPlaying: false };
      } else {
        soundEngine.playSound(type, id);
        soundEngine.setVolume(id, sound.volume);
        newState[id] = { ...sound, isPlaying: true };
      }
      return newState;
    });
  };

  const handleVolumeChange = (id, volume) => {
    setSoundState(prev => {
      const newState = { ...prev };
      newState[id] = { ...newState[id], volume };
      return newState;
    });
    
    if (soundState[id].isPlaying) {
      soundEngine.setVolume(id, volume);
    }
  };

  const loadPreset = (preset) => {
    const newSoundState = { ...soundState };
    
    Object.keys(newSoundState).forEach(key => {
      newSoundState[key].isPlaying = false;
    });

    Object.entries(preset.sounds).forEach(([id, vol]) => {
      if (newSoundState[id]) {
        newSoundState[id].isPlaying = true;
        newSoundState[id].volume = vol;
      }
    });

    Object.keys(newSoundState).forEach(id => {
      const sound = newSoundState[id];
      const def = SOUND_DEFINITIONS.find(d => d.id === id);
      
      if (sound.isPlaying) {
        if (!soundEngine.isActive(id)) {
           soundEngine.playSound(def.type, id);
        }
        soundEngine.setVolume(id, sound.volume);
      } else {
        soundEngine.stopSound(id);
      }
    });

    setSoundState(newSoundState);
  };

  const handleStopAll = () => {
    const newSoundState = { ...soundState };
    Object.keys(newSoundState).forEach(id => {
      newSoundState[id].isPlaying = false;
      soundEngine.stopSound(id);
    });
    setSoundState(newSoundState);
  };

  return (
    <div className="min-h-screen bg-black text-green-500 font-mono selection:bg-green-500 selection:text-black overflow-hidden relative flex flex-col">
      <div className="scanlines"></div>
      
      {/* Background Grid */}
      <div className="fixed inset-0 z-0 bg-grid-pattern bg-[length:40px_40px] opacity-20 pointer-events-none"></div>

      {/* HUD Header */}
      <header className="border-b border-green-500/30 flex justify-between items-center bg-black/80 backdrop-blur-sm relative z-30 flex-shrink-0">
        <div className="flex items-center gap-4 px-6 py-4">
            <div className="p-2 border border-green-500">
              <Terminal size={24} />
            </div>
            <div>
              <h1 className="text-3xl font-display font-bold glitch-text tracking-widest text-white">
                FOCUS<span className="text-green-500">FLOW</span>
              </h1>
              <p className="text-xs text-green-500/70 tracking-[0.3em] uppercase">Neural Sync Interface v2.1</p>
            </div>
        </div>

        <div className="flex items-center gap-4 px-6">
            <div className="cyber-panel px-4 py-1 flex items-center gap-3 rounded-none skew-x-[-10deg]">
                <span className="text-xs font-bold uppercase text-green-500/80 skew-x-[10deg]">Sys.Vol</span>
                <div className="flex items-center gap-2 skew-x-[10deg]">
                  <button onClick={toggleMute} className="text-green-500 hover:text-white transition-colors">
                    {isGlobalMuted ? <VolumeX size={16} /> : <Volume2 size={16} />}
                  </button>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.01"
                    value={masterVolume}
                    onChange={handleMasterVolumeChange}
                    className="w-20 h-1 bg-green-900 rounded-none appearance-none cursor-pointer accent-green-500"
                  />
                </div>
            </div>

              <div className="flex gap-2">
              <button onClick={handleShare} className="cyber-button-secondary border-l-4" title="Share Data"><Share2 size={14}/></button>
              <button onClick={toggleFullscreen} className="cyber-button-secondary border-l-4" title="Maximize View"><Maximize size={14}/></button>
              <button onClick={() => setIsZenMode(!isZenMode)} className="cyber-button-secondary border-l-4" title="Focus Mode"><Eye size={14}/></button>
              <button onClick={() => setIsHelpOpen(true)} className="cyber-button-secondary border-l-4" title="Help Protocol"><HelpCircle size={14}/></button>
              </div>
        </div>
      </header>

      {/* Main Content Area */}
      <div className="flex-grow relative overflow-hidden flex flex-col z-20">
          {isZenMode ? (
          <div className="flex flex-col items-center justify-center h-full animate-pulse">
              <div className="border-2 border-green-500 p-12 relative">
                <div className="absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2 border-green-500 -mt-1 -ml-1"></div>
                <div className="absolute top-0 right-0 w-4 h-4 border-t-2 border-r-2 border-green-500 -mt-1 -mr-1"></div>
                <div className="absolute bottom-0 left-0 w-4 h-4 border-b-2 border-l-2 border-green-500 -mb-1 -ml-1"></div>
                <div className="absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2 border-green-500 -mb-1 -mr-1"></div>
                <Timer />
              </div>
              <p className="mt-8 text-green-500/50 text-sm tracking-[0.5em] uppercase blink">System Focus Locked</p>
          </div>
          ) : (
            <div className="h-full grid grid-cols-1 lg:grid-cols-12 gap-6 p-6 overflow-y-auto">
              
              {/* Left Column: Data Streams */}
              <div className="lg:col-span-3 flex flex-col gap-6">
                 <StatsWidget />
                 <SessionTasks />
                 <div className="cyber-panel p-4 flex-grow">
                    <h3 className="text-xs font-bold text-green-500/70 mb-2 uppercase tracking-widest border-b border-green-900/50 pb-1">System Logs</h3>
                    <DistractionLog />
                 </div>
              </div>

              {/* Center Column: Command Center */}
              <div className="lg:col-span-6 flex flex-col gap-6">
                 <div className="cyber-panel p-6">
                     <Timer />
                 </div>
                 
                 <div className="cyber-panel p-4 flex justify-between items-center bg-black/50">
                    <PresetSelector 
                      presets={PRESETS} 
                      customPresets={customPresets}
                      onSelect={loadPreset} 
                      onSave={handleSavePreset}
                      onDelete={handleDeletePreset}
                    />
                    <button onClick={handleStopAll} className="text-xs text-red-500 hover:text-red-400 font-bold uppercase tracking-wider border border-red-500/50 px-3 py-1 hover:bg-red-500/10 transition-all">
                      Terminate
                    </button>
                 </div>

                 <div className="grid grid-cols-2 gap-4 flex-grow">
                    {SOUND_DEFINITIONS.map((sound) => (
                      <SoundCard 
                        key={sound.id} 
                        {...sound} 
                        isPlaying={soundState[sound.id].isPlaying}
                        volume={soundState[sound.id].volume}
                        onToggle={handleToggleSound}
                        onVolumeChange={handleVolumeChange}
                      />
                    ))}
                 </div>
              </div>

              {/* Right Column: Bio-Sync & Misc */}
              <div className="lg:col-span-3 flex flex-col gap-6">
                 <BreathingCircle />
                 <QuoteWidget />
                 <div className="cyber-panel p-4 flex-grow flex flex-col justify-end">
                    <div className="border border-green-900 bg-black/50 h-32 relative overflow-hidden">
                       <Visualizer />
                       <p className="absolute bottom-1 right-2 text-[8px] text-green-500/50 uppercase tracking-widest">Audio_Spec_Analysis</p>
                    </div>
                 </div>
              </div>
            
            </div>
          )}
      </div>

       {/* Footer Status Bar */}
       <footer className="py-2 border-t border-green-500/20 flex justify-between px-6 items-center bg-black/90 backdrop-blur text-[10px] text-green-500/40 uppercase tracking-widest z-30 flex-shrink-0">
          <div className="flex gap-4">
             <span>CPU_LOAD: 12%</span>
             <span>MEM_USAGE: 342MB</span>
          </div>
          <p>System Online // Focus Flow v2.1 // Neural Link Established</p>
          <div className="flex gap-2 items-center">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
             <span>CONNECTED</span>
          </div>
      </footer>


       {/* Help Modal Overlay */}
       {isHelpOpen && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
          <div className="cyber-panel p-8 max-w-lg w-full bg-black border-2 border-green-500 relative">
             <button onClick={() => setIsHelpOpen(false)} className="absolute top-4 right-4 text-green-500 hover:text-white"><X /></button>
             <h2 className="text-2xl font-display font-bold text-white mb-6 glitch-text">COMMAND LIST</h2>
             <div className="space-y-4 font-mono text-green-400">
                <div className="flex justify-between border-b border-green-900 pb-2">
                  <span>MUTE_TOGGLE</span>
                  <span className="text-white">[SPACE]</span>
                </div>
                <div className="flex justify-between border-b border-green-900 pb-2">
                  <span>FULLSCREEN</span>
                  <span className="text-white">[F]</span>
                </div>
                <div className="flex justify-between border-b border-green-900 pb-2">
                  <span>HELP_MENU</span>
                  <span className="text-white">[?]</span>
                </div>
                <div className="flex justify-between border-b border-green-900 pb-2">
                  <span>EXIT_MENU</span>
                  <span className="text-white">[ESC]</span>
                </div>
             </div>
          </div>
        </div>
      )}

      <WelcomeModal />
    </div>
  );
}

export default App;
