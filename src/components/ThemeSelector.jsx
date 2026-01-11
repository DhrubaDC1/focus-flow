
import React from 'react';
import { Palette, X } from 'lucide-react';

const THEMES = [
  { id: 'default', name: 'Indigo', color: 'bg-indigo-500', from: 'from-indigo-400', to: 'to-indigo-600' },
  { id: 'forest', name: 'Forest', color: 'bg-emerald-500', from: 'from-emerald-400', to: 'to-emerald-600' },
  { id: 'ocean', name: 'Ocean', color: 'bg-cyan-500', from: 'from-cyan-400', to: 'to-cyan-600' },
  { id: 'sunset', name: 'Sunset', color: 'bg-rose-500', from: 'from-rose-400', to: 'to-rose-600' },
  { id: 'lavender', name: 'Lavender', color: 'bg-purple-500', from: 'from-purple-400', to: 'to-purple-600' },
];

const ThemeSelector = ({ currentTheme, onThemeChange }) => {
  const [isOpen, setIsOpen] = React.useState(false);

  return (
    <div className="relative">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`glass-button p-2.5 rounded-full transition-all ${isOpen ? 'bg-primary-500/20 text-white' : 'text-gray-300'}`}
        title="Change Theme"
      >
        <Palette size={18} />
      </button>

      {isOpen && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
          <div className="absolute top-full right-0 mt-3 w-56 glass-panel bg-slate-900/95 rounded-2xl p-4 z-50 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-3">
               <span className="text-xs font-bold uppercase tracking-wider text-gray-500">Color Theme</span>
               <button onClick={() => setIsOpen(false)} className="text-gray-500 hover:text-white"><X size={14}/></button>
            </div>
            
            <div className="space-y-2">
              {THEMES.map((theme) => (
                <button
                  key={theme.id}
                  onClick={() => {
                    onThemeChange(theme.id);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between p-2 rounded-lg transition-all group hover:bg-white/5 ${currentTheme === theme.id ? 'bg-white/5' : ''}`}
                >
                  <span className={`text-sm font-medium transition-colors ${currentTheme === theme.id ? 'text-white' : 'text-gray-400 group-hover:text-gray-200'}`}>
                    {theme.name}
                  </span>
                  <div className={`w-4 h-4 rounded-full bg-gradient-to-br ${theme.from} ${theme.to} ${currentTheme === theme.id ? 'ring-2 ring-white ring-offset-2 ring-offset-slate-900 shadow-[0_0_10px_rgba(255,255,255,0.3)]' : 'opacity-70 group-hover:opacity-100'}`} />
                </button>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default ThemeSelector;
