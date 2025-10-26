import React from 'react';

interface HeaderProps {
    title: string;
    language: 'en' | 'ar';
    onLanguageChange: (lang: 'en' | 'ar') => void;
}

const Header: React.FC<HeaderProps> = ({ title, language, onLanguageChange }) => {
  return (
    <header className="bg-gray-900/80 backdrop-blur-sm border-b border-gray-700 sticky top-0 z-10">
      <div className="container mx-auto px-4 sm:px-6 md:px-8 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8 text-cyan-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            <h1 className="text-2xl sm:text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-teal-500">
             {title}
            </h1>
        </div>

        <div className="relative">
          <select
            value={language}
            onChange={(e) => onLanguageChange(e.target.value as 'en' | 'ar')}
            className="bg-gray-700 border-2 border-gray-600 rounded-lg text-white py-2 px-4 focus:ring-2 focus:ring-cyan-500 focus:outline-none appearance-none"
          >
            <option value="en">English</option>
            <option value="ar">العربية</option>
          </select>
        </div>
      </div>
    </header>
  );
};

export default Header;