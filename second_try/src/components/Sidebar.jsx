import React from 'react';

const Sidebar = ({ 
  currentTool, 
  setCurrentTool, 
  drawingColor, 
  setDrawingColor, 
  brushSize, 
  setBrushSize 
}) => {
  const tools = [
    { id: 'select', name: 'Select', icon: '👆' },
    { id: 'text', name: 'Add Text', icon: '📝' },
    { id: 'draw', name: 'Draw', icon: '✏️' },
    { id: 'eraser', name: 'Eraser', icon: '🧽' }
  ];

  return (
    <div className="sidebar">
      <div>
        <h3>Tools</h3>
        <div className="tool-group">
          {tools.map(tool => (
            <button
              key={tool.id}
              className={`tool-btn ${currentTool === tool.id ? 'active' : ''}`}
              onClick={() => setCurrentTool(tool.id)}
            >
              {tool.icon} {tool.name}
            </button>
          ))}
        </div>
      </div>

      <div>
        <h3>Drawing Options</h3>
        <div className="tool-group">
          <div>
            <label>Color:</label>
            <input
              type="color"
              value={drawingColor}
              onChange={(e) => setDrawingColor(e.target.value)}
              className="color-picker"
            />
          </div>
          
          <div>
            <label>Brush Size: {brushSize}px</label>
            <input
              type="range"
              min="1"
              max="20"
              value={brushSize}
              onChange={(e) => setBrushSize(parseInt(e.target.value))}
              className="slider"
            />
          </div>
        </div>
      </div>

      <div>
        <h3>Instructions</h3>
        <div className="tool-group">
          <div style={{ fontSize: '0.9rem', color: '#666', lineHeight: '1.4' }}>
            <p><strong>Select:</strong> Click and drag to move elements</p>
            <p><strong>Add Text:</strong> Click anywhere to add text</p>
            <p><strong>Draw:</strong> Click and drag to draw</p>
            <p><strong>Eraser:</strong> Click and drag to erase</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
