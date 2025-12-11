import React, { useState, useEffect, useRef } from 'react';
import Header from './components/Header';
import ChatInput from './components/ChatInput';
import ChatMessageBubble from './components/ChatMessageBubble';
import Sidebar from './components/Sidebar';
import QuickActions from './components/QuickActions';
import ApiKeyModal from './components/ApiKeyModal';
import { ChatMessage, Sender } from './types';
import { WELCOME_MESSAGE } from './constants';
import { sendMessageToGemini } from './services/geminiService';
import { Content } from '@google/genai';

// --- Internal Component: Module View (Untuk halaman selain Dashboard) ---
interface ModuleViewProps {
  title: string;
  onAction: (prompt: string) => void;
}

const ModuleView: React.FC<ModuleViewProps> = ({ title, onAction }) => {
  // Mock data atau saran aksi berdasarkan modul
  const getSuggestions = (moduleName: string) => {
    switch (moduleName) {
      case 'Pendaftaran Pasien':
        return [
          { label: 'Daftar Pasien Baru', prompt: 'Saya ingin mendaftarkan pasien baru, tolong pandu saya.' },
          { label: 'Cari Data Pasien', prompt: 'Cari data pasien dengan nama [Nama Pasien].' },
          { label: 'Cek Status Rawat', prompt: 'Cek status rawat inap untuk pasien [Nama/RM].' }
        ];
      case 'Jadwal Medis':
        return [
          { label: 'Lihat Jadwal Hari Ini', prompt: 'Tampilkan jadwal dokter untuk hari ini.' },
          { label: 'Buat Janji Temu', prompt: 'Saya ingin membuat janji temu dengan Dokter Spesialis.' },
          { label: 'Cek Ketersediaan Kamar', prompt: 'Apakah ada kamar VIP yang kosong saat ini?' }
        ];
      case 'Rekam Medis':
        return [
          { label: 'Riwayat Medis Terakhir', prompt: 'Tampilkan ringkasan riwayat medis pasien [Nama].' },
          { label: 'Update Catatan', prompt: 'Saya ingin menambahkan catatan perkembangan pasien.' }
        ];
      case 'Keuangan & Aset':
        return [
          { label: 'Cek Tagihan Pasien', prompt: 'Cek total tagihan untuk pasien [Nama].' },
          { label: 'Laporan Aset', prompt: 'Buatkan ringkasan laporan aset alat medis.' },
          { label: 'Klaim Asuransi', prompt: 'Bagaimana prosedur klaim asuransi BPJS?' }
        ];
      default:
        return [];
    }
  };

  const suggestions = getSuggestions(title);

  return (
    <div className="flex-1 p-8 bg-gray-50 flex flex-col items-center justify-center animate-fade-in">
      <div className="bg-white p-8 rounded-2xl shadow-sm border border-gray-100 max-w-2xl w-full text-center">
        <div className="w-20 h-20 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-sm">
           <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
             <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
           </svg>
        </div>
        
        <h2 className="text-3xl font-bold text-gray-800 mb-3">{title}</h2>
        <p className="text-gray-500 mb-8 max-w-md mx-auto">
          Modul ini dikelola secara terpusat oleh AI Orchestrator. Silakan pilih aksi di bawah ini untuk memerintahkan Agen AI mengerjakan tugas terkait.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left">
          {suggestions.map((item, idx) => (
            <button
              key={idx}
              onClick={() => onAction(item.prompt)}
              className="p-4 rounded-xl border border-gray-200 hover:border-indigo-300 hover:bg-indigo-50 hover:shadow-md transition-all group"
            >
              <div className="flex justify-between items-center mb-1">
                <span className="font-semibold text-gray-700 group-hover:text-indigo-700">{item.label}</span>
                <svg className="w-4 h-4 text-gray-400 group-hover:text-indigo-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                   <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </div>
              <p className="text-xs text-gray-500 line-clamp-1">"{item.prompt}"</p>
            </button>
          ))}
        </div>
      </div>
      
      <div className="mt-8 text-xs text-gray-400">
        RS-AI Orchestrator System v1.0
      </div>
    </div>
  );
};


