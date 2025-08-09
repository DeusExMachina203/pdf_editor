# PDF Editor

A modern web-based PDF editor that allows users to add text annotations and draw on PDF documents. Built with React, Vite, and PDF.js.

## Features

- 📄 **PDF Viewing**: Load and view PDF documents with zoom and page navigation
- ✏️ **Text Annotation**: Click anywhere on the PDF to add editable text
- 🎨 **Drawing Tools**: Draw freehand on PDFs with customizable colors and brush sizes
- 🧽 **Eraser Tool**: Remove drawings with the eraser tool
- 💾 **Export**: Save modified PDFs with your annotations
- 🎯 **Modern UI**: Clean, intuitive interface with responsive design

## Getting Started

### Prerequisites

- Node.js (version 16 or higher)
- npm or yarn package manager

### Installation

1. Clone or download this project
2. Navigate to the project directory:
   ```bash
   cd pdf-editor
   ```

3. Install dependencies:
   ```bash
   npm install
   ```

4. Start the development server:
   ```bash
   npm run dev
   ```

5. Open your browser and navigate to `http://localhost:3000`

## Usage

### Basic Workflow

1. **Upload a PDF**: Click the "Upload PDF" button and select a PDF file
2. **Add Text**: 
   - Select the "Add Text" tool from the sidebar
   - Click anywhere on the PDF to place text
   - Double-click text to edit it
   - Right-click text to delete it

3. **Draw on PDF**:
   - Select the "Draw" tool from the sidebar
   - Choose your color and brush size
   - Click and drag to draw on the PDF

4. **Erase Drawings**:
   - Select the "Eraser" tool
   - Click and drag over drawings to erase them

5. **Export**: Click "Export PDF" to download your modified document

### Tools

- **Select**: Default tool for navigating the PDF
- **Add Text**: Click to add text annotations
- **Draw**: Freehand drawing with customizable colors and brush sizes
- **Eraser**: Remove drawings from the canvas

### Controls

- **Page Navigation**: Use the Previous/Next buttons to navigate between pages
- **Zoom**: Use the +/- buttons to zoom in and out
- **Clear All**: Remove all annotations and drawings

## Technical Details

### Built With

- **React 18**: Modern React with hooks and functional components
- **Vite**: Fast build tool and development server
- **PDF.js**: PDF rendering and manipulation
- **pdf-lib**: PDF creation and modification
- **Fabric.js**: Canvas drawing capabilities
- **File Saver**: Client-side file download

### Project Structure

```
pdf-editor/
├── src/
│   ├── components/
│   │   ├── App.jsx          # Main application component
│   │   ├── PDFViewer.jsx    # PDF display and interaction
│   │   ├── Sidebar.jsx      # Tool selection and options
│   │   └── Toolbar.jsx      # File operations and controls
│   ├── main.jsx             # React entry point
│   └── index.css            # Global styles
├── index.html               # HTML template
├── package.json             # Dependencies and scripts
├── vite.config.js           # Vite configuration
└── README.md               # This file
```

### Key Features Implementation

- **PDF Rendering**: Uses react-pdf for PDF display
- **Canvas Drawing**: HTML5 Canvas for drawing overlay
- **Text Overlay**: Positioned divs for text annotations
- **File Export**: pdf-lib for PDF modification and export

## Browser Compatibility

This application works best in modern browsers that support:
- ES6+ JavaScript features
- HTML5 Canvas API
- File API
- Blob API

## Development

### Available Scripts

- `npm run dev`: Start development server
- `npm run build`: Build for production
- `npm run preview`: Preview production build

### Customization

You can customize the application by:
- Modifying colors in `src/index.css`
- Adding new tools in `src/components/Sidebar.jsx`
- Extending drawing capabilities in `src/components/PDFViewer.jsx`

## Limitations

- Currently supports single-page PDF editing
- Text positioning is relative to viewport (not PDF coordinates)
- Drawing data is not preserved in exported PDF (only text annotations)
- Large PDF files may take time to load

## Future Enhancements

- Multi-page support
- More drawing tools (shapes, lines, arrows)
- Text formatting options (font, size, style)
- Image insertion
- Undo/Redo functionality
- Better PDF coordinate system
- Drawing preservation in exported PDFs

## License

This project is open source and available under the MIT License.

## Contributing

Feel free to submit issues and enhancement requests!
