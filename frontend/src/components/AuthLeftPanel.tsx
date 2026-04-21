import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Droplets, Quote } from 'lucide-react';

/* ── quotes ───────────────────────────────────────────────────────────────── */
const LOGIN_QUOTES = [
  { text: "Water is the driving force of all nature.", author: "Leonardo da Vinci" },
  { text: "Safe water is the foundation of public health and human dignity.", author: "WHO Global Report" },
  { text: "We never know the worth of water till the well is dry.", author: "Thomas Fuller" },
];

const SIGNUP_QUOTES = [
  { text: "Clean water is not an option — it is a fundamental human right.", author: "UN World Water Report" },
  { text: "Water is life's matter and matrix, mother and medium.", author: "Albert Szent-Györgyi" },
  { text: "The quality of water reflects the quality of life.", author: "AquaPureAI" },
];

/* ══════════════════════════════════════════════════════════════════════════════
   LOGIN ILLUSTRATION — Water Analysis Dashboard Scene
   Monitor screen showing WQI gauge, bar chart, scan beam, test tubes
   ══════════════════════════════════════════════════════════════════════════════ */
function LoginIllustration() {
  return (
    <div className="relative w-full flex items-center justify-center" style={{ height: 300 }}>
      {/* glow */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-64 h-64 rounded-full opacity-25 blur-3xl"
          style={{ background: 'radial-gradient(circle, hsl(195 100% 50%), hsl(220 100% 40%), transparent)' }} />
      </div>

      <svg viewBox="0 0 420 300" className="relative z-10 w-full max-w-sm" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="lg-screen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0d2137" />
            <stop offset="100%" stopColor="#071525" />
          </linearGradient>
          <linearGradient id="lg-bar1" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#00d4ff" />
            <stop offset="100%" stopColor="#0066cc" />
          </linearGradient>
          <linearGradient id="lg-bar2" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#00ff9d" />
            <stop offset="100%" stopColor="#00aa66" />
          </linearGradient>
          <linearGradient id="lg-bar3" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#ffaa00" />
            <stop offset="100%" stopColor="#cc6600" />
          </linearGradient>
          <linearGradient id="lg-arc" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#ff4444" />
            <stop offset="40%" stopColor="#ffaa00" />
            <stop offset="100%" stopColor="#00ff9d" />
          </linearGradient>
          <linearGradient id="lg-tube1" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0044aa" stopOpacity="0.7" />
          </linearGradient>
          <linearGradient id="lg-tube2" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#00ff9d" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#006633" stopOpacity="0.7" />
          </linearGradient>
          <filter id="lg-glow">
            <feGaussianBlur stdDeviation="2" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* ── monitor body ── */}
        <rect x="60" y="20" width="300" height="200" rx="14" fill="url(#lg-screen)" stroke="rgba(0,200,255,0.25)" strokeWidth="1.5" />
        {/* screen bezel top bar */}
        <rect x="60" y="20" width="300" height="28" rx="14" fill="rgba(0,180,255,0.08)" />
        <circle cx="80" cy="34" r="5" fill="rgba(255,80,80,0.7)" />
        <circle cx="96" cy="34" r="5" fill="rgba(255,180,0,0.7)" />
        <circle cx="112" cy="34" r="5" fill="rgba(0,220,100,0.7)" />
        <text x="210" y="39" textAnchor="middle" fontSize="9" fill="rgba(0,200,255,0.6)" fontFamily="Space Grotesk,sans-serif" fontWeight="600">AquaPureAI — Live Analysis</text>

        {/* ── WQI gauge arc (left side) ── */}
        {/* arc track */}
        <path d="M 108 155 A 50 50 0 0 1 208 155" stroke="rgba(255,255,255,0.08)" strokeWidth="10" strokeLinecap="round" />
        {/* arc fill — 78% */}
        <motion.path d="M 108 155 A 50 50 0 0 1 208 155" stroke="url(#lg-arc)" strokeWidth="10" strokeLinecap="round"
          strokeDasharray="157" strokeDashoffset="0"
          initial={{ strokeDashoffset: 157 }} animate={{ strokeDashoffset: 35 }}
          transition={{ duration: 2, delay: 0.5, ease: 'easeOut' }} />
        {/* needle */}
        <motion.line x1="158" y1="155" x2="158" y2="115"
          stroke="#00d4ff" strokeWidth="2.5" strokeLinecap="round"
          initial={{ rotate: -80 }} animate={{ rotate: 28 }}
          style={{ transformOrigin: '158px 155px' }}
          transition={{ duration: 2, delay: 0.5, ease: 'easeOut' }} />
        <circle cx="158" cy="155" r="5" fill="#00d4ff" filter="url(#lg-glow)" />
        <text x="158" y="175" textAnchor="middle" fontSize="18" fontWeight="700" fill="#00d4ff" fontFamily="Space Grotesk,sans-serif">78</text>
        <text x="158" y="186" textAnchor="middle" fontSize="7" fill="rgba(255,255,255,0.45)" fontFamily="Space Grotesk,sans-serif">WATER QUALITY INDEX</text>

        {/* ── bar chart (right side) ── */}
        {[
          { x: 240, h: 55, grad: 'lg-bar1', label: 'pH' },
          { x: 262, h: 38, grad: 'lg-bar3', label: 'TDS' },
          { x: 284, h: 65, grad: 'lg-bar2', label: 'Turb' },
          { x: 306, h: 42, grad: 'lg-bar1', label: 'Cl₂' },
          { x: 328, h: 30, grad: 'lg-bar3', label: 'SO₄' },
        ].map((b, i) => (
          <g key={i}>
            <motion.rect x={b.x} y={160 - b.h} width="16" height={b.h} rx="3" fill={`url(#${b.grad})`}
              initial={{ height: 0, y: 160 }} animate={{ height: b.h, y: 160 - b.h }}
              transition={{ duration: 0.8, delay: 0.3 + i * 0.12, ease: 'easeOut' }} />
            <text x={b.x + 8} y="172" textAnchor="middle" fontSize="6.5" fill="rgba(255,255,255,0.4)" fontFamily="Space Grotesk,sans-serif">{b.label}</text>
          </g>
        ))}
        {/* chart baseline */}
        <line x1="235" y1="160" x2="350" y2="160" stroke="rgba(255,255,255,0.1)" strokeWidth="1" />

        {/* ── scan beam ── */}
        <motion.rect x="68" y="48" width="284" height="3" rx="1.5"
          fill="rgba(0,220,255,0.35)"
          animate={{ y: [48, 210, 48] }}
          transition={{ duration: 3.5, repeat: Infinity, ease: 'linear' }} />

        {/* ── status chips ── */}
        <rect x="72" y="175" width="52" height="16" rx="8" fill="rgba(0,255,150,0.15)" stroke="rgba(0,255,150,0.35)" strokeWidth="1" />
        <text x="98" y="186" textAnchor="middle" fontSize="7" fill="#00ff9d" fontFamily="Space Grotesk,sans-serif" fontWeight="600">✓ SAFE</text>
        <rect x="130" y="175" width="68" height="16" rx="8" fill="rgba(0,180,255,0.12)" stroke="rgba(0,180,255,0.3)" strokeWidth="1" />
        <text x="164" y="186" textAnchor="middle" fontSize="7" fill="#00d4ff" fontFamily="Space Grotesk,sans-serif">98% Confidence</text>

        {/* ── monitor stand ── */}
        <rect x="195" y="220" width="30" height="18" rx="3" fill="rgba(0,180,255,0.12)" stroke="rgba(0,180,255,0.2)" strokeWidth="1" />
        <rect x="170" y="236" width="80" height="8" rx="4" fill="rgba(0,180,255,0.15)" stroke="rgba(0,180,255,0.2)" strokeWidth="1" />

        {/* ── test tubes (left) ── */}
        <g transform="translate(18, 80)">
          {/* tube 1 */}
          <rect x="0" y="0" width="14" height="50" rx="7" fill="rgba(0,180,255,0.08)" stroke="rgba(0,180,255,0.3)" strokeWidth="1.2" />
          <motion.rect x="1" y="20" width="12" height="29" rx="6"
            fill="url(#lg-tube1)"
            animate={{ height: [20, 29, 20] }}
            transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }} />
          <rect x="0" y="-6" width="14" height="8" rx="2" fill="rgba(0,180,255,0.2)" stroke="rgba(0,180,255,0.3)" strokeWidth="1" />
          {/* tube 2 */}
          <rect x="22" y="10" width="14" height="50" rx="7" fill="rgba(0,255,150,0.08)" stroke="rgba(0,255,150,0.3)" strokeWidth="1.2" />
          <motion.rect x="23" y="32" width="12" height="27" rx="6"
            fill="url(#lg-tube2)"
            animate={{ height: [18, 27, 18] }}
            transition={{ duration: 2.5, repeat: Infinity, delay: 0.5, ease: 'easeInOut' }} />
          <rect x="22" y="4" width="14" height="8" rx="2" fill="rgba(0,255,150,0.2)" stroke="rgba(0,255,150,0.3)" strokeWidth="1" />
          {/* bubbles in tube1 */}
          {[0, 1].map(i => (
            <motion.circle key={i} cx="7" cy={40 - i * 10} r="2.5" fill="rgba(0,220,255,0.5)"
              animate={{ cy: [40 - i * 10, 5, 40 - i * 10] }}
              transition={{ duration: 2 + i * 0.5, repeat: Infinity, delay: i * 0.8 }} />
          ))}
        </g>

        {/* ── floating data points ── */}
        {[
          { x: 370, y: 60, label: 'pH 7.2', color: '#00ff9d' },
          { x: 370, y: 90, label: 'TDS 280', color: '#00d4ff' },
          { x: 370, y: 120, label: 'Turb 2.1', color: '#ffaa00' },
        ].map((d, i) => (
          <motion.g key={i} animate={{ x: [0, 3, 0] }} transition={{ duration: 2 + i * 0.4, repeat: Infinity, delay: i * 0.3 }}>
            <rect x={d.x - 2} y={d.y - 9} width="46" height="14" rx="7" fill="rgba(255,255,255,0.05)" stroke={`${d.color}44`} strokeWidth="1" />
            <text x={d.x + 21} y={d.y + 1} textAnchor="middle" fontSize="7" fill={d.color} fontFamily="Space Grotesk,sans-serif" fontWeight="600">{d.label}</text>
          </motion.g>
        ))}

        {/* ── corner decorative dots ── */}
        {[{ x: 75, y: 55 }, { x: 345, y: 55 }, { x: 75, y: 210 }, { x: 345, y: 210 }].map((p, i) => (
          <motion.circle key={i} cx={p.x} cy={p.y} r="2.5" fill="rgba(0,200,255,0.4)"
            animate={{ opacity: [0.3, 0.8, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.4 }} />
        ))}
      </svg>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════════
   SIGNUP ILLUSTRATION — Water Purification Ecosystem Scene
   Filter tower, flowing water stream, nature/leaf elements, molecule bonds
   ══════════════════════════════════════════════════════════════════════════════ */
function SignupIllustration() {
  return (
    <div className="relative w-full flex items-center justify-center" style={{ height: 300 }}>
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-64 h-64 rounded-full opacity-20 blur-3xl"
          style={{ background: 'radial-gradient(circle, hsl(160 100% 45%), hsl(195 100% 40%), transparent)' }} />
      </div>

      <svg viewBox="0 0 420 300" className="relative z-10 w-full max-w-sm" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="sg-tower" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#0a2a3a" />
            <stop offset="100%" stopColor="#051520" />
          </linearGradient>
          <linearGradient id="sg-water" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#00d4ff" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#0055aa" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="sg-clean" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#00ff9d" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#00aa55" stopOpacity="0.6" />
          </linearGradient>
          <linearGradient id="sg-layer1" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#8B6914" stopOpacity="0.7" />
            <stop offset="100%" stopColor="#5a4010" stopOpacity="0.5" />
          </linearGradient>
          <linearGradient id="sg-layer2" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#555" stopOpacity="0.6" />
            <stop offset="100%" stopColor="#333" stopOpacity="0.4" />
          </linearGradient>
          <linearGradient id="sg-layer3" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#1a4a6a" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#0d2a3a" stopOpacity="0.6" />
          </linearGradient>
          <filter id="sg-glow">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
          <filter id="sg-softglow">
            <feGaussianBlur stdDeviation="1.5" result="blur" />
            <feMerge><feMergeNode in="blur" /><feMergeNode in="SourceGraphic" /></feMerge>
          </filter>
        </defs>

        {/* ── ground / base ── */}
        <ellipse cx="210" cy="278" rx="160" ry="12" fill="rgba(0,180,255,0.06)" />

        {/* ── filter tower body ── */}
        <rect x="155" y="60" width="110" height="200" rx="12" fill="url(#sg-tower)" stroke="rgba(0,180,255,0.2)" strokeWidth="1.5" />
        {/* tower top cap */}
        <rect x="148" y="52" width="124" height="18" rx="9" fill="rgba(0,180,255,0.15)" stroke="rgba(0,180,255,0.3)" strokeWidth="1.2" />
        {/* tower bottom cap */}
        <rect x="148" y="242" width="124" height="18" rx="9" fill="rgba(0,180,255,0.12)" stroke="rgba(0,180,255,0.25)" strokeWidth="1.2" />

        {/* ── filter layers inside tower ── */}
        {/* layer labels */}
        <rect x="163" y="72" width="94" height="36" rx="4" fill="url(#sg-layer1)" opacity="0.8" />
        <text x="210" y="87" textAnchor="middle" fontSize="7.5" fill="rgba(255,220,100,0.9)" fontFamily="Space Grotesk,sans-serif" fontWeight="600">Sand Filter</text>
        <text x="210" y="99" textAnchor="middle" fontSize="6.5" fill="rgba(255,200,80,0.6)" fontFamily="Space Grotesk,sans-serif">Removes particles</text>

        <rect x="163" y="114" width="94" height="36" rx="4" fill="url(#sg-layer2)" opacity="0.8" />
        <text x="210" y="129" textAnchor="middle" fontSize="7.5" fill="rgba(200,200,200,0.9)" fontFamily="Space Grotesk,sans-serif" fontWeight="600">Activated Carbon</text>
        <text x="210" y="141" textAnchor="middle" fontSize="6.5" fill="rgba(180,180,180,0.6)" fontFamily="Space Grotesk,sans-serif">Removes chemicals</text>

        <rect x="163" y="156" width="94" height="36" rx="4" fill="url(#sg-layer3)" opacity="0.8" />
        <text x="210" y="171" textAnchor="middle" fontSize="7.5" fill="rgba(100,200,255,0.9)" fontFamily="Space Grotesk,sans-serif" fontWeight="600">RO Membrane</text>
        <text x="210" y="183" textAnchor="middle" fontSize="6.5" fill="rgba(80,180,255,0.6)" fontFamily="Space Grotesk,sans-serif">Removes dissolved solids</text>

        <rect x="163" y="198" width="94" height="36" rx="4" fill="rgba(100,0,200,0.2)" stroke="rgba(150,50,255,0.3)" strokeWidth="1" />
        <text x="210" y="213" textAnchor="middle" fontSize="7.5" fill="rgba(200,150,255,0.9)" fontFamily="Space Grotesk,sans-serif" fontWeight="600">UV Sterilization</text>
        <text x="210" y="225" textAnchor="middle" fontSize="6.5" fill="rgba(180,130,255,0.6)" fontFamily="Space Grotesk,sans-serif">Kills bacteria & viruses</text>

        {/* UV glow pulse */}
        <motion.rect x="163" y="198" width="94" height="36" rx="4" fill="rgba(150,50,255,0.1)"
          animate={{ opacity: [0.1, 0.4, 0.1] }}
          transition={{ duration: 1.5, repeat: Infinity }} />

        {/* ── dirty water flowing IN (left side) ── */}
        <motion.path d="M 80 80 Q 120 80 148 80" stroke="rgba(0,180,255,0.5)" strokeWidth="6" strokeLinecap="round"
          strokeDasharray="8 4"
          animate={{ strokeDashoffset: [0, -24] }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
        {/* inlet pipe */}
        <rect x="70" y="74" width="78" height="12" rx="6" fill="rgba(0,100,180,0.2)" stroke="rgba(0,180,255,0.3)" strokeWidth="1" />
        {/* dirty water drops */}
        {[0, 1, 2].map(i => (
          <motion.circle key={i} cx={75 + i * 12} cy="80" r="3.5" fill="rgba(0,150,220,0.6)"
            animate={{ x: [0, 70, 0], opacity: [0.8, 0, 0.8] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.5 }} />
        ))}
        <text x="75" y="68" fontSize="7" fill="rgba(0,180,255,0.5)" fontFamily="Space Grotesk,sans-serif">Contaminated</text>

        {/* ── clean water flowing OUT (right side) ── */}
        <motion.path d="M 272 240 Q 310 240 350 240" stroke="rgba(0,255,150,0.6)" strokeWidth="6" strokeLinecap="round"
          strokeDasharray="8 4"
          animate={{ strokeDashoffset: [0, -24] }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} />
        <rect x="272" y="234" width="78" height="12" rx="6" fill="rgba(0,180,80,0.2)" stroke="rgba(0,255,150,0.3)" strokeWidth="1" />
        {/* clean water drops */}
        {[0, 1, 2].map(i => (
          <motion.circle key={i} cx={278 + i * 12} cy="240" r="3.5" fill="rgba(0,255,150,0.7)"
            animate={{ x: [0, 60, 0], opacity: [0.9, 0, 0.9] }}
            transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.5 }} />
        ))}
        <text x="290" y="228" fontSize="7" fill="rgba(0,255,150,0.6)" fontFamily="Space Grotesk,sans-serif">Pure Water</text>

        {/* ── water flow inside tower (animated) ── */}
        <motion.rect x="200" y="60" width="8" height="180" rx="4" fill="rgba(0,180,255,0.15)"
          animate={{ opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 2, repeat: Infinity }} />

        {/* ── leaf / nature elements (left) ── */}
        <motion.g animate={{ rotate: [0, 5, 0] }} transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          style={{ transformOrigin: '95px 160px' }}>
          <path d="M95 160 Q75 130 60 140 Q70 165 95 160Z" fill="rgba(0,200,80,0.5)" stroke="rgba(0,255,100,0.3)" strokeWidth="1" />
          <path d="M95 160 Q80 145 65 148" stroke="rgba(0,255,100,0.4)" strokeWidth="1" strokeLinecap="round" />
        </motion.g>
        <motion.g animate={{ rotate: [0, -4, 0] }} transition={{ duration: 3.5, repeat: Infinity, delay: 0.5, ease: 'easeInOut' }}
          style={{ transformOrigin: '90px 195px' }}>
          <path d="M90 195 Q65 175 55 188 Q68 208 90 195Z" fill="rgba(0,180,70,0.45)" stroke="rgba(0,220,80,0.3)" strokeWidth="1" />
          <path d="M90 195 Q72 185 58 190" stroke="rgba(0,220,80,0.35)" strokeWidth="1" strokeLinecap="round" />
        </motion.g>

        {/* ── molecule bonds (right) ── */}
        <g opacity="0.7">
          {/* H2O molecule */}
          <circle cx="355" cy="100" r="12" fill="rgba(255,80,80,0.2)" stroke="rgba(255,100,100,0.5)" strokeWidth="1.5" />
          <text x="355" y="104" textAnchor="middle" fontSize="8" fill="rgba(255,150,150,0.9)" fontFamily="Space Grotesk,sans-serif" fontWeight="700">O</text>
          <line x1="343" y1="108" x2="330" y2="120" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
          <line x1="367" y1="108" x2="378" y2="120" stroke="rgba(255,255,255,0.2)" strokeWidth="1.5" />
          <circle cx="328" cy="122" r="8" fill="rgba(100,180,255,0.2)" stroke="rgba(100,200,255,0.5)" strokeWidth="1.2" />
          <text x="328" y="126" textAnchor="middle" fontSize="7" fill="rgba(150,210,255,0.9)" fontFamily="Space Grotesk,sans-serif" fontWeight="700">H</text>
          <circle cx="380" cy="122" r="8" fill="rgba(100,180,255,0.2)" stroke="rgba(100,200,255,0.5)" strokeWidth="1.2" />
          <text x="380" y="126" textAnchor="middle" fontSize="7" fill="rgba(150,210,255,0.9)" fontFamily="Space Grotesk,sans-serif" fontWeight="700">H</text>
          <motion.g animate={{ rotate: [0, 360] }} transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
            style={{ transformOrigin: '355px 100px' }}>
            <circle cx="355" cy="75" r="3" fill="rgba(0,220,255,0.5)" />
          </motion.g>
        </g>

        {/* ── floating check badges ── */}
        {[
          { x: 30, y: 120, label: '✓ WHO', color: '#00ff9d' },
          { x: 30, y: 145, label: '✓ BIS', color: '#00d4ff' },
          { x: 30, y: 170, label: '✓ EPA', color: '#ffaa00' },
        ].map((b, i) => (
          <motion.g key={i} animate={{ x: [0, 4, 0] }} transition={{ duration: 2.5 + i * 0.3, repeat: Infinity, delay: i * 0.4 }}>
            <rect x={b.x} y={b.y - 9} width="42" height="14" rx="7" fill="rgba(255,255,255,0.05)" stroke={`${b.color}55`} strokeWidth="1" />
            <text x={b.x + 21} y={b.y + 1} textAnchor="middle" fontSize="7.5" fill={b.color} fontFamily="Space Grotesk,sans-serif" fontWeight="700">{b.label}</text>
          </motion.g>
        ))}

        {/* ── top inlet label ── */}
        <motion.g animate={{ y: [0, -4, 0] }} transition={{ duration: 3, repeat: Infinity }}>
          <path d="M210 20 L204 40 L216 40 Z" fill="rgba(0,180,255,0.5)" />
          <motion.path d="M210 20 L204 40 L216 40 Z" fill="rgba(0,220,255,0.3)"
            animate={{ opacity: [0.3, 0.7, 0.3] }}
            transition={{ duration: 1.5, repeat: Infinity }} />
        </motion.g>
        <text x="210" y="16" textAnchor="middle" fontSize="7" fill="rgba(0,200,255,0.6)" fontFamily="Space Grotesk,sans-serif">Input</text>
      </svg>
    </div>
  );
}

