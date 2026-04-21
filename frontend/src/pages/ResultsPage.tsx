import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import {
  Shield, Activity, Droplets, Volume2, Pause, Play,
  CheckCircle, XCircle, AlertTriangle, Brain, Gauge, Target, ArrowLeft
} from 'lucide-react';
import {
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis,
  ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell
} from 'recharts';
import { useAnalysis } from '@/context/AnalysisContext';
import { useLanguage } from '@/context/LanguageContext';
import { speakText, stopSpeaking, generateHealthReport } from '@/services/voiceService';
import { PARAMETER_INFO } from '@/services/mlPrediction';
import WQIGauge from '@/components/WQIGauge';
import LanguageSelector from '@/components/LanguageSelector';

const anim = (delay: number) => ({
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { delay, duration: 0.5 },
});

export default function ResultsPage() {
  const { currentResult, currentParams } = useAnalysis();
  const { language } = useLanguage();
  const [isSpeaking, setIsSpeaking] = useState(false);
  const navigate = useNavigate();

  if (!currentResult || !currentParams) {
    return (
      <div className="page-container flex items-center justify-center">
        <div className="text-center glass-card p-12">
          <Droplets className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold text-foreground mb-2">No Analysis Results</h2>
          <p className="text-muted-foreground mb-6">Run a water quality analysis first to see results.</p>
          <Link to="/analyze" className="glow-button">Go to Analysis</Link>
        </div>
      </div>
    );
  }

  const result = currentResult;

  const handleVoice = () => {
    if (isSpeaking) { stopSpeaking(); setIsSpeaking(false); }
    else {
      const text = generateHealthReport(result, language);
      speakText(text, language, () => setIsSpeaking(false));
      setIsSpeaking(true);
    }
  };

  const radarData = Object.entries(currentParams).map(([key, value]) => {
    const info = PARAMETER_INFO[key];
    return { parameter: info.label, value: Math.round(Math.min(100, (value / info.max) * 100)), fullMark: 100 };
  });

  const impactData = result.parameterImpacts.map(p => ({
    name: p.parameter,
    impact: Math.round(p.shapValue * 1000),
    fill: p.impact === 'critical' ? 'hsl(var(--danger))' : p.impact === 'high' ? 'hsl(var(--warning))' : p.impact === 'medium' ? 'hsl(var(--primary))' : 'hsl(var(--safe))',
  }));

  const summaryCards = [
    { icon: result.isSafe ? CheckCircle : XCircle, title: 'Water Safety', value: result.isSafe ? 'Safe for Drinking' : 'Not Safe', desc: result.isSafe ? 'All critical parameters within limits' : 'Some parameters exceed safe limits', color: result.isSafe ? 'text-safe' : 'text-danger', bg: result.isSafe ? 'bg-safe/10 border-safe/20' : 'bg-danger/10 border-danger/20' },
    { icon: Target, title: 'Confidence Score', value: `${result.confidence}%`, desc: result.confidence >= 85 ? 'High model confidence' : 'Moderate confidence', color: 'text-primary', bg: 'bg-primary/10 border-primary/20' },
    { icon: Gauge, title: 'Water Quality Index', value: `${result.waterQualityIndex}`, desc: result.waterQualityIndex >= 70 ? 'Good quality' : result.waterQualityIndex >= 40 ? 'Moderate quality' : 'Poor quality', color: result.waterQualityIndex >= 70 ? 'text-safe' : result.waterQualityIndex >= 40 ? 'text-warning' : 'text-danger', bg: result.waterQualityIndex >= 70 ? 'bg-safe/10 border-safe/20' : result.waterQualityIndex >= 40 ? 'bg-warning/10 border-warning/20' : 'bg-danger/10 border-danger/20' },
    { icon: Activity, title: 'Health Risk', value: result.healthRiskScore <= 30 ? 'Low' : result.healthRiskScore <= 60 ? 'Moderate' : 'High', desc: `Risk score: ${result.healthRiskScore}/100`, color: result.healthRiskScore <= 30 ? 'text-safe' : result.healthRiskScore <= 60 ? 'text-warning' : 'text-danger', bg: result.healthRiskScore <= 30 ? 'bg-safe/10 border-safe/20' : result.healthRiskScore <= 60 ? 'bg-warning/10 border-warning/20' : 'bg-danger/10 border-danger/20' },
  ];

  return (
    <div className="page-container">
      <div className="max-w-7xl mx-auto space-y-8">
        <motion.div {...anim(0)} className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-4">
            <button onClick={() => navigate(-1)} className="p-2 rounded-lg bg-secondary/60 hover:bg-secondary text-muted-foreground hover:text-foreground transition-colors"><ArrowLeft className="h-5 w-5" /></button>
            <div><h1 className="section-heading">Analysis <span className="gradient-text">Results</span></h1><p className="text-muted-foreground mt-1">Comprehensive water quality assessment</p></div>
          </div>
          <LanguageSelector />
        </motion.div>

        <section>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {summaryCards.map((card, i) => (
              <motion.div key={card.title} {...anim(0.1 + i * 0.08)} className={`glass-card p-5 border ${card.bg} hover:scale-[1.02] transition-transform duration-300`}>
                <div className="flex items-center gap-2 mb-3">
                  <div className={`p-2 rounded-lg ${card.bg}`}><card.icon className={`h-5 w-5 ${card.color}`} /></div>
                  <span className="text-sm text-muted-foreground font-medium">{card.title}</span>
                </div>
                <div className={`text-2xl font-display font-bold ${card.color}`}>{card.value}</div>
                <p className="text-xs text-muted-foreground mt-1.5">{card.desc}</p>
              </motion.div>
            ))}
          </div>
        </section>

        <section>
          <motion.h2 {...anim(0.3)} className="text-xl font-display font-semibold text-foreground mb-4 flex items-center gap-2"><Shield className="h-5 w-5 text-primary" />Parameter Analysis</motion.h2>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div {...anim(0.35)} className="glass-card p-5 overflow-hidden">
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">WHO / BIS Comparison</h3>
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-border/50">
                      <th className="text-left py-2.5 px-3 text-muted-foreground font-medium">Parameter</th>
                      <th className="text-center py-2.5 px-3 text-muted-foreground font-medium">Value</th>
                      <th className="text-center py-2.5 px-3 text-muted-foreground font-medium">WHO Limit</th>
                      <th className="text-center py-2.5 px-3 text-muted-foreground font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {result.whoComparison.map((row, i) => (
                      <tr key={i} className="border-b border-border/10 hover:bg-primary/5 transition-colors">
                        <td className="py-2.5 px-3 text-foreground font-medium">{row.parameter}</td>
                        <td className="py-2.5 px-3 text-center font-mono text-foreground">{row.userValue}</td>
                        <td className="py-2.5 px-3 text-center text-muted-foreground">{row.standardLimit}</td>
                        <td className="py-2.5 px-3 text-center">
                          <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full ${row.status === 'safe' ? 'bg-safe/15 text-safe border border-safe/30' : row.status === 'warning' ? 'bg-warning/15 text-warning border border-warning/30' : 'bg-danger/15 text-danger border border-danger/30'}`}>
                            {row.status === 'safe' ? <CheckCircle className="h-3 w-3" /> : row.status === 'warning' ? <AlertTriangle className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                            {row.status === 'safe' ? 'Normal' : row.status === 'warning' ? 'Near' : 'High'}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </motion.div>
            <div className="space-y-6">
              <motion.div {...anim(0.4)} className="glass-card p-5">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Water Quality Radar</h3>
                <ResponsiveContainer width="100%" height={260}>
                  <RadarChart data={radarData}>
                    <PolarGrid stroke="hsl(var(--border))" />
                    <PolarAngleAxis dataKey="parameter" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                    <PolarRadiusAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 9 }} />
                    <Radar name="Values" dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.15} strokeWidth={2} />
                  </RadarChart>
                </ResponsiveContainer>
              </motion.div>
              <motion.div {...anim(0.45)} className="glass-card p-5">
                <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Parameter Distribution</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <BarChart data={impactData}>
                    <XAxis dataKey="name" tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} angle={-35} textAnchor="end" height={60} />
                    <YAxis tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 10 }} />
                    <Tooltip contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', color: 'hsl(var(--foreground))' }} />
                    <Bar dataKey="impact" radius={[4, 4, 0, 0]}>{impactData.map((entry, idx) => <Cell key={idx} fill={entry.fill} />)}</Bar>
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>
            </div>
          </div>
        </section>

        <section>
          <motion.div {...anim(0.5)}
            className="rounded-2xl overflow-hidden shadow-md"
            style={{ background: 'linear-gradient(135deg, #ffffff, #f8fafc)', border: '1px solid rgba(0,0,0,0.08)' }}>

            {/* header */}
            <div className="flex items-center justify-between px-6 pt-6 pb-4 border-b" style={{ borderColor: 'rgba(0,0,0,0.06)' }}>
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ background: 'linear-gradient(135deg, hsl(195 100% 40%), hsl(210 100% 50%))' }}>
                  <Brain className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>AI Explanation</h2>
                  <p className="text-xs text-gray-500">Parameter impact on water safety prediction</p>
                </div>
              </div>
              {/* legend */}
              <div className="hidden sm:flex items-center gap-4 text-xs text-gray-500">
                {[['#ef4444','Critical'],['#f97316','High'],['#3b82f6','Medium'],['#22c55e','Low']].map(([c,l]) => (
                  <div key={l} className="flex items-center gap-1.5">
                    <div className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
                    <span>{l}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* parameter cards grid */}
            <div className="p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {result.parameterImpacts.map((p, i) => {
                const pct = Math.min(100, Math.round(p.shapValue * 800));
                const colors: Record<string, { bg: string; bar: string; badge: string; text: string; border: string }> = {
                  critical: { bg: 'rgba(239,68,68,0.06)', bar: 'linear-gradient(90deg,#ef4444,#dc2626)', badge: 'rgba(239,68,68,0.12)', text: '#dc2626', border: 'rgba(239,68,68,0.18)' },
                  high:     { bg: 'rgba(249,115,22,0.06)', bar: 'linear-gradient(90deg,#f97316,#ea580c)', badge: 'rgba(249,115,22,0.12)', text: '#ea580c', border: 'rgba(249,115,22,0.18)' },
                  medium:   { bg: 'rgba(59,130,246,0.06)', bar: 'linear-gradient(90deg,#3b82f6,#2563eb)', badge: 'rgba(59,130,246,0.12)', text: '#2563eb', border: 'rgba(59,130,246,0.18)' },
                  low:      { bg: 'rgba(34,197,94,0.06)',  bar: 'linear-gradient(90deg,#22c55e,#16a34a)', badge: 'rgba(34,197,94,0.12)',  text: '#16a34a', border: 'rgba(34,197,94,0.18)' },
                };
                const c = colors[p.impact] || colors.low;
                return (
                  <motion.div key={i}
                    initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.55 + i * 0.06 }}
                    className="rounded-xl p-4 flex flex-col gap-3 shadow-sm"
                    style={{ background: c.bg, border: `1px solid ${c.border}` }}>
                    {/* top row */}
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold text-gray-900">{p.parameter}</span>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-full"
                        style={{ background: c.badge, color: c.text }}>
                        {p.impact.charAt(0).toUpperCase() + p.impact.slice(1)}
                      </span>
                    </div>
                    {/* bar */}
                    <div className="h-2 rounded-full overflow-hidden" style={{ background: 'rgba(0,0,0,0.06)' }}>
                      <motion.div className="h-full rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ delay: 0.65 + i * 0.06, duration: 0.9, ease: 'easeOut' }}
                        style={{ background: c.bar, boxShadow: `0 0 8px ${c.text}44` }} />
                    </div>
                    {/* bottom row */}
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Impact score</span>
                      <span className="font-mono font-semibold" style={{ color: c.text }}>{pct}%</span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        </section>

        <section>
          <motion.div {...anim(0.65)}
            className="rounded-2xl overflow-hidden shadow-md"
            style={{ background: 'linear-gradient(135deg, #ffffff, #f8fafc)', border: '1px solid rgba(0,0,0,0.08)' }}>

            <div className="p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
              {/* left: icon + info */}
              <div className="flex items-center gap-4">
                <div className="relative">
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center"
                    style={{ background: 'linear-gradient(135deg, hsl(195 100% 40%), hsl(210 100% 50%))' }}>
                    <Volume2 className="h-7 w-7 text-white" />
                  </div>
                  {isSpeaking && (
                    <motion.div className="absolute inset-0 rounded-2xl"
                      animate={{ boxShadow: ['0 0 0 0 rgba(0,200,255,0.4)', '0 0 0 12px rgba(0,200,255,0)', '0 0 0 0 rgba(0,200,255,0)'] }}
                      transition={{ duration: 1.5, repeat: Infinity }} />
                  )}
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900" style={{ fontFamily: 'Space Grotesk, sans-serif' }}>AI Voice Summary</h2>
                  <p className="text-sm text-gray-500">
                    Listen to your water analysis report in {language === 'ta' ? 'Tamil' : 'English'}
                  </p>
                </div>
              </div>

              {/* waveform + button */}
              <div className="flex items-center gap-4">
                {/* animated waveform bars */}
                <div className="flex items-center gap-0.5 h-8">
                  {Array.from({ length: 16 }).map((_, i) => (
                    <motion.div key={i}
                      className="w-1 rounded-full"
                      style={{ background: isSpeaking ? 'hsl(195 100% 45%)' : 'rgba(0,0,0,0.12)' }}
                      animate={isSpeaking ? {
                        height: [`${8 + (i % 4) * 6}px`, `${20 + (i % 3) * 8}px`, `${8 + (i % 4) * 6}px`],
                      } : { height: '6px' }}
                      transition={{ duration: 0.4 + (i % 4) * 0.1, repeat: Infinity, delay: i * 0.05 }} />
                  ))}
                </div>

                <motion.button onClick={handleVoice}
                  whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2.5 px-5 py-2.5 rounded-xl font-semibold text-white text-sm shadow-lg"
                  style={{
                    background: isSpeaking
                      ? 'linear-gradient(135deg, #ef4444, #dc2626)'
                      : 'linear-gradient(135deg, hsl(195 100% 40%), hsl(210 100% 50%))',
                    boxShadow: isSpeaking ? '0 4px 20px rgba(239,68,68,0.35)' : '0 4px 20px rgba(0,180,255,0.3)',
                  }}>
                  {isSpeaking ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                  {isSpeaking ? 'Stop' : language === 'ta' ? 'கேளுங்கள்' : 'Play Report'}
                </motion.button>
              </div>
            </div>

            {/* health risk bar */}
            <div className="px-6 pb-6">
              <div className="rounded-xl p-4 shadow-sm" style={{ background: 'rgba(0,0,0,0.02)', border: '1px solid rgba(0,0,0,0.05)' }}>
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4" style={{ color: result.healthRiskScore <= 30 ? '#16a34a' : result.healthRiskScore <= 60 ? '#ea580c' : '#dc2626' }} />
                    <span className="text-sm font-semibold text-gray-900">Overall Health Risk</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs px-2.5 py-0.5 rounded-full font-semibold"
                      style={{
                        background: result.healthRiskScore <= 30 ? 'rgba(34,197,94,0.12)' : result.healthRiskScore <= 60 ? 'rgba(249,115,22,0.12)' : 'rgba(239,68,68,0.12)',
                        color: result.healthRiskScore <= 30 ? '#16a34a' : result.healthRiskScore <= 60 ? '#ea580c' : '#dc2626',
                      }}>
                      {result.healthRiskScore <= 30 ? 'Low Risk' : result.healthRiskScore <= 60 ? 'Moderate' : 'High Risk'}
                    </span>
                    <span className="text-lg font-bold font-mono"
                      style={{ color: result.healthRiskScore <= 30 ? '#16a34a' : result.healthRiskScore <= 60 ? '#ea580c' : '#dc2626' }}>
                      {result.healthRiskScore}%
                    </span>
                  </div>
                </div>
                {/* segmented bar */}
                <div className="relative h-3 rounded-full overflow-hidden" style={{ background: 'rgba(0,0,0,0.06)' }}>
                  <div className="absolute top-0 left-[30%] w-px h-full" style={{ background: 'rgba(0,0,0,0.15)' }} />
                  <div className="absolute top-0 left-[60%] w-px h-full" style={{ background: 'rgba(0,0,0,0.15)' }} />
                  <motion.div className="h-full rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${result.healthRiskScore}%` }}
                    transition={{ duration: 1.4, ease: 'easeOut', delay: 0.7 }}
                    style={{
                      background: result.healthRiskScore <= 30
                        ? 'linear-gradient(90deg, #22c55e, #4ade80)'
                        : result.healthRiskScore <= 60
                        ? 'linear-gradient(90deg, #22c55e, #f97316)'
                        : 'linear-gradient(90deg, #22c55e, #f97316, #ef4444)',
                      boxShadow: `0 2px 8px ${result.healthRiskScore <= 30 ? '#22c55e' : result.healthRiskScore <= 60 ? '#f97316' : '#ef4444'}44`,
                    }} />
                </div>
                <div className="flex justify-between text-xs mt-1.5 text-gray-400">
                  <span>Safe</span><span>Moderate</span><span>High Risk</span>
                </div>
              </div>
            </div>
          </motion.div>
        </section>

        <motion.div {...anim(0.75)} className="text-center pb-4">
          <Link to="/disease-risk" className="glow-button inline-flex items-center gap-2">View Disease Risk Assessment →</Link>
        </motion.div>
      </div>
    </div>
  );
}
