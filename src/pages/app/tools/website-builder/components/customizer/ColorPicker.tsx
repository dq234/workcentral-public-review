
import React from 'react';

interface ColorPickerProps {
  color: string;
  onChange: (color: string) => void;
}

const ColorPicker: React.FC<ColorPickerProps> = ({ color, onChange }) => {
  return (
    <div className="flex items-center gap-3">
      <div 
        className="w-8 h-8 rounded-md border border-gray-300 cursor-pointer relative overflow-hidden"
        style={{ backgroundColor: color }}
        onClick={() => document.getElementById('color-input')?.click()}
      />
      <input
        id="color-input"
        type="color"
        value={color}
        onChange={(e) => onChange(e.target.value)}
        className="opacity-0 absolute"
      />
      <input
        type="text"
        value={color}
        onChange={(e) => onChange(e.target.value)}
        className="flex-1 h-9 rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm"
      />
    </div>
  );
};

export default ColorPicker;
