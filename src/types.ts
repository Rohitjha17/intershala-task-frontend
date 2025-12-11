export interface FieldPosition {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PDFCoordinates {
  x: number;
  y: number;
  width: number;
  height: number;
  pageNumber: number;
}

export interface Field {
  id: string;
  type: 'text' | 'signature' | 'image' | 'date' | 'radio';
  position: FieldPosition;
  pdfCoords: PDFCoordinates;
  value?: string;
  checked?: boolean;
  imageData?: string;
  signatureData?: string;
}

export interface SignPDFPayload {
  pdfId: string;
  signatureImage: string;
  coordinates: PDFCoordinates;
}