const App: React.FC = () => {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState<Content[]>([]);
  const [activeModule, setActiveModule] = useState('Dashboard');
  const [apiKey, setApiKey] = useState<string>('');
  const [showKeyModal, setShowKeyModal] = useState(false);
  
  const bottomRef = useRef<HTMLDivElement>(null);

  // Initialize: Check for API Key in Env or LocalStorage
  useEffect(() => {
    // 1. Try Process Env (Build time / Netlify Env)
    let envKey = '';
    try {
        if (typeof process !== 'undefined' && process.env?.API_KEY) {
            envKey = process.env.API_KEY;
        }
    } catch (e) {}

    // 2. Try Local Storage (Runtime User Input)
    const storedKey = localStorage.getItem('GEMINI_API_KEY');

    if (envKey) {
        setApiKey(envKey);
    } else if (storedKey) {
        setApiKey(storedKey);
    } else {
        // If neither exists, prompt user
        setShowKeyModal(true);
    }

    setMessages([
      {
        id: 'welcome',
        sender: Sender.BOT,
        text: WELCOME_MESSAGE,
        timestamp: new Date(),
      },
    ]);
  }, []);

  const handleSaveApiKey = (key: string) => {
      localStorage.setItem('GEMINI_API_KEY', key);
      setApiKey(key);
      setShowKeyModal(false);
  };

  // Auto-scroll to bottom only when in Dashboard
  useEffect(() => {
    if (messages.length > 1 && activeModule === 'Dashboard') {
      bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, activeModule]);

  const handleSendMessage = async (text: string) => {
    // Ensure we switch to Dashboard if sending a message from another module
    if (activeModule !== 'Dashboard') {
        setActiveModule('Dashboard');
    }

    // Add user message to UI
    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      sender: Sender.USER,
      text: text,
      timestamp: new Date(),
    };
    setMessages((prev) => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // Callback to visualize tool usage
      const handleToolExecution = (name: string, args: any) => {
        setMessages((prev) => [
          ...prev,
          {
            id: Date.now().toString() + '-tool',
            sender: Sender.SYSTEM,
            text: `Routing request to: ${name}`,
            timestamp: new Date(),
            isToolLog: true,
            toolName: name,
            toolArgs: args,
          },
        ]);
      };

      // Pass apiKey explicitly
      const result = await sendMessageToGemini(apiKey, chatHistory, text, handleToolExecution);

      // Add bot response
      const botMsg: ChatMessage = {
        id: (Date.now() + 1).toString(),
        sender: Sender.BOT,
        text: result.text,
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, botMsg]);

      // Update context history properly
      const newHistory: Content[] = [
          ...chatHistory, 
          { role: 'user', parts: [{ text }] },
          { role: 'model', parts: [{ text: result.text }] }
      ];
      setChatHistory(newHistory);

    } catch (error) {
      console.error(error);
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now().toString(),
          sender: Sender.BOT,
          text: "Maaf, terjadi kesalahan pada sistem. Pastikan API Key valid atau coba lagi nanti.",
          timestamp: new Date(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleModuleAction = (prompt: string) => {
      // Switch back to dashboard and execute prompt
      setActiveModule('Dashboard');
      // Small delay to allow render update
      setTimeout(() => {
        handleSendMessage(prompt);
      }, 100);
  };

  return (
    <div className="flex h-screen bg-gray-50 overflow-hidden font-sans">
      {/* API Key Modal if needed */}
      {showKeyModal && <ApiKeyModal onSave={handleSaveApiKey} />}

      {/* Sidebar Navigation */}
      <Sidebar activeModule={activeModule} setActiveModule={setActiveModule} />

      <div className="flex-1 flex flex-col min-w-0">
        <Header title={activeModule} />
        
        <main className="flex-1 flex flex-col relative overflow-hidden">
          
          {/* CONDITIONAL RENDERING BASED ON ACTIVE MODULE */}
          
          {activeModule === 'Dashboard' ? (
            <>
              {/* --- DASHBOARD (CHAT INTERFACE) --- */}
              <div className="flex-1 overflow-y-auto p-4 md:p-8 scrollbar-hide">
                <div className="max-w-5xl mx-auto w-full">
                  
                  {/* Chat Area */}
                  <div className="space-y-6">
                    {messages.map((msg) => (
                      <ChatMessageBubble key={msg.id} message={msg} />
                    ))}
                    
                    {isLoading && !messages[messages.length - 1]?.isToolLog && (
                       <div className="flex justify-start animate-pulse">
                          <div className="bg-white border border-gray-100 rounded-2xl rounded-bl-none px-5 py-3 text-sm text-gray-500 shadow-sm flex items-center gap-2">
                             <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce"></div>
                             <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-75"></div>
                             <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce delay-150"></div>
                             <span className="ml-2">Sedang memproses...</span>
                          </div>
                       </div>
                    )}
                    <div ref={bottomRef} />
                  </div>

                  {/* Show Quick Actions only if conversation hasn't really started */}
                  {messages.length <= 1 && !isLoading && (
                    <div className="mt-8 md:mt-12 animate-fade-in-up">
                      <QuickActions onAction={handleSendMessage} />
                    </div>
                  )}
                </div>
              </div>
              
              <div className="p-4 md:p-6 bg-gradient-to-t from-gray-50 via-gray-50 to-transparent">
                 <div className="max-w-5xl mx-auto w-full">
                    <ChatInput onSend={handleSendMessage} isLoading={isLoading} />
                 </div>
              </div>
            </>
          ) : (
            // --- OTHER MODULES (PLACEHOLDER VIEWS) ---
            <ModuleView title={activeModule} onAction={handleModuleAction} />
          )}

        </main>
      </div>
    </div>
  );
};

export default App;