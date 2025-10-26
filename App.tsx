import React, { useState, useCallback } from 'react';
import { editImageWithPrompt, mergeImagesWithPrompt } from './services/geminiService';
import Header from './components/Header';
import ImageUploader from './components/ImageUploader';
import ImageDisplay from './components/ImageDisplay';
import PromptControls from './components/PromptControls';
import Loader from './components/Loader';
import { ImageFile } from './types';
import { translations } from './translations';

const WATERMARK_TEXT = 'ابوصالح اليافعي.';

/**
 * Adds a watermark to an image using the Canvas API.
 * @param imageUrl The data URL of the image to watermark.
 * @param text The watermark text.
 * @returns A promise that resolves with the data URL of the watermarked image.
 */
async function addWatermarkToImage(imageUrl: string, text: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        return reject(new Error('Could not get canvas context'));
      }

      // Draw original image
      ctx.drawImage(img, 0, 0);

      // Prepare text styling
      ctx.font = `bold ${Math.max(24, canvas.width / 40)}px Arial`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.6)';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      
      // Draw watermark
      ctx.fillText(text, canvas.width - 15, canvas.height - 15);

      resolve(canvas.toDataURL());
    };
    img.onerror = (err) => {
      reject(err);
    };
    img.src = imageUrl;
  });
}

const App: React.FC = () => {
  const [originalImage, setOriginalImage] = useState<ImageFile | null>(null);
  const [originalImage2, setOriginalImage2] = useState<ImageFile | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [language, setLanguage] = useState<'en' | 'ar'>('en');

  const t = translations[language];

  const clearResults = () => {
    setEditedImage(null);
    setError(null);
  }

  const handleImageChange = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalImage({
        file: file,
        dataUrl: reader.result as string,
      });
      clearResults();
    };
    reader.readAsDataURL(file);
  };
  
  const handleImageChange2 = (file: File) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      setOriginalImage2({
        file: file,
        dataUrl: reader.result as string,
      });
      clearResults();
    };
    reader.readAsDataURL(file);
  };

  const handleEditSubmit = useCallback(async () => {
    if (!originalImage) {
      setError(t.errorUploadImage);
      return;
    }

    setIsLoading(true);
    clearResults();

    try {
      const match = originalImage.dataUrl.match(/^data:(.*);base64,(.*)$/);
      if (!match) {
        throw new Error('Invalid image format.');
      }
      const [, mimeType, base64Data] = match;
      
      const newImageBase64 = await editImageWithPrompt(base64Data, mimeType, prompt);
      const watermarkedImage = await addWatermarkToImage(`data:${mimeType};base64,${newImageBase64}`, WATERMARK_TEXT);
      setEditedImage(watermarkedImage);

    } catch (err) {
      console.error(err);
      setError(t.errorEdit);
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, prompt, t]);

  const handleMergeSubmit = useCallback(async () => {
    if (!originalImage || !originalImage2) {
      setError(t.errorUploadBothImages);
      return;
    }

    setIsLoading(true);
    clearResults();

    try {
      const match1 = originalImage.dataUrl.match(/^data:(.*);base64,(.*)$/);
      const match2 = originalImage2.dataUrl.match(/^data:(.*);base64,(.*)$/);

      if (!match1 || !match2) {
        throw new Error('Invalid image format.');
      }
      const [, mimeType1, base64Data1] = match1;
      const [, mimeType2, base64Data2] = match2;
      
      const newImageBase64 = await mergeImagesWithPrompt(base64Data1, mimeType1, base64Data2, mimeType2, prompt);
      const watermarkedImage = await addWatermarkToImage(`data:${mimeType1};base64,${newImageBase64}`, WATERMARK_TEXT);
      setEditedImage(watermarkedImage);

    } catch (err) {
      console.error(err);
      setError(t.errorMerge);
    } finally {
      setIsLoading(false);
    }
  }, [originalImage, originalImage2, prompt, t]);
  
  const handleDownload = () => {
    if (!editedImage || !originalImage) return;

    const link = document.createElement('a');
    link.href = editedImage;
    const extension = originalImage.file.type.split('/')[1] || 'png';
    link.download = `al-yafei-ai-edit.${extension}`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-900 text-gray-100 font-sans" dir={language === 'ar' ? 'rtl' : 'ltr'}>
      <Header 
        title={t.headerTitle}
        language={language}
        onLanguageChange={setLanguage}
      />
      <main className="flex-grow p-4 sm:p-6 md:p-8">
        <div className="container mx-auto max-w-7xl">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Left Column: Upload and Original Image */}
            <div className="flex flex-col gap-6 bg-gray-800/50 p-6 rounded-2xl border border-gray-700 shadow-lg">
              <h2 className="text-2xl font-bold text-cyan-400">{t.inputImagesTitle}</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Image 1 */}
                <div className="flex flex-col gap-4">
                  <ImageUploader onImageChange={handleImageChange} label={t.chooseImage1} />
                  <div className="mt-2 flex-grow">
                    <ImageDisplay
                      title={t.image1Title}
                      imageUrl={originalImage?.dataUrl ?? null}
                      placeholderText={t.uploadPlaceholder1}
                    />
                  </div>
                </div>
                {/* Image 2 */}
                <div className="flex flex-col gap-4">
                  <ImageUploader onImageChange={handleImageChange2} label={t.chooseImage2} />
                  <div className="mt-2 flex-grow">
                    <ImageDisplay
                      title={t.image2Title}
                      imageUrl={originalImage2?.dataUrl ?? null}
                      placeholderText={t.uploadPlaceholder2}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Prompt and Edited Image */}
            <div className="flex flex-col gap-6 bg-gray-800/50 p-6 rounded-2xl border border-gray-700 shadow-lg">
              <h2 className="text-2xl font-bold text-cyan-400">{t.controlsTitle}</h2>
              <PromptControls
                prompt={prompt}
                onPromptChange={setPrompt}
                isDisabled={!originalImage}
                placeholder={t.promptPlaceholder}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                 <button
                  onClick={handleEditSubmit}
                  disabled={isLoading || !originalImage}
                  className="w-full bg-teal-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-teal-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-teal-500 transition-all duration-200 ease-in-out disabled:bg-gray-600 disabled:cursor-not-allowed disabled:transform-none transform hover:scale-105"
                >
                  {t.editButton}
                </button>
                <button
                  onClick={handleMergeSubmit}
                  disabled={isLoading || !originalImage || !originalImage2}
                  className="w-full bg-purple-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-purple-500 transition-all duration-200 ease-in-out disabled:bg-gray-600 disabled:cursor-not-allowed disabled:transform-none transform hover:scale-105"
                >
                  {t.mergeButton}
                </button>
              </div>
              <div className="mt-4 flex-grow relative min-h-[300px]">
                {isLoading ? (
                  <div className="absolute inset-0 flex items-center justify-center bg-gray-800/50 rounded-lg">
                    <Loader message={t.loadingMessage} />
                  </div>
                ) : (
                  <ImageDisplay
                    title={t.resultTitle}
                    imageUrl={editedImage}
                    placeholderText={t.resultPlaceholder}
                    error={error}
                  />
                )}
              </div>
              {editedImage && !isLoading && (
                <button
                  onClick={handleDownload}
                  className="mt-4 w-full bg-indigo-600 text-white font-semibold py-3 px-4 rounded-lg hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-gray-900 focus:ring-indigo-500 transition-all duration-200 ease-in-out transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  <span>{t.downloadImageButton}</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
      <footer className="text-center p-4 text-gray-500 text-sm">
        <p>{t.footerText}</p>
      </footer>
    </div>
  );
};

export default App;