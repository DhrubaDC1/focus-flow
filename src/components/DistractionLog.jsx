import React, { useState, useEffect } from 'react';
import { PenTool, Trash2, Plus, ChevronDown, ChevronUp } from 'lucide-react';

const DistractionLog = () => {
  const [distractions, setDistractions] = useState(() => {
    const saved = localStorage.getItem('focusFlowDistractions');
    return saved ? JSON.parse(saved) : [];
  });
  const [inputValue, setInputValue] = useState('');
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('focusFlowDistractions', JSON.stringify(distractions));
  }, [distractions]);

  const handleAdd = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    setDistractions(prev => [...prev, { id: Date.now(), text: inputValue.trim() }]);
    setInputValue('');
  };

  const handleClear = () => {
    if (window.confirm('Clear all distractions?')) {
      setDistractions([]);
    }
  };

  return (
    <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl border border-gray-200 dark:border-gray-700 backdrop-blur-sm shadow-sm dark:shadow-none transition-all duration-300 overflow-hidden">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full p-4 flex items-center justify-between text-primary-500 dark:text-primary-400 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
      >
        <div className="flex items-center gap-2">
          <PenTool size={20} />
          <h2 className="font-medium uppercase tracking-wider text-sm">Distraction Log</h2>
          {distractions.length > 0 && (
            <span className="bg-primary-100 dark:bg-primary-900 text-primary-600 dark:text-primary-300 text-xs px-2 py-0.5 rounded-full">
              {distractions.length}
            </span>
          )}
        </div>
        {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
      </button>

      {isOpen && (
        <div className="p-4 pt-0 border-t border-gray-100 dark:border-gray-700/50">
          <form onSubmit={handleAdd} className="flex gap-2 mb-4 mt-4">
            <input
              type="text"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="What's distracting you?"
              className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-900 dark:text-white focus:ring-2 focus:ring-primary-500 outline-none"
            />
            <button 
              type="submit"
              disabled={!inputValue.trim()}
              className="p-2 bg-primary-500 hover:bg-primary-600 disabled:opacity-50 disabled:cursor-not-allowed text-white rounded-lg transition-colors"
            >
              <Plus size={18} />
            </button>
          </form>

          {distractions.length === 0 ? (
            <p className="text-center text-gray-400 text-sm py-4 italic">
              Clear mind, focused work.
            </p>
          ) : (
            <ul className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
              {distractions.map(item => (
                <li key={item.id} className="text-sm text-gray-600 dark:text-gray-300 bg-white dark:bg-gray-900/50 p-2 rounded border border-gray-100 dark:border-gray-800 flex items-start gap-2 animate-in fade-in slide-in-from-bottom-2">
                  <span className="mt-1 w-1.5 h-1.5 rounded-full bg-primary-400 shrink-0" />
                  <span className="break-words">{item.text}</span>
                </li>
              ))}
            </ul>
          )}

          {distractions.length > 0 && (
            <button 
              onClick={handleClear}
              className="w-full mt-4 py-2 text-xs text-red-500 hover:text-red-600 dark:text-red-400 dark:hover:text-red-300 flex items-center justify-center gap-1 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
            >
              <Trash2 size={14} /> Clear List
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default DistractionLog;
