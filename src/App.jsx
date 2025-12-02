
import React, { useState, useEffect } from 'react';
import { CloudRain, Wind, Waves, Zap, Sun, Moon, Volume2, VolumeX, Maximize, Minimize, Share2, HelpCircle, X, Keyboard, Eye, EyeOff } from 'lucide-react';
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
  const [isDark, setIsDark] = useState(() => {
    const saved = localStorage.getItem('focusFlowDarkMode');
    return saved !== null ? JSON.parse(saved) : true;
  });
  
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
    localStorage.setItem('focusFlowDarkMode', JSON.stringify(isDark));
    if (isDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDark]);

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
    { id: 'rain', name: 'Soft Rain', type: 'rain', icon: CloudRain },
    { id: 'heavy_rain', name: 'Heavy Rain', type: 'heavy_rain', icon: CloudRain },
    { id: 'river', name: 'Deep River', type: 'river', icon: Waves },
    { id: 'white', name: 'White Noise', type: 'white_noise', icon: Zap },
    { id: 'wind', name: 'Windy', type: 'rain', icon: Wind },
    { id: 'binaural_focus', name: 'Focus (Beta)', type: 'binaural_focus', icon: Zap },
    { id: 'binaural_relax', name: 'Relax (Alpha)', type: 'binaural_relax', icon: Waves },
    { id: 'binaural_sleep', name: 'Sleep (Theta)', type: 'binaural_sleep', icon: Moon },
  ];

  const PRESETS = [
    { name: 'Deep Focus', sounds: { rain: 0.6, white: 0.2 } },
    { name: 'Nature Walk', sounds: { wind: 0.5, river: 0.7 } },
    { name: 'Stormy Night', sounds: { rain: 0.8, wind: 0.4 } },
    { name: 'Silence', sounds: {} }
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
    <div className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-900 dark:text-white font-sans selection:bg-indigo-500 selection:text-white transition-colors duration-300">
      <div className="container mx-auto px-4 py-12 max-w-6xl">
        <header className="mb-12 text-center relative">
          <div className="absolute right-0 top-0 flex gap-2">
            {deferredPrompt && (
              <button 
                onClick={handleInstallClick}
                className="px-3 py-2 rounded-full bg-primary-500 text-white hover:bg-primary-600 transition-colors text-sm font-medium animate-pulse"
              >
                Install App
              </button>
            )}
            <button 
              onClick={() => setIsHelpOpen(true)}
              className="p-2 rounded-full bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
              title="Keyboard Shortcuts (?)"
            >
              <HelpCircle size={20} />
            </button>
            <button 
              onClick={handleShare}
              className="p-2 rounded-full bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
              title="Share Mix"
            >
              <Share2 size={20} />
            </button>
            <button 
              onClick={toggleFullscreen}
              className="p-2 rounded-full bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
              title="Toggle Fullscreen (f)"
            >
              {isFullscreen ? <Minimize size={20} /> : <Maximize size={20} />}
            </button>
            <button 
              onClick={() => setIsZenMode(!isZenMode)}
              className={`p-2 rounded-full transition-colors ${isZenMode ? 'bg-primary-500 text-white' : 'bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-700'}`}
              title="Toggle Zen Mode"
            >
              {isZenMode ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
            <div className="flex items-center gap-2 bg-gray-200 dark:bg-gray-800 rounded-full px-3 py-1.5 group transition-all hover:pr-4">
              <button 
                onClick={toggleMute}
                className={`p-1 rounded-full transition-colors ${isGlobalMuted ? 'text-red-500' : 'text-gray-600 dark:text-gray-400'}`}
                title="Toggle Mute (Space)"
              >
                {isGlobalMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              <input
                type="range"
                min="0"
                max="1"
                step="0.01"
                value={masterVolume}
                onChange={handleMasterVolumeChange}
                className="w-0 group-hover:w-24 transition-all duration-300 h-1.5 bg-gray-300 dark:bg-gray-600 rounded-lg appearance-none cursor-pointer accent-primary-500"
                title="Master Volume"
              />
            </div>
            <button 
              onClick={() => setIsDark(!isDark)}
              className="p-2 rounded-full bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
              title="Toggle Dark Mode"
            >
              {isDark ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <ThemeSelector currentTheme={theme} onThemeChange={setTheme} />
            <SleepTimer onTimerEnd={handleStopAll} />
          </div>

          <h1 className="text-4xl md:text-6xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-primary-500 to-cyan-500 dark:from-primary-400 dark:to-cyan-400 mb-4 transition-all duration-300">
            Focus Flow
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg mb-6">
            Mix your perfect soundscape for deep work and relaxation.
          </p>
          
          <div className="max-w-md mx-auto">
            <Visualizer />
          </div>
        </header>

        {isZenMode ? (
          <div className="flex flex-col items-center justify-center min-h-[60vh] animate-in fade-in duration-700">
            <div className="scale-125 transform transition-transform duration-500">
              <Timer />
            </div>
            <p className="mt-12 text-gray-400 dark:text-gray-500 text-sm italic animate-pulse">
              Zen Mode Active
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="lg:col-span-2 space-y-8 order-last lg:order-first">
              <div className="flex justify-between items-start">
                <PresetSelector 
                  presets={PRESETS} 
                  customPresets={customPresets}
                  onSelect={loadPreset} 
                  onSave={handleSavePreset}
                  onDelete={handleDeletePreset}
                />
                <button
                  onClick={handleStopAll}
                  className="px-4 py-2 text-sm font-medium text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 transition-colors"
                >
                  Stop All
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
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



            <div className="lg:col-span-1 space-y-6 order-first lg:order-last">
              <div className="lg:sticky lg:top-8 space-y-6">
                <Timer />
                <StatsWidget />
                <SessionTasks />
                <DistractionLog />
                <BreathingCircle />
                <QuoteWidget />
              </div>
            </div>
          </div>
        )}

        <footer className="mt-16 text-center text-gray-500 dark:text-gray-600 text-sm">
          <p>© 2024 Focus Flow. Built with React & Web Audio API.</p>
          <DataManagement />
        </footer>
      </div>

      {/* Help Modal */}
      {isHelpOpen && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 max-w-md w-full shadow-2xl border border-gray-200 dark:border-gray-700">
            <div className="flex justify-between items-center mb-6">
              <div className="flex items-center gap-2 text-indigo-500 dark:text-indigo-400">
                <Keyboard size={24} />
                <h2 className="text-xl font-bold">Keyboard Shortcuts</h2>
              </div>
              <button 
                onClick={() => setIsHelpOpen(false)}
                className="text-gray-400 hover:text-gray-600 dark:hover:text-white"
              >
                <X size={24} />
              </button>
            </div>
            
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-gray-700 dark:text-gray-300">Toggle Mute</span>
                <kbd className="px-2 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded text-xs font-mono text-gray-500 dark:text-gray-400">Space</kbd>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-gray-700 dark:text-gray-300">Toggle Fullscreen</span>
                <kbd className="px-2 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded text-xs font-mono text-gray-500 dark:text-gray-400">f</kbd>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-gray-700 dark:text-gray-300">Show/Hide Help</span>
                <kbd className="px-2 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded text-xs font-mono text-gray-500 dark:text-gray-400">?</kbd>
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <span className="text-gray-700 dark:text-gray-300">Close Help</span>
                <kbd className="px-2 py-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded text-xs font-mono text-gray-500 dark:text-gray-400">Esc</kbd>
              </div>
            </div>
            
            <p className="mt-6 text-center text-xs text-gray-400">
              Note: Shortcuts are disabled when typing in input fields.
            </p>
          </div>
        </div>
      )}

      <WelcomeModal />
    </div>
  );
}

export default App;
