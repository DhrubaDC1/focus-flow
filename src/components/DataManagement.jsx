import React, { useRef } from 'react';
import { Download, Upload, AlertTriangle } from 'lucide-react';

const DataManagement = () => {
  const fileInputRef = useRef(null);

  const handleExport = () => {
    const data = {};
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key.startsWith('focusFlow')) {
        data[key] = localStorage.getItem(key);
      }
    }

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `focus-flow-backup-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImportClick = () => {
    if (window.confirm('WARNING: Importing data will overwrite your current settings, presets, and stats. This cannot be undone. Are you sure?')) {
      fileInputRef.current.click();
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target.result);
        Object.entries(data).forEach(([key, value]) => {
          if (key.startsWith('focusFlow')) {
            localStorage.setItem(key, value);
          }
        });
        alert('Data restored successfully! The page will now reload.');
        window.location.reload();
      } catch (error) {
        console.error('Import failed:', error);
        alert('Failed to import data. Invalid file format.');
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input
  };

  return (
    <div className="flex items-center justify-center gap-4 mt-4">
      <button
        onClick={handleExport}
        className="flex items-center gap-2 text-xs text-gray-500 hover:text-primary-500 dark:text-gray-400 dark:hover:text-primary-400 transition-colors"
        title="Export Data"
      >
        <Download size={14} />
        Backup
      </button>
      <span className="text-gray-300 dark:text-gray-700">|</span>
      <button
        onClick={handleImportClick}
        className="flex items-center gap-2 text-xs text-gray-500 hover:text-primary-500 dark:text-gray-400 dark:hover:text-primary-400 transition-colors"
        title="Import Data"
      >
        <Upload size={14} />
        Restore
      </button>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".json"
        className="hidden"
      />
    </div>
  );
};

export default DataManagement;
