import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { ShieldAlert, AlertTriangle, Heart, Stethoscope, Droplets, Volume2, VolumeX } from 'lucide-react';
import { useAnalysis } from '@/context/AnalysisContext';
import { useLanguage } from '@/context/LanguageContext';
import { speakText, stopSpeaking, generateDiseaseVoiceReport, DISEASE_TRANSLATIONS_TA } from '@/services/voiceService';
import LanguageSelector from '@/components/LanguageSelector';

const riskColors = {
  low: { bg: 'bg-safe/10', border: 'border-safe/30', text: 'text-safe', label: 'Low Risk', labelTa: 'குறைந்த ஆபத்து' },
  medium: { bg: 'bg-primary/10', border: 'border-primary/30', text: 'text-primary', label: 'Medium Risk', labelTa: 'மிதமான ஆபத்து' },
  high: { bg: 'bg-warning/10', border: 'border-warning/30', text: 'text-warning', label: 'High Risk', labelTa: 'அதிக ஆபத்து' },
  critical: { bg: 'bg-danger/10', border: 'border-danger/30', text: 'text-danger', label: 'Critical Risk', labelTa: 'மிகவும் ஆபத்தான' },
};

export default function DiseaseRiskPage() {
  const { currentResult } = useAnalysis();
  const { language } = useLanguage();
  const [isSpeaking, setIsSpeaking] = useState(false);

  if (!currentResult) {
    return (
      <div className="page-container flex items-center justify-center">
        <div className="text-center glass-card p-12">
          <ShieldAlert className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="font-display text-2xl font-bold text-foreground mb-2">No Disease Risk Data</h2>
          <p className="text-muted-foreground mb-6">Run a water quality analysis first to see disease risk assessment.</p>
          <Link to="/analyze" className="glow-button">Go to Analysis</Link>
        </div>
      </div>
    );
  }

  const handleVoiceAll = () => {
    if (isSpeaking) { stopSpeaking(); setIsSpeaking(false); }
    else {
      const text = generateDiseaseVoiceReport(currentResult.diseaseRisks, language);
      speakText(text, language, () => setIsSpeaking(false));
      setIsSpeaking(true);
    }
  };

  const handleVoiceSingle = (disease: typeof currentResult.diseaseRisks[0]) => {
    stopSpeaking();
    const ta = DISEASE_TRANSLATIONS_TA[disease.disease];
    let text: string;
    if (language === 'ta' && ta) {
      const risk = disease.riskLevel === 'critical' ? 'மிகவும் ஆபத்தான' : disease.riskLevel === 'high' ? 'அதிக' : disease.riskLevel === 'medium' ? 'மிதமான' : 'குறைந்த';
      text = `${ta.disease}. ஆபத்து நிலை ${risk}. ${ta.description} அறிகுறிகள்: ${ta.symptoms.join(', ')}. தடுப்பு: ${ta.prevention.join(', ')}. பரிந்துரைக்கப்பட்ட தீர்வு: ${ta.solution}`;
    } else {
      text = `${disease.disease}. Risk level: ${disease.riskLevel}, ${disease.riskPercentage} percent. ${disease.description} Symptoms include ${disease.symptoms.join(', ')}. Prevention: ${disease.prevention.join(', ')}. Recommended solution: ${disease.solution}`;
    }
    speakText(text, language);
  };

  const getContent = (disease: typeof currentResult.diseaseRisks[0]) => {
    if (language === 'ta') {
      const ta = DISEASE_TRANSLATIONS_TA[disease.disease];
      if (ta) return ta;
    }
    return { disease: disease.disease, description: disease.description, symptoms: disease.symptoms, prevention: disease.prevention, solution: disease.solution };
  };

  return (
    <div className="page-container">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center justify-between flex-wrap gap-4 mb-2">
            <div className="flex items-center gap-3"><ShieldAlert className="h-8 w-8 text-primary" /><h1 className="section-heading">Disease Risk <span className="gradient-text">Assessment</span></h1></div>
            <div className="flex items-center gap-3">
              <LanguageSelector />
              <button onClick={handleVoiceAll} className="glow-button-outline flex items-center gap-2 !text-sm">
                {isSpeaking ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                {isSpeaking ? 'Stop' : language === 'ta' ? 'அனைத்தையும் கேளுங்கள்' : 'Listen to All'}
              </button>
            </div>
          </div>
          <p className="text-muted-foreground mb-8">{language === 'ta' ? 'உங்கள் நீர் தர பகுப்பாய்வின் அடிப்படையில் நீரால் பரவும் நோய் அபாயங்கள்.' : 'Potential waterborne disease risks based on your water quality analysis.'}</p>
        </motion.div>

        <div className="space-y-6">
          {currentResult.diseaseRisks.map((disease, i) => {
            const colors = riskColors[disease.riskLevel];
            const content = getContent(disease);
            return (
              <motion.div key={disease.disease} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.15 }} className={`glass-card border ${colors.border} overflow-hidden`}>
                <div className="p-6 flex items-center justify-between flex-wrap gap-4 border-b border-border/30">
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg ${colors.bg} flex items-center justify-center`}><AlertTriangle className={`h-5 w-5 ${colors.text}`} /></div>
                    <div>
                      <h3 className="font-display text-xl font-bold text-foreground">{content.disease}</h3>
                      <span className={`text-sm ${colors.text}`}>{language === 'ta' ? colors.labelTa : colors.label} — {disease.riskPercentage}%</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-48">
                      <div className="w-full h-3 rounded-full bg-secondary overflow-hidden">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${disease.riskPercentage}%` }} transition={{ delay: 0.3 + i * 0.15, duration: 0.8 }} className={`h-full rounded-full ${disease.riskLevel === 'critical' ? 'bg-danger' : disease.riskLevel === 'high' ? 'bg-warning' : disease.riskLevel === 'medium' ? 'bg-primary' : 'bg-safe'}`} />
                      </div>
                    </div>
                    <button onClick={() => handleVoiceSingle(disease)} className="p-2 rounded-lg border border-primary/30 text-primary hover:bg-primary/10 transition-colors" title={language === 'ta' ? 'கேளுங்கள்' : 'Listen'}><Volume2 className="h-4 w-4" /></button>
                  </div>
                </div>
                <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <div className="flex items-center gap-2 mb-2"><Stethoscope className="h-4 w-4 text-primary" /><span className="font-display font-semibold text-foreground text-sm">{language === 'ta' ? 'பற்றி' : 'About'}</span></div>
                    <p className="text-sm text-muted-foreground mb-4 leading-relaxed">{content.description}</p>
                    <div className="flex items-center gap-2 mb-2"><Heart className="h-4 w-4 text-danger" /><span className="font-display font-semibold text-foreground text-sm">{language === 'ta' ? 'அறிகுறிகள்' : 'Symptoms'}</span></div>
                    <ul className="space-y-1">{content.symptoms.map(s => <li key={s} className="text-sm text-muted-foreground flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-danger/60" />{s}</li>)}</ul>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 mb-2"><Droplets className="h-4 w-4 text-safe" /><span className="font-display font-semibold text-foreground text-sm">{language === 'ta' ? 'தடுப்பு' : 'Prevention'}</span></div>
                    <ul className="space-y-1 mb-4">{content.prevention.map(p => <li key={p} className="text-sm text-muted-foreground flex items-center gap-2"><div className="w-1.5 h-1.5 rounded-full bg-safe/60" />{p}</li>)}</ul>
                    <div className="glass-card p-4 bg-primary/5">
                      <span className="font-display font-semibold text-foreground text-sm block mb-1">{language === 'ta' ? 'பரிந்துரைக்கப்பட்ட தீர்வு' : 'Recommended Solution'}</span>
                      <p className="text-sm text-muted-foreground leading-relaxed">{content.solution}</p>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
