export interface Viewport {
  width: number;
  height: number;
  scale: number;
}

export interface PDFPage {
  view: [number, number, number, number, number, number];
  width: number;
  height: number;
}

export function convertToPDFCoords(
  screenX: number,
  screenY: number,
  screenWidth: number,
  screenHeight: number,
  pdfPage: PDFPage,
  viewport: Viewport,
  pageNumber: number
) {
  const pdfWidth = pdfPage.width;
  const pdfHeight = pdfPage.height;
  
  const scaleX = pdfWidth / viewport.width;
  const scaleY = pdfHeight / viewport.height;
  
  const pdfX = screenX * scaleX;
  const pdfY = pdfHeight - (screenY * scaleY) - (screenHeight * scaleY);
  
  const pdfWidthScaled = screenWidth * scaleX;
  const pdfHeightScaled = screenHeight * scaleY;
  
  return {
    x: pdfX,
    y: pdfY,
    width: pdfWidthScaled,
    height: pdfHeightScaled,
    pageNumber
  };
}

export function convertFromPDFCoords(
  pdfCoords: { x: number; y: number; width: number; height: number },
  pdfPage: PDFPage,
  viewport: Viewport
) {
  const pdfWidth = pdfPage.width;
  const pdfHeight = pdfPage.height;
  
  const scaleX = viewport.width / pdfWidth;
  const scaleY = viewport.height / pdfHeight;
  
  const screenX = pdfCoords.x * scaleX;
  const screenY = (pdfHeight - pdfCoords.y - pdfCoords.height) * scaleY;
  const screenWidth = pdfCoords.width * scaleX;
  const screenHeight = pdfCoords.height * scaleY;
  
  return {
    x: screenX,
    y: screenY,
    width: screenWidth,
    height: screenHeight
  };
}

