import React, { useState, useEffect, useRef } from 'react';
import { Document, Page, pdfjs } from 'react-pdf';
import 'react-pdf/dist/esm/Page/AnnotationLayer.css';
import 'react-pdf/dist/esm/Page/TextLayer.css';

// Set up PDF.js worker
pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

const PDFViewer = ({
  pdfUrl,
  currentTool,
  textElements,
  drawingData,
  onCanvasClick,
  onTextUpdate,
  onTextRemove,
  onTextTransform,
  drawingColor,
  brushSize,
  canvasRef,
  fabricCanvasRef
}) => {
  const [numPages, setNumPages] = useState(null);
  const [pageNumber, setPageNumber] = useState(1);
  const [scale, setScale] = useState(1.0);
  const [isDrawing, setIsDrawing] = useState(false);
  const [activeResize, setActiveResize] = useState(null); // { id, handle, startX, startY, startRect }
  const [activeMove, setActiveMove] = useState(null); // { id, startX, startY, startPos }
  const [editingId, setEditingId] = useState(null);
  const [selectedId, setSelectedId] = useState(null);
  const [lastPoint, setLastPoint] = useState(null);
  const drawingCanvasRef = useRef(null);
  const drawingContextRef = useRef(null);
  const minTextBoxSize = { width: 50, height: 24 };

  useEffect(() => {
    if (drawingCanvasRef.current) {
      const canvas = drawingCanvasRef.current;
      const context = canvas.getContext('2d');
      drawingContextRef.current = context;
      
      // Set canvas size to match container
      const resizeCanvas = () => {
        const container = canvas.parentElement;
        canvas.width = container.offsetWidth;
        canvas.height = container.offsetHeight;
      };
      
      resizeCanvas();
      window.addEventListener('resize', resizeCanvas);
      
      return () => window.removeEventListener('resize', resizeCanvas);
    }
  }, []);

  // Handle active resize operations with global mouse events
  useEffect(() => {
    if (!activeResize) return;

    const { id, handle, startX, startY, startRect } = activeResize;

    const onMouseMove = (e) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      let newX = startRect.x;
      let newY = startRect.y;
      let newW = startRect.width;
      let newH = startRect.height;

      const includes = (dir) => handle.includes(dir);

      if (includes('w')) {
        newX = startRect.x + dx;
        newW = startRect.width - dx;
      }
      if (includes('e')) {
        newW = startRect.width + dx;
      }
      if (includes('n')) {
        newY = startRect.y + dy;
        newH = startRect.height - dy;
      }
      if (includes('s')) {
        newH = startRect.height + dy;
      }

      // Enforce minimums
      if (newW < minTextBoxSize.width) {
        if (includes('w')) {
          newX = startRect.x + (startRect.width - minTextBoxSize.width);
        }
        newW = minTextBoxSize.width;
      }
      if (newH < minTextBoxSize.height) {
        if (includes('n')) {
          newY = startRect.y + (startRect.height - minTextBoxSize.height);
        }
        newH = minTextBoxSize.height;
      }

      onTextTransform(id, { x: newX, y: newY, width: newW, height: newH });
    };

    const onMouseUp = () => {
      setActiveResize(null);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [activeResize, onTextTransform]);

  // Handle move drag operations
  useEffect(() => {
    if (!activeMove) return;

    const { id, startX, startY, startPos } = activeMove;

    const onMouseMove = (e) => {
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      onTextTransform(id, { x: startPos.x + dx, y: startPos.y + dy });
    };

    const onMouseUp = () => {
      setActiveMove(null);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);

    return () => {
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
    };
  }, [activeMove, onTextTransform]);

  const onDocumentLoadSuccess = ({ numPages }) => {
    setNumPages(numPages);
  };

  const handleMouseDown = (e) => {
    if (currentTool === 'draw' || currentTool === 'eraser') {
      setIsDrawing(true);
      const rect = drawingCanvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      setLastPoint({ x, y });
    }
  };

  const handleMouseMove = (e) => {
    if (isDrawing && (currentTool === 'draw' || currentTool === 'eraser')) {
      const rect = drawingCanvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      
      if (lastPoint) {
        const context = drawingContextRef.current;
        context.beginPath();
        context.moveTo(lastPoint.x, lastPoint.y);
        context.lineTo(x, y);
        context.strokeStyle = currentTool === 'eraser' ? '#ffffff' : drawingColor;
        context.lineWidth = brushSize;
        context.lineCap = 'round';
        context.stroke();
      }
      
      setLastPoint({ x, y });
    }
  };

  const handleMouseUp = () => {
    setIsDrawing(false);
    setLastPoint(null);
  };

  // Inline editing handled via contentEditable on the text element itself

  return (
    <div className="pdf-container">
      <div
        className="canvas-container"
        ref={canvasRef}
        onClick={(e) => {
          // Deselect any selected text box when clicking on empty area
          setSelectedId(null);
          onCanvasClick && onCanvasClick(e);
        }}
      >
        <Document
          file={pdfUrl}
          onLoadSuccess={onDocumentLoadSuccess}
          loading={<div className="loading">Loading PDF...</div>}
        >
          <Page
            pageNumber={pageNumber}
            scale={scale}
            className="pdf-page"
            loading={<div className="loading">Loading page...</div>}
          />
        </Document>
        
        {/* Drawing Canvas Overlay */}
        <canvas
          ref={drawingCanvasRef}
          className={`canvas-overlay ${currentTool === 'draw' || currentTool === 'eraser' ? 'active' : ''}`}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            pointerEvents: currentTool === 'draw' || currentTool === 'eraser' ? 'all' : 'none',
            zIndex: 5
          }}
        />
        
        {/* Text Elements Overlay */}
        {textElements.map(element => (
          <div
            key={element.id}
            className={`text-box ${activeResize?.id === element.id ? 'resizing' : ''} ${editingId !== element.id ? 'draggable' : ''} ${selectedId === element.id || editingId === element.id ? 'selected' : ''}`}
            style={{
              left: element.x,
              top: element.y,
              width: element.width,
              height: element.height,
              zIndex: 10
            }}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedId(element.id);
            }}
            onMouseDown={(e) => {
              if ((e.target).classList && (e.target).classList.contains('resize-handle')) return;
              // Only start move on single-click (not double)
              if (e.detail && e.detail > 1) return;
              e.preventDefault();
              e.stopPropagation();
              setSelectedId(element.id);
              setActiveMove({
                id: element.id,
                startX: e.clientX,
                startY: e.clientY,
                startPos: { x: element.x, y: element.y },
              });
            }}
            onDoubleClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              const container = e.currentTarget; // capture before async
              // Cancel any pending move from first click
              setActiveMove(null);
              setEditingId(element.id);
              setSelectedId(element.id);
              // Focus editable area on next tick
              setTimeout(() => {
                const el = container && container.querySelector
                  ? container.querySelector('.text-editable')
                  : null;
                if (el) {
                  el.focus();
                  const range = document.createRange();
                  const sel = window.getSelection();
                  range.selectNodeContents(el);
                  range.collapse(false);
                  sel.removeAllRanges();
                  sel.addRange(range);
                }
              }, 0);
            }}
          >
            <div
              className="text-editable"
              style={{
                color: element.color,
                fontSize: element.fontSize,
                pointerEvents: editingId === element.id ? 'auto' : 'none',
              }}
              contentEditable={editingId === element.id}
              suppressContentEditableWarning
              onClick={(e) => {
                e.stopPropagation();
                if (editingId === element.id) {
                  const range = document.createRange();
                  const sel = window.getSelection();
                  range.selectNodeContents(e.currentTarget);
                  range.collapse(false);
                  sel.removeAllRanges();
                  sel.addRange(range);
                }
              }}
              onBlur={(e) => {
                const newText = e.currentTarget.textContent || '';
                onTextUpdate(element.id, newText);
                setEditingId(null);
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  e.currentTarget.blur();
                } else if (e.key === 'Delete') {
                  e.preventDefault();
                  e.stopPropagation();
                  onTextRemove(element.id);
                }
              }}
            >
              {element.text}
            </div>

            {/* 8 resize handles */}
            {['nw','n','ne','e','se','s','sw','w'].map(handle => (
              <div
                key={handle}
                className={`resize-handle handle-${handle}`}
                onMouseDown={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  setActiveResize({
                    id: element.id,
                    handle,
                    startX: e.clientX,
                    startY: e.clientY,
                    startRect: { x: element.x, y: element.y, width: element.width, height: element.height }
                  });
                }}
              />
            ))}
          </div>
        ))}
      </div>
      
      {/* PDF Controls */}
      <div style={{ 
        position: 'absolute', 
        bottom: '1rem', 
        left: '50%', 
        transform: 'translateX(-50%)',
        background: 'white',
        padding: '0.5rem 1rem',
        borderRadius: '6px',
        boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
        display: 'flex',
        gap: '1rem',
        alignItems: 'center'
      }}>
        <button
          onClick={() => setPageNumber(Math.max(1, pageNumber - 1))}
          disabled={pageNumber <= 1}
          className="btn btn-secondary"
        >
          ← Previous
        </button>
        
        <span>
          Page {pageNumber} of {numPages || '?'}
        </span>
        
        <button
          onClick={() => setPageNumber(Math.min(numPages || pageNumber, pageNumber + 1))}
          disabled={pageNumber >= (numPages || pageNumber)}
          className="btn btn-secondary"
        >
          Next →
        </button>
        
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <button
            onClick={() => setScale(Math.max(0.5, scale - 0.1))}
            className="btn btn-secondary"
            style={{ padding: '0.25rem 0.5rem' }}
          >
            -
          </button>
          <span>{Math.round(scale * 100)}%</span>
          <button
            onClick={() => setScale(Math.min(3, scale + 0.1))}
            className="btn btn-secondary"
            style={{ padding: '0.25rem 0.5rem' }}
          >
            +
          </button>
        </div>
      </div>
    </div>
  );
};

export default PDFViewer;
