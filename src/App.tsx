import { initAudio, playTactileClick, playHoverTick } from './audio';
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sparkles, Compass, Moon, Sun, AlertCircle, HelpCircle } from 'lucide-react';
import IntakeForm from './components/IntakeForm';
import ReportView from './components/ReportView';
import ChatBot from './components/ChatBot';
import DailyAffirmation from './components/DailyAffirmation';
import { generateNumerologyReport } from './numerologyEngine';
import { NumerologyInput, NumerologyReport, ChatMessage } from './types';
import { Download, Upload, Printer, X } from 'lucide-react';

export default function App() {
  React.useEffect(() => {
    const handleFirstInteraction = () => {
      initAudio();
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('touchstart', handleFirstInteraction);
    };
    document.addEventListener('click', handleFirstInteraction);
    document.addEventListener('touchstart', handleFirstInteraction);
    return () => {
      document.removeEventListener('click', handleFirstInteraction);
      document.removeEventListener('touchstart', handleFirstInteraction);
    };
  }, []);
  const [report, setReport] = useState<NumerologyReport | null>(null);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [chatSessions, setChatSessions] = useState<{id: string, date: string, messages: ChatMessage[]}[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'error' | 'success'} | null>(null);

  // Auto-hide toast
  React.useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => setToast(null), 5000);
      return () => clearTimeout(timer);
    }
  }, [toast]);


  const handleExportJSON = () => {
    if (!report) return;
    const data = {
      input: report.input,
      chatHistory,
      chatSessions
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `numerology_profile_${report.input.fullName.replace(/\s+/g, '_')}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  

  const handlePrintPDF = () => {
    window.print();
  };

  const [dailyTransit, setDailyTransit] = useState('');
  const [isTransitLoading, setIsTransitLoading] = useState(false);

  useEffect(() => {
    if (report && !dailyTransit && !isTransitLoading) {
      setIsTransitLoading(true);
      fetch('/api/numerology/daily-forecast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ report })
      }).then(res => res.json()).then(data => {
        if (data.forecast) setDailyTransit(data.forecast);
      }).catch((err) => setToast({ message: 'Cosmic interference detected: Unable to fetch daily transit.', type: 'error' }))
      .finally(() => setIsTransitLoading(false));
    }
  }, [report, dailyTransit, isTransitLoading]);

  // 1. Load cached numerology profiles on startup
  useEffect(() => {
    const savedInput = localStorage.getItem('numerology_input');
    if (savedInput) {
      try {
        const parsed = JSON.parse(savedInput) as NumerologyInput;
        // Regenerate the report from saved inputs
        const rep = generateNumerologyReport(parsed.fullName, parsed.dateOfBirth, parsed.timeOfBirth, parsed.placeOfBirth, parsed.phoneNumber);
        setReport(rep);
        
        // Restore saved chat history
        const savedChat = localStorage.getItem('numerology_chat');
        if (savedChat) {
          setChatHistory(JSON.parse(savedChat));
        }

        // Restore chat sessions
        const savedSessions = localStorage.getItem('numerology_sessions');
        if (savedSessions) {
          setChatSessions(JSON.parse(savedSessions));
        }
      } catch (err) {
        console.error('Failed to load saved profile:', err);
      }
    }
  }, []);

  // 2. Handle core numerology calculation
  const handleIntakeSubmit = (input: NumerologyInput) => {
    setIsLoading(true);
    setToast(null);
    
    // Simulate celestial computation time (1.2 seconds of cosmic loader)
    setTimeout(() => {
      try {
        const rep = generateNumerologyReport(input.fullName, input.dateOfBirth, input.timeOfBirth, input.placeOfBirth, input.phoneNumber);
        setReport(rep);
        
        // Cache input details
        localStorage.setItem('numerology_input', JSON.stringify(input));
        
        // Clear old chat for new profile
        setChatHistory([]);
        localStorage.removeItem('numerology_chat');
      } catch (err: any) {
        setToast({ message: err.message || 'Celestial mechanics failed. Please re-enter.', type: 'error' });
      } finally {
        setIsLoading(false);
      }
    }, 1200);
  };

  // 3. Handle sending message to Aetheria chatbot
  const handleSendMessage = async (text: string, lang: string = 'en-US') => {
    if (!report || isChatLoading) return;

    const userMsg: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    const updatedHistory = [...chatHistory, userMsg];
    setChatHistory(updatedHistory);
    localStorage.setItem('numerology_chat', JSON.stringify(updatedHistory));
    setIsChatLoading(true);

    try {
      const response = await fetch('/api/numerology/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          language: lang,
          report: report,
          messages: chatHistory,
          userMessage: text,
        }),
      });

      if (!response.ok) {
        throw new Error('Cosmic channels are noisy right now.');
      }

      const data = await response.json();
      
      const botMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'model',
        content: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      const finalHistory = [...updatedHistory, botMsg];
      setChatHistory(finalHistory);
      localStorage.setItem('numerology_chat', JSON.stringify(finalHistory));
    } catch (err: any) {
      const errorMsg: ChatMessage = {
        id: crypto.randomUUID(),
        role: 'model',
        content: `My channels are currently clouded by cosmic debris: "${err.message || 'Network Disruption'}". Let us retry shortly, my dear seeker.`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setChatHistory([...updatedHistory, errorMsg]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // 4. Handle clearing profile & state
  const handleReset = () => {
    setReport(null);
    setChatHistory([]);
    localStorage.removeItem('numerology_input');
    localStorage.removeItem('numerology_chat');
    setToast(null);
  };

  const handleClearChat = () => {
    setChatHistory([]);
    localStorage.removeItem('numerology_chat');
  };

  const handleSaveSession = () => {
    if (chatHistory.length === 0) return;
    const newSession = {
      id: crypto.randomUUID(),
      date: new Date().toLocaleString(),
      messages: [...chatHistory]
    };
    const updatedSessions = [newSession, ...chatSessions];
    setChatSessions(updatedSessions);
    localStorage.setItem('numerology_sessions', JSON.stringify(updatedSessions));
    setChatHistory([]);
    localStorage.removeItem('numerology_chat');
  };

  const handleRestoreSession = (id: string) => {
    const session = chatSessions.find((s) => s.id === id);
    if (session) {
      setChatHistory(session.messages);
      localStorage.setItem('numerology_chat', JSON.stringify(session.messages));
    }
  };

  return (
    <div className="min-h-screen bg-dark-bg text-slate-300 flex flex-col selection:bg-gold-accent/20 selection:text-gold-accent" id="app-root">
      {/* Background subtle celestial ambient aura */}
      <div className="absolute top-0 left-0 w-full h-[600px] overflow-hidden pointer-events-none select-none">
        <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gold-accent/5 rounded-full blur-[140px]"></div>
      </div>

      {/* 1. Sophisticated Dark Top Navigation Rail */}
      <header className="h-16 border-b border-dark-border flex items-center justify-between px-6 sm:px-8 bg-dark-panel sticky top-0 z-50 shrink-0">
        <div className="max-w-7xl mx-auto w-full flex items-center justify-between">
          
          <div className="flex items-center gap-4 text-[10px] uppercase font-mono tracking-tighter text-slate-400">
            {report && (
              <>
                <button onMouseEnter={() => playHoverTick()} onTouchMove={() => playHoverTick()}  onClick={handlePrintPDF} className="hover:text-gold-accent transition-colors flex items-center gap-1" title="Print to PDF">
                  <Printer className="w-3 h-3" /> <span className="hidden sm:inline">Print Report</span>
                </button>
                
              </>
            )}
            
            <div className="flex items-center gap-1 ml-2">
              <div className="h-2 w-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981]"></div>
              <span className="hidden sm:inline">Core-9 Engine Active</span>
            </div>
          </div>

        </div>
      </header>

      {/* 2. Main content block */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8 relative z-10">
        <AnimatePresence mode="wait">
          {isLoading ? (
            /* Loading State */
            <motion.div
              key="loader"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="h-[60vh] flex flex-col items-center justify-center text-center space-y-6"
              id="cosmic-loading-indicator"
            >
              <div className="relative flex items-center justify-center">
                <div className="w-16 h-16 border-t-2 border-b-2 border-gold-accent rounded-full animate-spin"></div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-gold-dark to-gold-accent flex items-center justify-center absolute text-xs text-black font-bold font-display">
                  Ω
                </div>
              </div>
              <div className="space-y-2">
                <h3 className="font-display font-medium text-gold-accent text-lg uppercase tracking-wider">
                  Mapping Cosmic Alignment
                </h3>
                <p className="text-[10px] text-slate-500 font-mono uppercase tracking-widest animate-pulse max-w-sm">
                  Reducing numerical letter values... compiling personal year cycle... opening channel to oracle Aetheria.
                </p>
              </div>
            </motion.div>
          ) : !report ? (
            /* Intake Form View */
            <motion.div
              key="intake"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="py-10"
            >
              
              <IntakeForm onSubmit={handleIntakeSubmit} isLoading={isLoading} />
            </motion.div>
          ) : (
            /* Complete Full-Stack Dashboard Grid */
            <motion.div
              key="dashboard"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              id="dashboard-root"
            >
              {/* Daily Affirmation & Celestial Transit */}
              <div className="lg:col-span-12 space-y-6">
                <DailyAffirmation 
                  personalYear={report.metrics.personalYear.number} 
                  personalDay={report.metrics.personalDay.number} 
                />
                
                <div className="bg-blue-950/20 border border-blue-900/50 p-6 rounded-sm relative overflow-hidden text-left flex flex-col md:flex-row gap-6 items-center print:hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl -translate-y-1/2 translate-x-1/2"></div>
                  <div className="flex-1">
                     <h3 className="text-xs uppercase font-bold text-blue-400 tracking-widest font-display mb-2 flex items-center gap-2">
                       <Moon className="w-4 h-4 text-blue-400" />
                       Daily Celestial Transit
                     </h3>
                     {isTransitLoading ? (
                       <div className="text-sm text-blue-300/60 font-sans animate-pulse">Consulting the oracles for today's planetary and numerological alignment...</div>
                     ) : (
                       <p className="text-sm text-blue-200/90 font-sans leading-relaxed">
                         {dailyTransit || "The cosmos are quietly integrating your energies today."}
                       </p>
                     )}
                  </div>
                </div>
              </div>

              {/* Left Side: Detailed report components (8 columns) */}
              <div className="lg:col-span-8 space-y-8 overflow-y-auto">
                <ReportView report={report} onReset={handleReset} />
              </div>

              {/* Right Side: Consultation chat interface (4 columns) */}
              <div className="lg:col-span-4 lg:sticky lg:top-24 space-y-4">
                <div className="bg-[#121212]/80 border-l-4 border-gold-accent p-4 rounded-sm text-left">
                  <span className="text-[10px] uppercase font-bold text-gold-accent tracking-widest font-display block mb-1">
                    Direct Spiritual Portal
                  </span>
                  <p className="text-[11px] text-slate-400 font-sans leading-relaxed">
                    Consult your Numerologist AI below. Your calculated blueprint is fully loaded within the model's focus fields to resolve your inquiries with 100% precision.
                  </p>
                </div>
                <ChatBot
                  report={report}
                  messages={chatHistory}
                  onSendMessage={handleSendMessage}
                  onClearChat={handleClearChat}
                  isLoading={isChatLoading}
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* 3. Global Footer */}
      <footer className="h-10 bg-dark-panel border-t border-dark-border flex items-center justify-between px-6 text-[9px] uppercase tracking-[0.2em] text-[#525252] shrink-0">
        <span>Pythagorean Methodology Standard v4.2.1</span>
        <span className="hidden sm:inline">© 2026 Aetheric Intelligence Collective</span>
        <span>Encryption Key: 1.6180339</span>
      </footer>
    </div>
  );
}
