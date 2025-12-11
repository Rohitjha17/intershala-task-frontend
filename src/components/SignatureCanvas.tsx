import React, { useRef } from 'react';
import SignatureCanvasLib from 'react-signature-canvas';

interface SignatureCanvasProps {
  fieldId: string;
  onSignatureComplete: (data: string) => void;
}

const SignatureField: React.FC<SignatureCanvasProps> = ({ fieldId, onSignatureComplete }) => {
  const sigPadRef = useRef<SignatureCanvasLib>(null);

  const handleClear = () => {
    sigPadRef.current?.clear();
  };

  const handleSave = () => {
    if (sigPadRef.current && !sigPadRef.current.isEmpty()) {
      const dataURL = sigPadRef.current.toDataURL();
      onSignatureComplete(dataURL);
    }
  };

  return (
    <div className="signature-panel">
      <h3>Draw Signature</h3>
      <div className="signature-canvas-wrapper">
        <SignatureCanvasLib
          ref={sigPadRef}
          canvasProps={{
            width: 400,
            height: 200,
            className: 'signature-canvas'
          }}
        />
      </div>
      <div className="signature-controls">
        <button onClick={handleClear}>Clear</button>
        <button onClick={handleSave}>Save Signature</button>
      </div>
    </div>
  );
};

export default SignatureField;