/* ── rotating quote card ───────────────────────────────────────────────────── */
function QuoteRotator({ quotes }: { quotes: typeof LOGIN_QUOTES }) {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % quotes.length), 4500);
    return () => clearInterval(t);
  }, [quotes]);

  return (
    <div className="relative min-h-[100px] flex flex-col justify-center">
      <AnimatePresence mode="wait">
        <motion.div key={idx}
          initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -14 }}
          transition={{ duration: 0.45 }}
          className="rounded-2xl p-4"
          style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.09)' }}>
          <Quote className="h-4 w-4 mb-2 opacity-40" style={{ color: 'hsl(195 100% 60%)' }} />
          <p className="text-white/75 text-sm leading-relaxed italic mb-2">"{quotes[idx].text}"</p>
          <p className="text-xs font-semibold" style={{ color: 'hsl(195 100% 55%)' }}>— {quotes[idx].author}</p>
        </motion.div>
      </AnimatePresence>
      <div className="flex items-center gap-1.5 mt-3 justify-center">
        {quotes.map((_, i) => (
          <button key={i} onClick={() => setIdx(i)} className="rounded-full transition-all duration-300"
            style={{ width: i === idx ? 18 : 6, height: 6, background: i === idx ? 'hsl(195 100% 55%)' : 'rgba(255,255,255,0.2)' }} />
        ))}
      </div>
    </div>
  );
}

