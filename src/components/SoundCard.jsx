import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Play, Pause } from 'lucide-react';
import { soundEngine } from '../utils/SoundEngine';

const SoundCard = ({ id, name, type, icon: Icon, isPlaying, volume, onToggle, onVolumeChange }) => {
  return (
    <div className={`p-6 rounded-2xl transition-all duration-300 ${
      isPlaying 
        ? 'bg-white shadow-lg border-primary-200 dark:bg-white/10 dark:border-white/20 border' 
        : 'bg-white/50 border-gray-200 dark:bg-white/5 dark:border-transparent hover:bg-white/80 dark:hover:bg-white/10 border'
    }`}>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-3">
          <div className={`p-3 rounded-full ${
            isPlaying 
              ? 'bg-primary-500 text-white' 
              : 'bg-gray-200 text-gray-500 dark:bg-gray-700 dark:text-gray-400'
          }`}>
            <Icon size={24} />
          </div>
          <h3 className="font-medium text-lg text-gray-900 dark:text-white">{name}</h3>
        </div>
        <button 
          onClick={() => onToggle(id, type)}
          className={`p-2 rounded-full transition-colors ${
            isPlaying 
              ? 'text-primary-500 dark:text-primary-400 hover:text-primary-600 dark:hover:text-primary-300' 
              : 'text-gray-400 hover:text-gray-600 dark:hover:text-white'
          }`}
        >
          {isPlaying ? <Pause size={24} /> : <Play size={24} />}
        </button>
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-gray-400">
          <VolumeX size={14} />
          <Volume2 size={14} />
        </div>
        <input
          type="range"
          min="0"
          max="1"
          step="0.01"
          value={volume}
          onChange={(e) => onVolumeChange(id, parseFloat(e.target.value))}
          className="w-full h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer accent-primary-500 hover:accent-primary-400"
        />
      </div>
    </div>
  );
};

export default SoundCard;
