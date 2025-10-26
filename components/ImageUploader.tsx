import React, { useRef } from 'react';

interface ImageUploaderProps {
  onImageChange: (file: File) => void;
  label?: string;
}

const ImageUploader: React.FC<ImageUploaderProps> = ({ onImageChange, label = "Choose an Image" }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      onImageChange(file);
    }
  };

  const handleClick = () => {
    fileInputRef.current?.click();
  };

  return (
    <div>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        className="hidden"
        accept="image/png, image/jpeg, image/webp"
      />
      <button
        onClick={handleClick}
        className="w-full bg-cyan-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-cyan-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-cyan-500 transition-all duration-200 ease-in-out transform hover:scale-105"
      >
        {label}
      </button>
    </div>
  );
};

export default ImageUploader;