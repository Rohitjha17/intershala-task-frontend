import React, { useState, useRef, useEffect, useCallback } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import { GlobalWorkerOptions } from 'pdfjs-dist';
import { Field } from '../types';
import { convertToPDFCoords, convertFromPDFCoords, Viewport, PDFPage } from '../utils/coordinateConverter';
import DraggableField from './DraggableField';
import SignatureField from './SignatureCanvas';

// CRA-friendly worker bundling using import.meta.url
// eslint-disable-next-line @typescript-eslint/ban-ts-comment
// @ts-ignore
const workerSrc = new URL('pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url);

GlobalWorkerOptions.workerSrc = workerSrc.toString();

interface PDFViewerProps {
  pdfUrl: string;
  fields: Field[];
  onFieldAdd: (field: Field) => void;
  onFieldUpdate: (id: string, position: { x: number; y: number; width: number; height: number; pdfCoords?: any; signatureData?: string }) => void;
  onFieldResize: (id: string, width: number, height: number, pdfCoords?: any) => void;
  onFieldValueChange: (id: string, changes: Partial<Field>) => void;
  selectedFieldId: string | null;
  onFieldSelect: (id: string | null) => void;
  draggedFieldType: string | null;
  onDragEnd: () => void;
}

const PDFViewer: React.FC<PDFViewerProps> = ({
  pdfUrl,
  fields,
  onFieldAdd,
  onFieldUpdate,
  onFieldResize,
  onFieldValueChange,
  selectedFieldId,
  onFieldSelect,
  draggedFieldType,
  onDragEnd
}) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [pdfDoc, setPdfDoc] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [scale, setScale] = useState(1.5);
  const [viewport, setViewport] = useState<Viewport>({ width: 0, height: 0, scale: 1.5 });
  const [pdfPage, setPdfPage] = useState<PDFPage | null>(null);

  const loadPDF = useCallback(async () => {
    try {
      const loadingTask = pdfjsLib.getDocument(pdfUrl);
      const pdf = await loadingTask.promise;
      setPdfDoc(pdf);
    } catch (error) {
      console.error('Error loading PDF:', error);
    }
  }, [pdfUrl]);

  const renderPage = useCallback(async (pageNum: number) => {
    if (!pdfDoc || !canvasRef.current) return;

    const page = await pdfDoc.getPage(pageNum);
    const viewportData = page.getViewport({ scale });
    const viewBox = page.view;
    
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    canvas.height = viewportData.height;
    canvas.width = viewportData.width;

    const renderContext = {
      canvasContext: context,
      viewport: viewportData
    };

    await page.render(renderContext).promise;

    setViewport({
      width: viewportData.width,
      height: viewportData.height,
      scale
    });

    const pdfPageWidth = viewBox[2] - viewBox[0];
    const pdfPageHeight = viewBox[3] - viewBox[1];

    setPdfPage({
      view: viewBox,
      width: pdfPageWidth,
      height: pdfPageHeight
    });
  }, [pdfDoc, scale]);

  useEffect(() => {
    loadPDF();
  }, [loadPDF]);

  useEffect(() => {
    if (pdfDoc) {
      renderPage(currentPage);
    }
  }, [pdfDoc, currentPage, scale, renderPage]);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (draggedFieldType) {
      const rect = canvasRef.current?.getBoundingClientRect();
      if (rect && pdfPage) {
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        
        const defaultWidth = 150;
        const defaultHeight = 40;

        const pdfCoords = convertToPDFCoords(
          x,
          y,
          defaultWidth,
          defaultHeight,
          pdfPage,
          viewport,
          currentPage
        );

        const newField: Field = {
          id: `field-${Date.now()}`,
          type: draggedFieldType as any,
          position: { x, y, width: defaultWidth, height: defaultHeight },
          pdfCoords
        };

        onFieldAdd(newField);
        onDragEnd();
      }
    } else {
      onFieldSelect(null);
    }
  };

  const handleFieldUpdate = (id: string, position: { x: number; y: number; width: number; height: number }) => {
    if (!pdfPage) return;
    
    const pdfCoords = convertToPDFCoords(
      position.x,
      position.y,
      position.width,
      position.height,
      pdfPage,
      viewport,
      currentPage
    );

    onFieldUpdate(id, { ...position, pdfCoords });
  };

  const handleFieldResize = (id: string, width: number, height: number) => {
    const field = fields.find(f => f.id === id);
    if (!field || !pdfPage) return;

    const pdfCoords = convertToPDFCoords(
      field.position.x,
      field.position.y,
      width,
      height,
      pdfPage,
      viewport,
      currentPage
    );

    onFieldUpdate(id, { ...field.position, width, height, pdfCoords });
    onFieldResize(id, width, height, pdfCoords);
  };

  return (
    <div className="pdf-viewer-container" ref={containerRef}>
      <div className="pdf-controls">
        <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>
          Previous
        </button>
        <span>Page {currentPage} of {pdfDoc?.numPages || 0}</span>
        <button onClick={() => setCurrentPage(p => Math.min(pdfDoc?.numPages || 1, p + 1))} disabled={currentPage === (pdfDoc?.numPages || 1)}>
          Next
        </button>
        <button onClick={() => setScale(s => s + 0.1)}>Zoom In</button>
        <button onClick={() => setScale(s => Math.max(0.5, s - 0.1))}>Zoom Out</button>
      </div>
      <div className="pdf-canvas-wrapper" style={{ position: 'relative', display: 'inline-block' }}>
        <canvas ref={canvasRef} onClick={handleCanvasClick} />
        {fields
          .filter(field => field.pdfCoords.pageNumber === currentPage)
          .map(field => {
            const screenPos = pdfPage ? convertFromPDFCoords(field.pdfCoords, pdfPage, viewport) : field.position;
            return (
              <DraggableField
                key={field.id}
                field={{ ...field, position: screenPos }}
                onUpdate={handleFieldUpdate}
                onResize={handleFieldResize}
                onValueChange={onFieldValueChange}
                onSelect={onFieldSelect}
                isSelected={selectedFieldId === field.id}
              />
            );
          })}
      </div>
      {selectedFieldId && fields.find(f => f.id === selectedFieldId && f.type === 'signature') && (
        <SignatureField
          fieldId={selectedFieldId}
          onSignatureComplete={(data) => {
            const field = fields.find(f => f.id === selectedFieldId);
            if (field) {
              onFieldUpdate(selectedFieldId, { ...field.position, signatureData: data });
            }
          }}
        />
      )}
    </div>
  );
};

export default PDFViewer;

