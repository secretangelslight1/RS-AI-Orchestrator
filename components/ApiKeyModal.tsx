import React, { useState } from 'react';

interface Props {
  onSave: (key: string) => void;
}

const ApiKeyModal: React.FC<Props> = ({ onSave }) => {
  const [inputKey, setInputKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (inputKey.trim().length > 10) {
      onSave(inputKey.trim());
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full p-6 md:p-8 transform transition-all scale-100">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-800">Setup API Key</h2>
          <p className="text-gray-500 mt-2 text-sm">
            Untuk menjalankan demo Agen Rumah Sakit ini, silakan masukkan <strong>Google Gemini API Key</strong> Anda.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="apiKey" className="block text-sm font-medium text-gray-700 mb-1">
              API Key (Mulai dengan AIza...)
            </label>
            <input
              type="password"
              id="apiKey"
              value={inputKey}
              onChange={(e) => setInputKey(e.target.value)}
              className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
              placeholder="Paste API Key Anda di sini..."
              required
            />
          </div>
          
          <button
            type="submit"
            disabled={inputKey.length < 10}
            className={`w-full py-3 px-4 rounded-lg font-semibold text-white transition-all ${
              inputKey.length >= 10 
                ? 'bg-indigo-600 hover:bg-indigo-700 shadow-lg hover:shadow-indigo-500/30' 
                : 'bg-gray-300 cursor-not-allowed'
            }`}
          >
            Mulai Aplikasi
          </button>
        </form>

        <div className="mt-6 text-center">
          <a 
            href="https://aistudio.google.com/app/apikey" 
            target="_blank" 
            rel="noopener noreferrer"
            className="text-xs text-indigo-600 hover:text-indigo-800 hover:underline"
          >
            Belum punya key? Dapatkan di Google AI Studio &rarr;
          </a>
        </div>
      </div>
    </div>
  );
};

export default ApiKeyModal;