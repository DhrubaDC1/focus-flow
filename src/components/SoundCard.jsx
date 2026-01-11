
import React from 'react';
import { Volume2, Power } from 'lucide-react';

const SoundCard = ({ id, name, type, icon: Icon, isPlaying, volume, onToggle, onVolumeChange }) => {
  return (
    <div 
      className={`
        relative p-1 transition-all duration-300 group
        ${isPlaying 
          ? 'border-2 border-green-500 bg-green-900/10' 
          : 'border border-gray-800 bg-black hover:border-green-500/50'
        }
      `}
      style={{ clipPath: 'polygon(0 0, 100% 0, 100% calc(100% - 10px), calc(100% - 10px) 100%, 0 100%)' }}
    >
      {/* Corner Accents */}
      <div className={`absolute top-0 left-0 w-2 h-2 ${isPlaying ? 'bg-green-500' : 'bg-gray-800 group-hover:bg-green-500/50'}`}></div>
      <div className={`absolute bottom-0 right-0 w-2 h-2 ${isPlaying ? 'bg-green-500' : 'bg-gray-800'}`}></div>

      <div className="flex flex-col h-full bg-black/40 p-3 relative">
        <div className="flex items-center justify-between mb-3">
            <h3 className={`font-mono text-xs font-bold uppercase tracking-wider truncate max-w-[70%] ${isPlaying ? 'text-green-500 glitch-text' : 'text-gray-500 group-hover:text-green-400'}`}>
              {name}
            </h3>
            <div className={`w-2 h-2 rounded-full ${isPlaying ? 'bg-green-500 animate-ping' : 'bg-red-900'}`}></div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => onToggle(id, type)}
            className={`
              p-3 transition-all duration-100 flex-shrink-0 border
              ${isPlaying 
                ? 'bg-green-500 text-black border-green-500 shadow-[0_0_10px_rgba(57,255,20,0.6)]' 
                : 'bg-black text-gray-600 border-gray-800 group-hover:border-green-500 group-hover:text-green-500'
              }
            `}
            aria-label={isPlaying ? `Deactivate ${name}` : `Activate ${name}`}
          >
            <Icon size={20} strokeWidth={1.5} />
          </button>
          
          <div className="flex-grow flex flex-col justify-end h-full gap-1">
             <div className="flex justify-between items-end text-[10px] uppercase font-mono text-gray-600">
               <span>Pwr.Lvl</span>
               <span className={isPlaying ? 'text-green-500' : ''}>{isPlaying ? Math.round(volume * 100) + '%' : 'OFFLINE'}</span>
             </div>
             
             {/* Custom Segmented Power Bar */}
             <div className="relative h-2 bg-gray-900 w-full flex gap-0.5">
               {[...Array(10)].map((_, i) => (
                 <div 
                    key={i} 
                    className={`flex-1 transition-all duration-300 ${
                        isPlaying && i < volume * 10 
                        ? 'bg-green-500 shadow-[0_0_5px_rgba(57,255,20,0.8)]' 
                        : 'bg-gray-800'
                    }`}
                 ></div>
               ))}
               
               {/* Invisible range input overlaid for interaction */}
               <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.1"
                  value={volume}
                  onChange={(e) => onVolumeChange(id, parseFloat(e.target.value))}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize"
                  disabled={!isPlaying}
               />
             </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SoundCard;
