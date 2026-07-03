import { playTactileClick, playHoverTick, playMechanicalDial } from '../audio';
import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Send, Sparkles, Trash2, HelpCircle, Volume2, VolumeX, Menu, Mic, MicOff, Globe } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import { ChatMessage, NumerologyReport } from '../types';

interface ChatBotProps {
  report: NumerologyReport;
  messages: ChatMessage[];
  onSendMessage: (text: string, lang: string) => void;
  onClearChat: () => void;
  isLoading: boolean;
}

export default function ChatBot({ report, messages, onSendMessage, onClearChat, isLoading }: ChatBotProps) {
  const [inputText, setInputText] = useState('');
  const [isTtsEnabled, setIsTtsEnabled] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [language, setLanguage] = useState<'en-US' | 'hi-IN'>('en-US');
  const [isListening, setIsListening] = useState(false);
  const recognitionRef = useRef<any>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);
  const lastSpokenMsgId = useRef<string | null>(null);

  // Suggested questions based on their actual numbers
  const suggestions = [
    `Explain how my Life Path ${report.metrics.lifePath.number} and Expression ${report.metrics.expression.number} interact.`,
    `What are my primary Karmic Lessons, and how do I master them?`,
    `What does my Personal Year ${report.metrics.personalYear.number} mean for my career and love life?`,
    `How do my Soul Urge ${report.metrics.soulUrge.number} and Personality ${report.metrics.personality.number} compare?`
  ];

  
    useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (SpeechRecognition) {
        recognitionRef.current = new SpeechRecognition();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;
        
        let finalTranscript = '';
        
        recognitionRef.current.onresult = (event: any) => {
          let interimTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscript += event.results[i][0].transcript + ' ';
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }
          setInputText((prev) => (finalTranscript + interimTranscript).trim());
        };

        recognitionRef.current.onerror = (event: any) => {
          console.error("Speech recognition error", event.error);
          setIsListening(false);
        };

        recognitionRef.current.onend = () => {
          setIsListening(false);
        };
      }
    }
  }, []);

  useEffect(() => {
    if (recognitionRef.current) {
      recognitionRef.current.lang = language;
    }
  }, [language]);

  const toggleListening = () => {
    playMechanicalDial();
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
    } else {
      recognitionRef.current?.start();
      setIsListening(true);
    }
  };

  // Auto-scroll to the bottom of the chat on updates
  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
    
    // TTS Logic
    if (isTtsEnabled && messages.length > 0) {
      const lastMessage = messages[messages.length - 1];
      if (lastMessage.role === 'model' && lastMessage.id !== lastSpokenMsgId.current) {
        lastSpokenMsgId.current = lastMessage.id;
        
        if (window.speechSynthesis) {
          window.speechSynthesis.cancel();
          const utterance = new SpeechSynthesisUtterance(lastMessage.content);
          utterance.rate = 0.9;
          utterance.pitch = 0.9;
          utterance.lang = language;
          window.speechSynthesis.speak(utterance);
        }
      }
    }
  }, [messages, isLoading, isTtsEnabled, language]);

  const toggleTts = () => {
    setIsTtsEnabled((prev) => {
      const next = !prev;
      if (!next && window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim() || isLoading) return;
    
    onSendMessage(inputText.trim(), language);
    setInputText('');
  };

  const handleSuggestionClick = (suggestion: string) => {
    if (isLoading) return;
    onSendMessage(suggestion, language);
  };

  return (
    <div className="bg-dark-panel border border-dark-border h-[640px] flex flex-col overflow-hidden shadow-2xl relative" id="chatbot-container">
      {/* 1. Chat Header */}
      <div className="p-4 bg-dark-panel border-b border-dark-border flex justify-between items-center shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-500/5 rounded-full border border-blue-500/20 flex items-center justify-center animate-celestial-float">
            <Sparkles className="w-4 h-4 text-blue-500" />
          </div>
          <div>
            <h4 className="font-display text-xs font-bold text-blue-500 tracking-widest uppercase">
              The Life Audit Panel
            </h4>
            <p className="text-[10px] text-[#71717a] font-sans">
              Your Personal Numerology Discussion
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          
          <button onMouseEnter={() => playHoverTick()} onTouchMove={() => playHoverTick()}  
            onClick={() => setLanguage(lang => lang === 'en-US' ? 'hi-IN' : 'en-US')}
            className="p-1.5 hover:bg-dark-bg rounded-sm text-slate-600 hover:text-slate-400 transition-colors cursor-pointer flex items-center gap-1 text-[10px] font-mono uppercase tracking-widest font-bold mr-2"
            title="Toggle Language"
          >
            <Globe className="w-4 h-4" />
            {language === 'en-US' ? 'EN' : 'HI'}
          </button>
          <button onMouseEnter={() => playHoverTick()} onTouchMove={() => playHoverTick()}  
            onClick={toggleTts}
            className={`p-1.5 rounded-sm transition-colors cursor-pointer ${isTtsEnabled ? 'text-blue-500 bg-blue-500/10' : 'text-slate-600 hover:bg-dark-bg hover:text-slate-400'}`}
            title="Toggle Voice Oracle"
          >
            {isTtsEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          
          {messages.length > 0 && (
            <button onMouseEnter={() => playHoverTick()} onTouchMove={() => playHoverTick()}  
              onClick={onClearChat}
              className="p-1.5 hover:bg-dark-bg rounded-sm text-slate-600 hover:text-rose-400 transition-colors cursor-pointer"
              title="Clear conversation"
              id="btn-clear-chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden relative">
        {/* 2. Messages Box */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4" id="chat-messages-box">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-4">
              <HelpCircle className="w-10 h-10 text-slate-800 animate-pulse" />
              <div>
                <p className="font-display text-xs font-semibold text-blue-500 tracking-wider uppercase">
                  WELCOME TO YOUR LIFE AUDIT
                </p>
                <p className="text-[11px] text-[#71717a] font-sans max-w-xs mx-auto mt-1 leading-relaxed">
                  Hello! I am your personal Numerologist. Come on in, let's discuss your life, your goals, or anything you'd like to explore. Your blueprint is ready—what's on your mind today?
                </p>
              </div>
              {/* Suggested starters */}
              <div className="w-full max-w-sm pt-4 border-t border-dark-border space-y-2">
                <span className="text-[9px] uppercase tracking-widest text-[#525252] font-mono block mb-2">
                  Suggested Inquiries
                </span>
                {suggestions.map((s, idx) => (
                  <button onMouseEnter={() => playHoverTick()} onTouchMove={() => playHoverTick()}  
                    key={idx}
                    onClick={() => handleSuggestionClick(s)}
                    className="w-full text-left bg-[#171717] hover:bg-blue-500/5 border border-dark-border hover:border-blue-500/20 p-3 rounded-sm text-[11px] text-slate-400 hover:text-blue-500 transition-all cursor-pointer leading-normal block"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                return (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={msg.id}
                    className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}
                  >
                    <div className={`max-w-[85%] rounded-sm p-4 text-xs leading-relaxed ${
                      isUser 
                        ? 'bg-blue-500/20 text-black rounded-tr-none font-sans font-medium' 
                        : 'bg-dark-bg border border-dark-border text-slate-300 rounded-tl-none font-sans'
                    }`}>
                      {isUser ? (
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      ) : (
                        <div className="markdown-body space-y-2">
                          <ReactMarkdown
                            components={{
                              p: ({ children }) => <p className="mb-2 last:mb-0 leading-relaxed">{children}</p>,
                              ul: ({ children }) => <ul className="list-disc pl-4 mb-2 space-y-1">{children}</ul>,
                              ol: ({ children }) => <ol className="list-decimal pl-4 mb-2 space-y-1">{children}</ol>,
                              li: ({ children }) => <li className="leading-relaxed">{children}</li>,
                              h1: ({ children }) => <h1 className="font-display font-bold text-xs text-blue-500 mt-3 mb-1">{children}</h1>,
                              h2: ({ children }) => <h2 className="font-display font-bold text-xs text-blue-500 mt-2 mb-1">{children}</h2>,
                              h3: ({ children }) => <h3 className="font-display font-semibold text-xs text-blue-500/80 mt-2 mb-0.5">{children}</h3>,
                              strong: ({ children }) => <strong className="font-bold text-blue-500">{children}</strong>,
                              em: ({ children }) => <em className="italic text-slate-400">{children}</em>,
                            }}
                          >
                            {msg.content}
                          </ReactMarkdown>
                        </div>
                      )}
                      <span className={`block text-[8px] mt-1.5 ${isUser ? 'text-slate-800' : 'text-slate-600'} font-mono`}>
                        {msg.timestamp}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
              
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex justify-start"
                >
                  <div className="bg-dark-bg border border-dark-border text-slate-400 rounded-sm p-4 flex items-center gap-2 text-xs">
                    <div className="flex gap-1.5 items-center justify-center">
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                      <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                    </div>
                    <span className="font-display italic text-[11px] text-blue-500/60 tracking-wider">Consulting the cosmos...</span>
                  </div>
                </motion.div>
              )}
              <div ref={chatBottomRef} />
            </div>
          )}
        </div>

        
      </div>

      {/* 3. Input Form */}
      <form onSubmit={handleSubmit} className="p-3 bg-dark-panel border-t border-dark-border shrink-0">
        <div className="relative flex items-center gap-2">
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Ask about your karmic debt or vibrational sync..."
            className="flex-1 bg-[#171717] border border-dark-border focus:border-blue-500 rounded-sm py-3.5 pl-4 pr-12 text-white placeholder-[#404040] focus:outline-none transition-colors text-xs font-mono"
            disabled={isLoading}
            id="chatbot-input-field"
          />
          
          {recognitionRef.current && (
            <button onMouseEnter={() => playHoverTick()} onTouchMove={() => playHoverTick()}  
              type="button"
              onClick={toggleListening}
              className={`absolute right-12 top-1/2 -translate-y-1/2 p-2 transition-colors cursor-pointer rounded-sm border text-[10px] uppercase tracking-widest font-bold ${isListening ? 'bg-rose-500/10 text-rose-500 border-rose-500/20' : 'bg-dark-panel hover:bg-blue-500/10 text-slate-500 border-transparent hover:text-blue-500'}`}
              title="Voice Input"
            >
              {isListening ? <Mic className="w-3.5 h-3.5 animate-pulse" /> : <MicOff className="w-3.5 h-3.5" />}
            </button>
          )}
          <button onMouseEnter={() => playHoverTick()} onTouchMove={() => playHoverTick()}  
            type="submit"
            disabled={!inputText.trim() || isLoading}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-dark-panel hover:bg-blue-500/10 text-blue-500 disabled:text-slate-700 transition-colors cursor-pointer rounded-sm border border-blue-500/20 text-[10px] uppercase tracking-widest font-bold"
            id="chatbot-send-button"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </div>
      </form>
    </div>
  );
}
