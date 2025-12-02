import React, { useState, useEffect } from 'react';
import { CheckSquare, Plus, Trash2, Check } from 'lucide-react';

const SessionTasks = () => {
  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem('focusFlowSessionTasks');
    return saved ? JSON.parse(saved) : [];
  });
  const [inputValue, setInputValue] = useState('');

  useEffect(() => {
    localStorage.setItem('focusFlowSessionTasks', JSON.stringify(tasks));
  }, [tasks]);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!inputValue.trim()) return;
    
    setTasks(prev => [...prev, { id: Date.now(), text: inputValue.trim(), completed: false }]);
    setInputValue('');
  };

  const toggleTask = (id) => {
    setTasks(prev => prev.map(task => 
      task.id === id ? { ...task, completed: !task.completed } : task
    ));
  };

  const deleteTask = (id) => {
    setTasks(prev => prev.filter(task => task.id !== id));
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length > 0 ? (completedCount / tasks.length) * 100 : 0;

  return (
    <div className="bg-white/50 dark:bg-gray-800/50 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 backdrop-blur-sm shadow-sm dark:shadow-none transition-colors">
      <div className="flex items-center justify-between mb-4 text-primary-500 dark:text-primary-400">
        <div className="flex items-center gap-2">
          <CheckSquare size={20} />
          <h2 className="font-medium uppercase tracking-wider text-sm">Session Goals</h2>
        </div>
        <span className="text-xs font-mono bg-primary-100 dark:bg-primary-900/30 px-2 py-1 rounded-full">
          {completedCount}/{tasks.length}
        </span>
      </div>

      {tasks.length > 0 && (
        <div className="h-1.5 w-full bg-gray-200 dark:bg-gray-700 rounded-full mb-4 overflow-hidden">
          <div 
            className="h-full bg-primary-500 transition-all duration-500 ease-out"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <form onSubmit={handleAddTask} className="flex gap-2 mb-4">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Add a goal..."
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

      <ul className="space-y-2 max-h-48 overflow-y-auto pr-1 custom-scrollbar">
        {tasks.map(task => (
          <li 
            key={task.id} 
            className={`group flex items-center gap-3 p-2 rounded-lg border transition-all ${
              task.completed 
                ? 'bg-primary-50 dark:bg-primary-900/10 border-primary-100 dark:border-primary-900/30' 
                : 'bg-white dark:bg-gray-900/50 border-gray-100 dark:border-gray-800'
            }`}
          >
            <button
              onClick={() => toggleTask(task.id)}
              className={`shrink-0 w-5 h-5 rounded border flex items-center justify-center transition-colors ${
                task.completed
                  ? 'bg-primary-500 border-primary-500 text-white'
                  : 'border-gray-300 dark:border-gray-600 hover:border-primary-400'
              }`}
            >
              {task.completed && <Check size={12} strokeWidth={3} />}
            </button>
            
            <span className={`flex-1 text-sm ${task.completed ? 'text-gray-400 line-through' : 'text-gray-700 dark:text-gray-200'}`}>
              {task.text}
            </span>

            <button 
              onClick={() => deleteTask(task.id)}
              className="opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all"
            >
              <Trash2 size={14} />
            </button>
          </li>
        ))}
        {tasks.length === 0 && (
          <li className="text-center text-gray-400 text-xs italic py-2">
            Break it down. Get it done.
          </li>
        )}
      </ul>
    </div>
  );
};

export default SessionTasks;
