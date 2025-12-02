import React from 'react';
import { Sparkles, Save, Trash2 } from 'lucide-react';

const PresetSelector = ({ presets, customPresets, onSelect, onSave, onDelete }) => {
  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2 text-gray-600 dark:text-gray-300">
          <Sparkles size={18} className="text-amber-500 dark:text-amber-400" />
          <h2 className="font-medium">Quick Presets</h2>
        </div>
        <button
          onClick={onSave}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium bg-primary-100 text-primary-700 dark:bg-primary-500/20 dark:text-primary-300 rounded-full hover:bg-primary-200 dark:hover:bg-primary-500/30 transition-colors"
        >
          <Save size={14} />
          Save Mix
        </button>
      </div>
      
      <div className="flex flex-wrap gap-3">
        {presets.map((preset) => (
          <button
            key={preset.name}
            onClick={() => onSelect(preset)}
            className="px-4 py-2 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white rounded-full transition-all border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 shadow-sm dark:shadow-none"
          >
            {preset.name}
          </button>
        ))}
        
        {customPresets && customPresets.map((preset) => (
          <div key={preset.name} className="group relative">
            <button
              onClick={() => onSelect(preset)}
              className="px-4 py-2 bg-white dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-sm text-primary-600 dark:text-primary-400 hover:text-primary-800 dark:hover:text-primary-200 rounded-full transition-all border border-primary-100 dark:border-primary-900/50 hover:border-primary-200 dark:hover:border-primary-800 shadow-sm dark:shadow-none pr-8"
            >
              {preset.name}
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); onDelete(preset.name); }}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity"
              title="Delete Preset"
            >
              <Trash2 size={12} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default PresetSelector;