/* ── exported panel ────────────────────────────────────────────────────────── */
interface AuthLeftPanelProps { mode: 'login' | 'signup'; }

export default function AuthLeftPanel({ mode }: AuthLeftPanelProps) {
  const isLogin = mode === 'login';
  const quotes = isLogin ? LOGIN_QUOTES : SIGNUP_QUOTES;

  return (
    <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden flex-col justify-between p-10"
      style={{ background: isLogin
        ? 'linear-gradient(160deg, hsl(215 55% 9%), hsl(200 65% 7%), hsl(220 30% 5%))'
        : 'linear-gradient(160deg, hsl(200 55% 8%), hsl(160 50% 7%), hsl(215 30% 5%))' }}>

      {/* grid */}
      <div className="absolute inset-0 opacity-[0.035] pointer-events-none"
        style={{ backgroundImage: 'linear-gradient(rgba(0,200,255,1) 1px,transparent 1px),linear-gradient(90deg,rgba(0,200,255,1) 1px,transparent 1px)', backgroundSize: '44px 44px' }} />

      {/* glow orbs */}
      <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full opacity-15 blur-3xl pointer-events-none"
        style={{ background: `radial-gradient(circle, ${isLogin ? 'hsl(195 100% 50%)' : 'hsl(160 100% 45%)'}, transparent)` }} />
      <div className="absolute bottom-0 right-0 w-56 h-56 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: `radial-gradient(circle, ${isLogin ? 'hsl(210 100% 55%)' : 'hsl(195 100% 50%)'}, transparent)` }} />

      {/* logo */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
        className="flex items-center gap-3 relative z-10">
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center"
          style={{ background: 'linear-gradient(135deg, hsl(195 100% 40%), hsl(210 100% 55%))', boxShadow: '0 0 20px rgba(0,180,255,0.4)' }}>
          <Droplets className="h-5 w-5 text-white" />
        </div>
        <span className="text-lg font-bold text-white" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
          AquaPure<span style={{ color: 'hsl(195 100% 60%)' }}>AI</span>
        </span>
      </motion.div>

      {/* illustration */}
      <motion.div initial={{ opacity: 0, scale: 0.93 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.2, duration: 0.7 }}
        className="relative z-10 flex-1 flex flex-col justify-center">
        {isLogin ? <LoginIllustration /> : <SignupIllustration />}

        <div className="mt-2 text-center">
          <h2 className="text-2xl font-bold text-white leading-tight mb-1.5" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>
            {isLogin ? (<>Analyze. Detect.<br /><span style={{ color: 'hsl(195 100% 60%)' }}>Stay Safe.</span></>) : (<>Purify. Protect.<br /><span style={{ color: 'hsl(160 100% 55%)' }}>Live Healthy.</span></>)}
          </h2>
          <p className="text-white/40 text-xs leading-relaxed max-w-xs mx-auto">
            {isLogin
              ? 'Real-time AI analysis of 9 water parameters against WHO & BIS standards.'
              : 'Multi-stage filtration intelligence — from contamination detection to purification guidance.'}
          </p>
        </div>
      </motion.div>

      {/* quotes */}
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}
        className="relative z-10">
        <QuoteRotator quotes={quotes} />
      </motion.div>
    </div>
  );
}
