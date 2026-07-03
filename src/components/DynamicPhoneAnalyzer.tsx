import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Phone, Type, Calculator } from 'lucide-react';
import { playTactileClick, playHoverTick } from '../audio';

interface Props {
  initialPhone?: string;
  lifePathNumber: number;
  rootNumber: number;
}

export default function DynamicPhoneAnalyzer({ initialPhone, lifePathNumber, rootNumber }: Props) {
  const [phoneNumber, setPhoneNumber] = useState(initialPhone || '');

  const calculateVibration = (input: string) => {
    const digits = input.replace(/\D/g, '');
    let sum = 0;
    for (const char of digits) {
      sum += parseInt(char, 10);
    }
    if (sum === 0) return null;
    
    let current = sum;
    while (current > 9 && current !== 11 && current !== 22 && current !== 33) {
      current = current.toString().split('').reduce((acc, digit) => acc + parseInt(digit, 10), 0);
    }
    return current;
  };

  const vibration = calculateVibration(phoneNumber);

  const getPhoneInsight = (v: number) => {
    switch (v) {
      case 1: return "Independent and direct. Great for leadership and initiating action, but can come off as aggressive.";
      case 2: return "Diplomatic and cooperative. Excellent for counselors, partnerships, and receptive listening.";
      case 3: return "Creative and highly social. Perfect for sales, entertainment, and networking. May attract scattered conversations.";
      case 4: return "Stable, practical, and grounded. Ideal for builders, contractors, and traditional businesses.";
      case 5: return "Dynamic, restless, and adventurous. Attracts travel, change, and varied communications. Good for marketing.";
      case 6: return "Nurturing, family-oriented, and responsible. A wonderful number for home-based businesses or caretaking.";
      case 7: return "Analytical, spiritual, and private. Excellent for researchers and mystics. May not ring as often as others.";
      case 8: return "Powerful, authoritative, and abundant. The ultimate business number for executive authority and financial dealings.";
      case 9: return "Humanitarian, compassionate, and global. Great for non-profits or international communications.";
      case 11: return "Highly intuitive and inspiring. A master number that attracts spiritually charged communications.";
      case 22: return "The master builder. Excellent for large-scale projects, international trade, and major influence.";
      case 33: return "The master teacher. Attracts people seeking profound guidance and unconditional love.";
      default: return "A unique telephonic resonance.";
    }
  };

  const getCompatibility = (v: number, lp: number) => {
    if (v === lp) return 100;
    if ((v % 2 === 0 && lp % 2 === 0) || (v % 2 !== 0 && lp % 2 !== 0)) return 80;
    if ((v === 8 && lp === 4) || (v === 4 && lp === 8)) return 75;
    return 60;
  };

  return (
    <div className="glass-panel p-8 rounded-2xl">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
        <h4 className="text-xs uppercase font-bold text-slate-300 tracking-wider font-serif flex items-center gap-2">
          <Type className="w-4 h-4 text-blue-500" />
          Interactive Phone Vibration
        </h4>
      </div>

      <div className="mb-6">
        <div className="relative max-w-md">
          <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500">
            <Phone className="w-4 h-4" />
          </span>
          <input
            type="text"
            value={phoneNumber}
            onChange={(e) => setPhoneNumber(e.target.value)}
            placeholder="Enter phone number to analyze..."
            className="w-full bg-[#171717]/80 backdrop-blur-md border border-dark-border focus:border-blue-500/50 rounded-xl py-3 pl-12 pr-4 text-[#f5f5f7] placeholder-[#404040] focus:outline-none transition-colors text-sm font-mono shadow-inner"
          />
        </div>
      </div>

      {vibration !== null ? (
        <div className="flex flex-col md:flex-row gap-6 items-center md:items-start">
          <div className="w-24 h-24 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center shrink-0 shadow-[0_0_20px_rgba(16,185,129,0.1)]">
            <span className="text-4xl font-serif text-emerald-400">{vibration}</span>
          </div>
          <div className="flex-1">
            <p className="text-sm text-zinc-300 font-sans leading-relaxed mb-4">{getPhoneInsight(vibration)}</p>
            <div className="bg-black/30 p-4 rounded-xl border border-white/5">
              
              <div className="flex items-center gap-2 mb-2">
                <span className="text-[10px] uppercase tracking-widest text-zinc-500 font-bold block">Vibrational Compatibility</span>
                {getCompatibility(vibration, rootNumber) >= 80 ? (
                  <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">Very Lucky</span>
                ) : getCompatibility(vibration, rootNumber) >= 60 ? (
                  <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-blue-500/20 text-blue-400 border border-blue-500/30">Neutral / Balanced</span>
                ) : (
                  <span className="text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">Needs Alignment</span>
                )}
              </div>

              <p className="text-sm text-slate-400 font-serif italic mb-2">
                This number has a {getCompatibility(vibration, rootNumber)}% synergy with your Life Path ({lifePathNumber}).
              </p>
              {getCompatibility(vibration, rootNumber) < 80 && (
                <p className="text-xs text-blue-400/80 font-sans mt-2">
                  <strong>Suggestion:</strong> If you use this number for business, consider adding a contact name suffix or a small sticker on your phone case with a number that bridges the gap (e.g., adding {lifePathNumber > vibration ? lifePathNumber - vibration : lifePathNumber + 9 - vibration} to the total vibration) to align it perfectly.
                </p>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="p-4 bg-black/20 rounded-xl border border-dashed border-white/10 text-center text-zinc-500 text-xs uppercase tracking-widest">
          Enter digits to compute frequency
        </div>
      )}
    </div>
  );
}
