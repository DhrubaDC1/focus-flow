
import React from 'react';
import { Sparkles, Save, Trash2, Plus, Hexagon } from 'lucide-react';

const PresetSelector = ({ presets, customPresets, onSelect, onSave, onDelete }) => {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      <div className="flex items-center gap-2 mr-4 text-green-600">
        <Hexagon size={16} />
        <span className="text-[10px] font-bold uppercase tracking-widest">Loadout</span>
      </div>

      {presets.map((preset) => (
        <button
          key={preset.name}
          onClick={() => onSelect(preset)}
          className="relative px-4 py-1.5 text-[10px] uppercase font-bold text-gray-400 bg-gray-900/50 border border-gray-700 hover:text-cyan-400 hover:border-cyan-400 transition-all skew-x-[-15deg] group"
        >
          <span className="inline-block skew-x-[15deg]">{preset.name}</span>
          {/* Decorative Corner */}
          <span className="absolute top-0 right-0 w-1 h-1 bg-gray-600 group-hover:bg-cyan-400"></span>
        </button>
      ))}
      
      {customPresets && customPresets.map((preset) => (
        <div key={preset.name} className="group relative">
          <button
            onClick={() => onSelect(preset)}
            className="px-4 py-1.5 text-[10px] uppercase font-bold text-pink-500 bg-pink-900/10 border border-pink-500/50 hover:bg-pink-500 hover:text-black transition-all skew-x-[-15deg] pr-8"
          >
            <span className="inline-block skew-x-[15deg]">{preset.name}</span>
          </button>
          <button
            onClick={(e) => { e.stopPropagation(); onDelete(preset.name); }}
            className="absolute right-0 top-1/2 -translate-y-1/2 p-1 text-pink-500 hover:text-white transition-colors z-10"
            title="Delete Preset"
          >
            <Trash2 size={12} />
          </button>
        </div>
      ))}

      <button
        onClick={onSave}
        className="ml-auto flex items-center gap-1 px-3 py-1.5 text-[10px] font-bold uppercase text-green-500 border border-green-500 border-dashed hover:bg-green-500 hover:text-black transition-colors"
        title="Save Current Mix"
      >
        <span className="inline-block"><Plus size={10} /></span>
        SAVE_STATE
      </button>
    </div>
  );
};

export default PresetSelector;
