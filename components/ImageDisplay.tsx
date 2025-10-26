import React from 'react';

interface ImageDisplayProps {
  title: string;
  imageUrl: string | null;
  placeholderText: string;
  error?: string | null;
}

const ImageDisplay: React.FC<ImageDisplayProps> = ({ title, imageUrl, placeholderText, error }) => {
  return (
    <div className="w-full h-full flex flex-col">
      <h3 className="text-lg font-semibold mb-2 text-gray-300">{title}</h3>
      <div className="relative flex-grow w-full bg-gray-900/50 rounded-lg border-2 border-dashed border-gray-600 flex items-center justify-center p-4 min-h-[300px]">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={title}
            className="max-w-full max-h-full object-contain rounded-md"
          />
        ) : (
          <div className="text-center text-gray-500">
            {error ? (
              <div className="text-red-400 flex flex-col items-center gap-2">
                 <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <p>{error}</p>
              </div>
            ) : (
              <p>{placeholderText}</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default ImageDisplay;
