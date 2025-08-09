import React from 'react';

const Toolbar = ({ onFileUpload, onExport, onClear, isLoading }) => {
  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      onFileUpload(file);
    }
  };

  return (
    <div className="toolbar">
      <input
        type="file"
        accept=".pdf"
        onChange={handleFileChange}
        className="file-input"
        id="file-input"
      />
      <label htmlFor="file-input" className="file-label">
        📁 Upload PDF
      </label>
      
      <button
        className="btn btn-primary"
        onClick={onExport}
        disabled={isLoading}
      >
        {isLoading ? '⏳' : '💾'} Export PDF
      </button>
      
      <button
        className="btn btn-secondary"
        onClick={onClear}
        disabled={isLoading}
      >
        🗑️ Clear All
      </button>
      
      <div style={{ marginLeft: 'auto' }}>
        {isLoading && <span>Processing...</span>}
      </div>
    </div>
  );
};

export default Toolbar;
