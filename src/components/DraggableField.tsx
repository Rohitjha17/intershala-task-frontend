import React, { useState, useRef, useEffect } from 'react';
import { Field, FieldPosition } from '../types';

interface DraggableFieldProps {
  field: Field;
  onUpdate: (id: string, position: FieldPosition) => void;
  onResize: (id: string, width: number, height: number) => void;
  onSelect: (id: string) => void;
  onValueChange: (id: string, changes: Partial<Field>) => void;
  isSelected: boolean;
}

const DraggableField: React.FC<DraggableFieldProps> = ({
  field,
  onUpdate,
  onResize,
  onSelect,
  onValueChange,
  isSelected
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isResizing, setIsResizing] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const fieldRef = useRef<HTMLDivElement>(null);
  const resizeHandleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (isDragging) {
        const deltaX = e.clientX - dragStart.x;
        const deltaY = e.clientY - dragStart.y;
        onUpdate(field.id, {
          x: field.position.x + deltaX,
          y: field.position.y + deltaY,
          width: field.position.width,
          height: field.position.height
        });
        setDragStart({ x: e.clientX, y: e.clientY });
      }
      if (isResizing) {
        const rect = fieldRef.current?.getBoundingClientRect();
        if (rect) {
          const newWidth = Math.max(50, e.clientX - rect.left);
          const newHeight = Math.max(30, e.clientY - rect.top);
          onResize(field.id, newWidth, newHeight);
        }
      }
    };

    const handleMouseUp = () => {
      setIsDragging(false);
      setIsResizing(false);
    };

    if (isDragging || isResizing) {
      document.addEventListener('mousemove', handleMouseMove);
      document.addEventListener('mouseup', handleMouseUp);
      return () => {
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging, isResizing, dragStart, field, onUpdate, onResize]);

  const handleMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsDragging(true);
    setDragStart({ x: e.clientX, y: e.clientY });
    onSelect(field.id);
  };

  const handleResizeMouseDown = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsResizing(true);
  };

  const getFieldContent = () => {
    switch (field.type) {
      case 'text':
        return (
          <input
            className="field-text"
            type="text"
            value={field.value || ''}
            placeholder="Enter text"
            onChange={(e) => onValueChange(field.id, { value: e.target.value })}
          />
        );
      case 'signature':
        return <div className="field-signature">Signature</div>;
      case 'image':
        return (
          <div className="field-image">
            {field.imageData ? (
              <img src={field.imageData} alt="uploaded" style={{ maxWidth: '100%', maxHeight: '100%' }} />
            ) : (
              <label className="image-upload-label">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = () => onValueChange(field.id, { imageData: reader.result as string });
                      reader.readAsDataURL(file);
                    }
                  }}
                />
                Upload
              </label>
            )}
          </div>
        );
      case 'date':
        return (
          <input
            className="field-date"
            type="date"
            value={field.value || ''}
            onChange={(e) => onValueChange(field.id, { value: e.target.value })}
          />
        );
      case 'radio':
        return (
          <label className="field-radio">
            <input
              type="radio"
              checked={!!field.checked}
              onChange={(e) => onValueChange(field.id, { checked: e.target.checked })}
            />
            Select
          </label>
        );
      default:
        return null;
    }
  };

  return (
    <div
      ref={fieldRef}
      className={`draggable-field ${field.type} ${isSelected ? 'selected' : ''}`}
      style={{
        position: 'absolute',
        left: field.position.x,
        top: field.position.y,
        width: field.position.width,
        height: field.position.height
      }}
      onMouseDown={handleMouseDown}
    >
      {getFieldContent()}
      {isSelected && (
        <div
          ref={resizeHandleRef}
          className="resize-handle"
          onMouseDown={handleResizeMouseDown}
        />
      )}
    </div>
  );
};

export default DraggableField;

