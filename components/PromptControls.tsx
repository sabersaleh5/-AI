import React from 'react';

interface PromptControlsProps {
  prompt: string;
  onPromptChange: (value: string) => void;
  isDisabled: boolean;
  placeholder: string;
}

const PromptControls: React.FC<PromptControlsProps> = ({ prompt, onPromptChange, isDisabled, placeholder }) => {

  return (
    <div className="flex flex-col gap-4">
      <textarea
        value={prompt}
        onChange={(e) => onPromptChange(e.target.value)}
        placeholder={placeholder}
        className="w-full p-3 bg-gray-700 border-2 border-gray-600 rounded-lg focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 transition-colors duration-200 text-gray-100 placeholder-gray-400 resize-none"
        rows={3}
        disabled={isDisabled}
      />
    </div>
  );
};

export default PromptControls;