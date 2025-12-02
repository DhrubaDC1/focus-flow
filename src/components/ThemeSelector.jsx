import React from 'react';
import { Palette } from 'lucide-react';

const THEMES = [
  { id: 'default', name: 'Indigo', color: 'bg-indigo-500' },
  { id: 'forest', name: 'Forest', color: 'bg-emerald-500' },
  { id: 'ocean', name: 'Ocean', color: 'bg-cyan-500' },
  { id: 'sunset', name: 'Sunset', color: 'bg-rose-500' },
  { id: 'lavender', name: 'Lavender', color: 'bg-purple-500' },
];

const ThemeSelector = ({ currentTheme, onThemeChange }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="p-2 rounded-full bg-gray-200 dark:bg-gray-800 text-gray-600 dark:text-gray-400 hover:bg-gray-300 dark:hover:bg-gray-700 transition-colors"
        title="Change Theme"
      >
        <Palette size={20} />
      </button>

      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-200 dark:border-gray-700 p-3 z-50 animate-in fade-in zoom-in-95 duration-200">
          <div className="text-xs font-medium text-gray-500 dark:text-gray-400 px-2 py-1 mb-2 uppercase tracking-wider">
            Select Theme
          </div>
          <div className="grid grid-cols-5 gap-2">
            {THEMES.map((theme) => (
              <button
                key={theme.id}
                onClick={() => {
                  onThemeChange(theme.id);
                  setIsOpen(false);
                }}
                className={`w-8 h-8 rounded-full ${theme.color} border-2 transition-transform hover:scale-110 ${currentTheme === theme.id ? 'border-white dark:border-gray-300 ring-2 ring-offset-2 ring-gray-400 dark:ring-gray-600' : 'border-transparent'}`}
                title={theme.name}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ThemeSelector;
