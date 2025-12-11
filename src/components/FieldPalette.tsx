import React from 'react';

interface FieldPaletteProps {
  onDragStart: (fieldType: string) => void;
}

const FieldPalette: React.FC<FieldPaletteProps> = ({ onDragStart }) => {
  const fieldTypes = [
    { type: 'text', label: 'Text Box', icon: '📝' },
    { type: 'signature', label: 'Signature', icon: '✍️' },
    { type: 'image', label: 'Image', icon: '🖼️' },
    { type: 'date', label: 'Date', icon: '📅' },
    { type: 'radio', label: 'Radio', icon: '🔘' }
  ];

  return (
    <div className="field-palette">
      <h3>Fields</h3>
      {fieldTypes.map(({ type, label, icon }) => (
        <div
          key={type}
          className="field-item"
          onClick={() => onDragStart(type)}
        >
          <span className="field-icon">{icon}</span>
          <span>{label}</span>
        </div>
      ))}
    </div>
  );
};

export default FieldPalette;

