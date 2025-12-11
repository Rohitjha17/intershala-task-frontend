import React, { useState } from 'react';
import PDFViewer from './components/PDFViewer';
import FieldPalette from './components/FieldPalette';
import { Field } from './types';
import './App.css';

function App() {
  const [fields, setFields] = useState<Field[]>([]);
  const [selectedFieldId, setSelectedFieldId] = useState<string | null>(null);
  const [draggedFieldType, setDraggedFieldType] = useState<string | null>(null);
  const pdfUrl = '/sample.pdf';

  const handleFieldAdd = (field: Field) => {
    setFields([...fields, field]);
  };

  const handleFieldUpdate = (id: string, position: { x: number; y: number; width: number; height: number; pdfCoords?: any; signatureData?: string }) => {
    setFields(fields.map(f => 
      f.id === id 
        ? { ...f, position: { x: position.x, y: position.y, width: position.width, height: position.height }, pdfCoords: position.pdfCoords || f.pdfCoords, signatureData: position.signatureData || f.signatureData }
        : f
    ));
  };

  const handleFieldResize = (id: string, width: number, height: number, pdfCoords?: any) => {
    const field = fields.find(f => f.id === id);
    if (!field) return;
    
    handleFieldUpdate(id, {
      ...field.position,
      width,
      height,
      pdfCoords: pdfCoords || field.pdfCoords
    });
  };

  const handleFieldValueChange = (id: string, changes: Partial<Field>) => {
    setFields(fields.map(f => (f.id === id ? { ...f, ...changes } : f)));
  };

  const handleFieldDelete = () => {
    if (!selectedFieldId) return;
    setFields(fields.filter(f => f.id !== selectedFieldId));
    setSelectedFieldId(null);
  };

  const handleSignPDF = async () => {
    const signatureField = fields.find(f => f.type === 'signature' && f.signatureData);
    if (!signatureField) {
      alert('Please add and sign a signature field');
      return;
    }

    try {
      const response = await fetch('http://localhost:3001/sign-pdf', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          pdfId: 'sample-pdf',
          fields
        })
      });

      const data = await response.json();
      if (data.signedPdfUrl) {
        window.open(data.signedPdfUrl, '_blank');
      }
    } catch (error) {
      console.error('Error signing PDF:', error);
      alert('Error signing PDF');
    }
  };

  return (
    <div className="App">
      <header className="app-header">
        <h1>BoloForms Signature Engine</h1>
      </header>
      <div className="app-container">
        <FieldPalette onDragStart={setDraggedFieldType} />
        <div className="main-content">
          <PDFViewer
            pdfUrl={pdfUrl}
            fields={fields}
            onFieldAdd={handleFieldAdd}
            onFieldUpdate={handleFieldUpdate}
            onFieldResize={handleFieldResize}
            onFieldValueChange={handleFieldValueChange}
            selectedFieldId={selectedFieldId}
            onFieldSelect={setSelectedFieldId}
            draggedFieldType={draggedFieldType}
            onDragEnd={() => setDraggedFieldType(null)}
          />
          <div className="action-buttons">
            <button onClick={handleSignPDF} className="sign-button">
              Sign PDF
            </button>
            {selectedFieldId && (
              <button onClick={handleFieldDelete} className="delete-button">
                Delete Selected
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
