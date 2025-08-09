import React, { useState, useRef, useEffect } from 'react';
import PDFViewer from './components/PDFViewer';
import Sidebar from './components/Sidebar';
import Toolbar from './components/Toolbar';
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { saveAs } from 'file-saver';

function App() {
  const [pdfFile, setPdfFile] = useState(null);
  const [pdfUrl, setPdfUrl] = useState(null);
  const [currentTool, setCurrentTool] = useState('select');
  const [drawingColor, setDrawingColor] = useState('#000000');
  const [brushSize, setBrushSize] = useState(2);
  const [textElements, setTextElements] = useState([]);
  const [drawingData, setDrawingData] = useState([]);
  const [status, setStatus] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const canvasRef = useRef(null);
  const fabricCanvasRef = useRef(null);

  const handleFileUpload = (file) => {
    if (file && file.type === 'application/pdf') {
      setIsLoading(true);
      setPdfFile(file);
      const url = URL.createObjectURL(file);
      setPdfUrl(url);
      setTextElements([]);
      setDrawingData([]);
      setStatus('PDF loaded successfully!');
      setTimeout(() => setStatus(''), 3000);
      setIsLoading(false);
    } else {
      setStatus('Please select a valid PDF file');
      setTimeout(() => setStatus(''), 3000);
    }
  };

  const addTextElement = (x, y) => {
    const newTextElement = {
      id: Date.now(),
      x,
      y,
      text: 'Click to edit',
      fontSize: 14,
      color: drawingColor,
      width: 150,
      height: 40
    };
    setTextElements(prev => [...prev, newTextElement]);
  };

  const updateTextElement = (id, text) => {
    setTextElements(prev => 
      prev.map(element => 
        element.id === id ? { ...element, text } : element
      )
    );
  };

  const removeTextElement = (id) => {
    setTextElements(prev => prev.filter(element => element.id !== id));
  };

  const updateTextProps = (id, props) => {
    setTextElements(prev =>
      prev.map(element =>
        element.id === id ? { ...element, ...props } : element
      )
    );
  };

  const handleCanvasClick = (e) => {
    if (currentTool === 'text') {
      const rect = canvasRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      addTextElement(x, y);
    }
  };

  const exportPDF = async () => {
    if (!pdfFile) {
      setStatus('No PDF file loaded');
      setTimeout(() => setStatus(''), 3000);
      return;
    }

    setIsLoading(true);
    setStatus('Exporting PDF...');

    try {
      // Load the original PDF
      const arrayBuffer = await pdfFile.arrayBuffer();
      const pdfDoc = await PDFDocument.load(arrayBuffer);
      const pages = pdfDoc.getPages();
      const firstPage = pages[0];

      // Embed a standard font for text annotations
      const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

      // Try to map DOM-based text positions to PDF coordinates
      const containerEl = canvasRef.current;
      let modifiedPdfBytes;

      if (containerEl && textElements.length > 0) {
        const containerRect = containerEl.getBoundingClientRect();
        const pageEl = containerEl.querySelector('.pdf-page');
        const pageRect = pageEl ? pageEl.getBoundingClientRect() : containerRect;

        const { width: pdfW, height: pdfH } = firstPage.getSize();
        const scaleX = pdfW / pageRect.width;
        const scaleY = pdfH / pageRect.height;

        const hexToRgb01 = (hex) => {
          const clean = hex.replace('#', '');
          const r = parseInt(clean.substring(0, 2), 16) / 255;
          const g = parseInt(clean.substring(2, 4), 16) / 255;
          const b = parseInt(clean.substring(4, 6), 16) / 255;
          return { r, g, b };
        };

        textElements.forEach((el) => {
          // Position within the rendered PDF page area (DOM)
          const offsetLeft = pageRect.left - containerRect.left;
          const offsetTop = pageRect.top - containerRect.top;

          const xOnPageDom = el.x - offsetLeft;
          const yOnPageDom = el.y - offsetTop;

          // Map to PDF points and flip Y axis (PDF origin is bottom-left)
          const xPt = xOnPageDom * scaleX;
          const yPtTop = yOnPageDom * scaleY; // top-origin in points
          const fontSizePt = el.fontSize; // treat px ~ pt for simplicity
          const yPt = pdfH - yPtTop - fontSizePt; // approximate top alignment

          const { r: rr, g: gg, b: bb } = hexToRgb01(el.color || '#000000');

          firstPage.drawText(el.text || '', {
            x: xPt,
            y: yPt,
            size: fontSizePt,
            color: rgb(rr, gg, bb),
            font: helveticaFont,
          });
        });

        modifiedPdfBytes = await pdfDoc.save();
      } else {
        // No annotations or no DOM available; just save original bytes
        modifiedPdfBytes = await pdfDoc.save();
      }
      
      // Create a blob and download
      const blob = new Blob([modifiedPdfBytes], { type: 'application/pdf' });
      saveAs(blob, `modified_${pdfFile.name}`);
      
      setStatus('PDF exported successfully!');
      setTimeout(() => setStatus(''), 3000);
    } catch (error) {
      console.error('Error exporting PDF:', error);
      setStatus('Error exporting PDF');
      setTimeout(() => setStatus(''), 3000);
    } finally {
      setIsLoading(false);
    }
  };

  const clearAll = () => {
    setTextElements([]);
    setDrawingData([]);
    setStatus('All elements cleared');
    setTimeout(() => setStatus(''), 3000);
  };

  return (
    <div className="app">
      <header className="header">
        <h1>PDF Editor</h1>
      </header>
      
      <Toolbar 
        onFileUpload={handleFileUpload}
        onExport={exportPDF}
        onClear={clearAll}
        isLoading={isLoading}
      />
      
      <div className="main-content">
        <Sidebar
          currentTool={currentTool}
          setCurrentTool={setCurrentTool}
          drawingColor={drawingColor}
          setDrawingColor={setDrawingColor}
          brushSize={brushSize}
          setBrushSize={setBrushSize}
        />
        
        <div className="pdf-viewer">
          {pdfUrl ? (
            <PDFViewer
              pdfUrl={pdfUrl}
              currentTool={currentTool}
              textElements={textElements}
              drawingData={drawingData}
              onCanvasClick={handleCanvasClick}
              onTextUpdate={updateTextElement}
              onTextRemove={removeTextElement}
              onTextTransform={updateTextProps}
              drawingColor={drawingColor}
              brushSize={brushSize}
              canvasRef={canvasRef}
              fabricCanvasRef={fabricCanvasRef}
            />
          ) : (
            <div className="no-file">
              <h3>No PDF loaded</h3>
              <p>Upload a PDF file to start editing</p>
            </div>
          )}
        </div>
      </div>
      
      {status && (
        <div className="status">
          {status}
        </div>
      )}
    </div>
  );
}

export default App;
