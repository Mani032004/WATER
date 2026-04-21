import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Upload, Play, Pause, SkipForward, CheckCircle2, RotateCcw, Eye, Database, FlaskConical, Info } from 'lucide-react';
import { PARAMETER_INFO, predictWaterQuality, parseCSV, type WaterParameters } from '@/services/mlPrediction';
import { useAnalysis } from '@/context/AnalysisContext';
import { useAuth } from '@/context/AuthContext';
import { analysisApiService } from '@/services/analysisApi';

const defaultParams: WaterParameters = { ph: 7.0, hardness: 200, tds: 300, chloramines: 3.0, sulfate: 200, conductivity: 300, organicCarbon: 10, trihalomethanes: 60, turbidity: 3.0 };
const PARAM_KEYS = Object.keys(PARAMETER_INFO) as Array<keyof WaterParameters>;

export default function BulkUploadPage() {
  const [params, setParams] = useState<WaterParameters>(defaultParams);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();
  const { setAnalysis, batchResults, setBatchResults, batchDatasetRows: datasetRows, setBatchDatasetRows: setDatasetRows, batchProcessedCount, setBatchProcessedCount } = useAnalysis();
  const { isAuthenticated } = useAuth();
  const uploadedFilenameRef = useRef<string>('batch.csv');

  const [currentRowIndex, setCurrentRowIndex] = useState(-1);
  const [fillPhase, setFillPhase] = useState<'idle' | 'filling' | 'filled' | 'analyzing' | 'done'>('idle');
  const [fillingParamIndex, setFillingParamIndex] = useState(-1);
  const [isAutoRunning, setIsAutoRunning] = useState(false);
  const autoRunRef = useRef(false);
  const processedCountRef = useRef(0);
  const savedRef = useRef(false);

  const isBatchMode = datasetRows.length > 0;
  const totalRows = datasetRows.length;
  const progress = totalRows > 0 ? Math.round((batchResults.length / totalRows) * 100) : 0;
  const allDone = batchResults.length === totalRows && totalRows > 0;
  const safeCount = batchResults.filter(r => r.safe).length;
  const unsafeCount = batchResults.filter(r => !r.safe).length;

  // Save to backend DB when all samples are processed — handled inside runNext

  const viewSampleResult = (index: number) => {
    const r = batchResults[index];
    if (r) { setAnalysis(r.params, r.result); navigate('/results'); }
  };

  const fillRow = useCallback(async (rowIndex: number) => {
    if (rowIndex >= datasetRows.length) return;
    const row = datasetRows[rowIndex];
    setCurrentRowIndex(rowIndex);
    setFillPhase('filling');
    for (let i = 0; i < PARAM_KEYS.length; i++) {
      setFillingParamIndex(i);
      const key = PARAM_KEYS[i];
      setParams(prev => ({ ...prev, [key]: row[key] }));
      await new Promise(r => setTimeout(r, 150));
    }
    setFillingParamIndex(-1);
    setFillPhase('filled');
  }, [datasetRows]);

  useEffect(() => {
    if (!isAutoRunning) return;
    autoRunRef.current = true;
    const runNext = async () => {
      const nextIndex = processedCountRef.current;
      if (nextIndex >= datasetRows.length || !autoRunRef.current) { setIsAutoRunning(false); autoRunRef.current = false; return; }
      await fillRow(nextIndex);
      if (!autoRunRef.current) return;
      await new Promise(r => setTimeout(r, 400));
      if (!autoRunRef.current) return;
      setIsAnalyzing(true);
      setFillPhase('analyzing');
      await new Promise(r => setTimeout(r, 800));
      if (!autoRunRef.current) return;
      const result = predictWaterQuality(datasetRows[nextIndex]);
      setAnalysis(datasetRows[nextIndex], result);
      const newEntry = { params: datasetRows[nextIndex], safe: result.isSafe, wqi: result.waterQualityIndex, result };
      setBatchResults(prev => {
        const updated = [...prev, newEntry];
        // Save to DB when last sample is done
        const isLast = updated.length === datasetRows.length;
        if (isLast && isAuthenticated && !savedRef.current) {
          savedRef.current = true;
          const avgWqi = updated.reduce((s, r) => s + r.wqi, 0) / updated.length;
          analysisApiService.saveBatchResults({
            filename: uploadedFilenameRef.current,
            totalSamples: updated.length,
            safeCount: updated.filter(r => r.safe).length,
            unsafeCount: updated.filter(r => !r.safe).length,
            avgWqi: Math.round(avgWqi * 10) / 10,
            results: updated.map(r => ({ params: r.params, ...r.result })),
          }).then(() => console.log('Batch saved to DB'))
            .catch(err => console.error('Failed to save batch:', err));
        }
        return updated;
      });
      processedCountRef.current = nextIndex + 1;
      setBatchProcessedCount(nextIndex + 1);
      setIsAnalyzing(false);
      setFillPhase('done');
      await new Promise(r => setTimeout(r, 300));
      if (!autoRunRef.current) return;
      runNext();
    };
    runNext();
    return () => { autoRunRef.current = false; };
  }, [isAutoRunning]);

  const handleCSVUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);

    try {
      const text = await file.text();
      const rows = parseCSV(text);
      if (rows.length === 0) {
        setUploadError('No valid samples found. Check your CSV columns match: ph, hardness, tds, chloramines, sulfate, conductivity, organic_carbon, trihalomethanes, turbidity');
        return;
      }
      // Reset state for new upload
      setBatchResults([]);
      processedCountRef.current = 0;
      savedRef.current = false;
      setBatchProcessedCount(0);
      setCurrentRowIndex(-1);
      setFillPhase('idle');
      setParams(defaultParams);
      // Load rows and auto-start
      uploadedFilenameRef.current = file.name;
      setDatasetRows(rows);
      setIsAutoRunning(true);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Failed to read file');
    } finally {
      setIsUploading(false);
    }
  };

  const handlePause = () => { setIsAutoRunning(false); autoRunRef.current = false; };
  const handleResume = () => { if (processedCountRef.current < datasetRows.length) setIsAutoRunning(true); };
  const handleSkip = async () => { if (!isAutoRunning && processedCountRef.current < datasetRows.length) await fillRow(processedCountRef.current); };
  const handleReset = () => {
    setDatasetRows([]); setBatchResults([]);
    processedCountRef.current = 0; setBatchProcessedCount(0);
    setCurrentRowIndex(-1); setFillPhase('idle'); setParams(defaultParams);
    setIsAutoRunning(false); autoRunRef.current = false;
    if (fileRef.current) fileRef.current.value = '';
  };

  return (
    <div className="page-container">
      <div className="max-w-6xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="flex items-center gap-3 mb-2"><Database className="h-8 w-8 text-primary" /><h1 className="section-heading">Bulk Dataset <span className="gradient-text">Upload</span></h1></div>
          <p className="text-muted-foreground mb-8">Upload a CSV dataset for sequential auto-analysis — each sample is auto-filled and analyzed one by one.</p>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-card p-6 mb-8">
          {!isBatchMode ? (
            <div className="flex flex-col items-center justify-center py-12 gap-4">
              <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mb-2"><Upload className="h-10 w-10 text-primary" /></div>
              <h3 className="font-display text-xl font-semibold text-foreground">Upload Your Dataset</h3>
              <p className="text-sm text-muted-foreground text-center max-w-md">Upload a CSV file with water quality parameters. The system will auto-fill and analyze each sample sequentially.</p>
              <button onClick={() => fileRef.current?.click()} disabled={isUploading} className="glow-button flex items-center gap-2 mt-2"><Upload className="h-4 w-4" /> {isUploading ? 'Reading...' : 'Choose CSV File'}</button>
              {uploadError && <p className="text-red-400 text-sm bg-red-500/10 border border-red-500/20 rounded-lg px-4 py-2 text-center max-w-md">{uploadError}</p>}
              <input ref={fileRef} type="file" accept=".csv" onChange={handleCSVUpload} className="hidden" />
            </div>
          ) : (
            <div>
              <div className="flex items-center justify-between flex-wrap gap-4 mb-6">
                <div><h3 className="font-display font-semibold text-foreground mb-1">Dataset Processing</h3><p className="text-sm text-muted-foreground">{totalRows} samples loaded — analyzing sequentially</p></div>
                <div className="flex items-center gap-2">
                  {isAutoRunning ? <button onClick={handlePause} className="glow-button-outline flex items-center gap-2 !text-sm"><Pause className="h-4 w-4" /> Pause</button> : !allDone ? <button onClick={handleResume} className="glow-button flex items-center gap-2 !text-sm"><Play className="h-4 w-4" /> Resume</button> : null}
                  {!isAutoRunning && !allDone && <button onClick={handleSkip} className="glow-button-outline flex items-center gap-2 !text-sm"><SkipForward className="h-4 w-4" /> Fill Next</button>}
                  <button onClick={handleReset} className="glow-button-outline flex items-center gap-2 !text-sm"><RotateCcw className="h-4 w-4" /> Reset</button>
                </div>
              </div>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">{allDone ? <span className="flex items-center gap-1.5 text-emerald-400"><CheckCircle2 className="h-4 w-4" /> All {totalRows} samples analyzed</span> : <>Sample {batchResults.length + 1} of {totalRows} {isAutoRunning && '(auto-running...)'}</>}</span>
                  <span className="text-primary font-mono">{progress}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-secondary overflow-hidden">
                  <motion.div className="h-full rounded-full" style={{ background: 'var(--gradient-primary)' }} animate={{ width: `${progress}%` }} transition={{ duration: 0.3 }} />
                </div>
                {!allDone && currentRowIndex >= 0 && (
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Status:</span>
                    <AnimatePresence mode="wait">
                      <motion.span key={fillPhase} initial={{ opacity: 0, y: 5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }} className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${fillPhase === 'filling' ? 'bg-blue-500/20 text-blue-400' : fillPhase === 'filled' ? 'bg-amber-500/20 text-amber-400' : fillPhase === 'analyzing' ? 'bg-purple-500/20 text-purple-400' : fillPhase === 'done' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-secondary text-muted-foreground'}`}>
                        {fillPhase === 'filling' && '⬇ Filling parameters...'}{fillPhase === 'filled' && '✓ Parameters filled'}{fillPhase === 'analyzing' && '⚙ Analyzing...'}{fillPhase === 'done' && '✓ Complete'}{fillPhase === 'idle' && 'Waiting...'}
                      </motion.span>
                    </AnimatePresence>
                  </div>
                )}
              </div>
              {allDone && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-6">
                  <div className="glass-card p-4 text-center"><p className="text-sm text-muted-foreground">Total Samples</p><p className="text-2xl font-bold text-foreground">{totalRows}</p></div>
                  <div className="glass-card p-4 text-center"><p className="text-sm text-muted-foreground">Safe</p><p className="text-2xl font-bold text-emerald-400">{safeCount}</p></div>
                  <div className="glass-card p-4 text-center"><p className="text-sm text-muted-foreground">Not Safe</p><p className="text-2xl font-bold text-destructive">{unsafeCount}</p></div>
                </div>
              )}
            </div>
          )}
        </motion.div>

        {isBatchMode && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="glass-card p-6 mb-8">
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-display text-lg font-semibold text-foreground"><FlaskConical className="h-5 w-5 inline mr-2 text-primary" />Live Sample Parameters{currentRowIndex >= 0 && <span className="text-sm font-normal text-muted-foreground ml-2">— Row {currentRowIndex + 1}</span>}</h3>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {PARAM_KEYS.map((key, idx) => {
                const info = PARAMETER_INFO[key];
                const isCurrentlyFilling = fillPhase === 'filling' && idx <= fillingParamIndex;
                const justFilled = fillPhase === 'filling' && idx === fillingParamIndex;
                return (
                  <motion.div key={key} animate={justFilled ? { scale: [1, 1.03, 1] } : {}} transition={{ duration: 0.25 }}>
                    <label className="flex items-center gap-1.5 text-sm font-medium text-foreground mb-1.5">{info.label}{info.unit && <span className="text-muted-foreground font-normal">({info.unit})</span>}</label>
                    <input type="number" step="any" value={params[key]} readOnly className={`input-glass transition-all duration-200 ${isCurrentlyFilling ? 'ring-2 ring-primary/50 border-primary/50' : ''} ${justFilled ? 'bg-primary/10' : ''}`} />
                    <div className="flex items-center gap-1 mt-1"><Info className="h-3 w-3 text-muted-foreground" /><span className="text-xs text-muted-foreground">{info.description}</span></div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {batchResults.length > 0 && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="glass-card p-6">
            <h3 className="font-display text-lg font-semibold text-foreground mb-4">Analysis Results ({batchResults.length}/{totalRows})</h3>
            <div className="max-h-96 overflow-y-auto space-y-1.5">
              {batchResults.map((r, i) => (
                <div key={i} className="flex items-center justify-between text-sm py-2.5 px-4 rounded-lg bg-secondary/50 hover:bg-secondary/80 transition-colors">
                  <span className="text-muted-foreground font-medium min-w-[90px]">Sample #{i + 1}</span>
                  <span className="font-mono text-muted-foreground min-w-[80px]">WQI: {r.wqi}</span>
                  <span className={`min-w-[80px] text-center ${r.safe ? 'status-safe' : 'status-danger'}`}>{r.safe ? 'Safe' : 'Not Safe'}</span>
                  <button onClick={() => viewSampleResult(i)} className="glow-button-outline !text-xs !px-3 !py-1 flex items-center gap-1.5"><Eye className="h-3 w-3" /> View Result</button>
                </div>
              ))}
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
}
