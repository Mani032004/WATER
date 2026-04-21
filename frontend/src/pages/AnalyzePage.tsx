import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { FlaskConical, Loader2, Info } from 'lucide-react';
import { PARAMETER_INFO, predictWaterQuality, type WaterParameters } from '@/services/mlPrediction';
import { useAnalysis } from '@/context/AnalysisContext';
import { useAuth } from '@/context/AuthContext';
import { analysisApiService } from '@/services/analysisApi';

const emptyParams = { ph: '', hardness: '', tds: '', chloramines: '', sulfate: '', conductivity: '', organicCarbon: '', trihalomethanes: '', turbidity: '' };
const PARAM_KEYS = Object.keys(PARAMETER_INFO) as Array<keyof WaterParameters>;

export default function AnalyzePage() {
  const [params, setParams] = useState<Record<keyof WaterParameters, string>>(emptyParams);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const { setAnalysis } = useAnalysis();
  const { isAuthenticated } = useAuth();

  const handleChange = (key: keyof WaterParameters, value: string) => {
    setParams(prev => ({ ...prev, [key]: value }));
  };

  const handleAnalyze = async () => {
    // Validate all fields are filled
    const missing = PARAM_KEYS.filter(k => params[k] === '' || isNaN(parseFloat(params[k])));
    if (missing.length > 0) {
      setError(`Please fill in all fields: ${missing.map(k => PARAMETER_INFO[k].label).join(', ')}`);
      return;
    }
    const numericParams = Object.fromEntries(
      PARAM_KEYS.map(k => [k, parseFloat(params[k])])
    ) as WaterParameters;

    setIsAnalyzing(true);
    setError(null);
    try {
      let result;
      if (isAuthenticated) {
        const response = await analysisApiService.analyzeWater(numericParams);
        result = {
          isSafe: response.isSafe,
          confidence: response.confidence,
          modelUsed: response.modelUsed,
          waterQualityIndex: response.waterQualityIndex,
          healthRiskScore: response.healthRiskScore,
          parameterImpacts: response.parameterImpacts || [],
          whoComparison: response.whoComparison || [],
          diseaseRisks: response.diseaseRisks || [],
        };
      } else {
        result = predictWaterQuality(numericParams);
      }
      setAnalysis(numericParams, result);
      navigate('/results');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Analysis failed');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="page-container">
      <div className="max-w-5xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-2"><FlaskConical className="h-8 w-8 text-primary" /><h1 className="section-heading">Water Quality <span className="gradient-text">Analysis</span></h1></div>
          <p className="text-muted-foreground mb-8">Enter your water sample parameters below for single sample analysis.</p>
        </motion.div>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6">
          <h3 className="font-display text-lg font-semibold text-foreground mb-6">Sample Parameters</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PARAM_KEYS.map(key => {
              const info = PARAMETER_INFO[key];
              return (
                <div key={key}>
                  <label className="flex items-center gap-1.5 text-sm font-medium text-foreground mb-1.5">{info.label}{info.unit && <span className="text-muted-foreground font-normal">({info.unit})</span>}</label>
                  <input type="number" step="any" value={params[key]} onChange={e => handleChange(key, e.target.value)} className="input-glass" min={info.min} max={info.max} placeholder={`e.g. ${info.min === 0 ? (info.max / 2).toFixed(1) : info.min}`} />
                  <div className="flex items-center gap-1 mt-1"><Info className="h-3 w-3 text-muted-foreground" /><span className="text-xs text-muted-foreground">{info.description}</span></div>
                </div>
              );
            })}
          </div>
          <div className="mt-8 flex flex-col items-center gap-4">
            {error && (
              <div className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2">
                {error}
              </div>
            )}
            <button onClick={handleAnalyze} disabled={isAnalyzing} className="glow-button text-lg !px-10 !py-4 flex items-center gap-3 disabled:opacity-50">
              {isAnalyzing ? <><Loader2 className="h-5 w-5 animate-spin" />Analyzing...</> : <><FlaskConical className="h-5 w-5" />Analyze Sample</>}
            </button>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
