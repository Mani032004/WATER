import React, { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from 'react';
import { analysisApiService, type AnalysisHistoryEntry, type BatchHistoryEntry } from '@/services/analysisApi';
import type { WaterParameters, PredictionResult } from '@/services/mlPrediction';
import { useAuth } from './AuthContext';

interface AnalysisEntry { id: string; parameters: WaterParameters; result: PredictionResult; timestamp: string; }
export interface BatchResultEntry { params: WaterParameters; safe: boolean; wqi: number; result: PredictionResult; }

interface AnalysisContextType {
  currentResult: PredictionResult | null;
  currentParams: WaterParameters | null;
  history: AnalysisEntry[];
  isLoading: boolean;
  error: string | null;
  setAnalysis: (params: WaterParameters, result: PredictionResult) => void;
  clearCurrent: () => void;
  loadHistory: () => Promise<void>;
  batchResults: BatchResultEntry[];
  setBatchResults: React.Dispatch<React.SetStateAction<BatchResultEntry[]>>;
  batchDatasetRows: WaterParameters[];
  setBatchDatasetRows: React.Dispatch<React.SetStateAction<WaterParameters[]>>;
  batchProcessedCount: number;
  setBatchProcessedCount: React.Dispatch<React.SetStateAction<number>>;
  batchHistory: BatchHistoryEntry[];
  loadBatchHistory: () => Promise<void>;
  uploadBatchFile: (file: File) => Promise<void>;
}

const AnalysisContext = createContext<AnalysisContextType | undefined>(undefined);

export function AnalysisProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [currentResult, setCurrentResult] = useState<PredictionResult | null>(null);
  const [currentParams, setCurrentParams] = useState<WaterParameters | null>(null);
  const [history, setHistory] = useState<AnalysisEntry[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [batchResults, setBatchResults] = useState<BatchResultEntry[]>([]);
  const [batchDatasetRows, setBatchDatasetRows] = useState<WaterParameters[]>([]);
  const [batchProcessedCount, setBatchProcessedCount] = useState(0);
  const [batchHistory, setBatchHistory] = useState<BatchHistoryEntry[]>([]);

  // Load history when user logs in
  useEffect(() => {
    if (isAuthenticated) {
      loadHistory();
      loadBatchHistory();
    } else {
      setHistory([]);
      setBatchHistory([]);
    }
  }, [isAuthenticated]);

  const loadHistory = useCallback(async () => {
    if (!isAuthenticated) return;

    setIsLoading(true);
    setError(null);
    try {
      const apiHistory = await analysisApiService.getAnalysisHistory();
      const formattedHistory: AnalysisEntry[] = apiHistory.map(entry => ({
        id: entry.id,
        parameters: {
          ph: entry.result.ph || 7,
          hardness: entry.result.hardness || 100,
          tds: entry.result.tds || 200,
          chloramines: entry.result.chloramines || 2,
          sulfate: entry.result.sulfate || 100,
          conductivity: entry.result.conductivity || 200,
          organicCarbon: entry.result.organicCarbon || 1,
          trihalomethanes: entry.result.trihalomethanes || 50,
          turbidity: entry.result.turbidity || 2,
        },
        result: entry.result,
        timestamp: entry.createdAt,
      }));
      setHistory(formattedHistory);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load history');
    } finally {
      setIsLoading(false);
    }
  }, [isAuthenticated]);

  const loadBatchHistory = useCallback(async () => {
    if (!isAuthenticated) return;

    try {
      const history = await analysisApiService.getBatchHistory();
      setBatchHistory(history);
    } catch (err) {
      console.error('Failed to load batch history:', err);
    }
  }, [isAuthenticated]);

  const setAnalysis = useCallback(async (params: WaterParameters, result: PredictionResult) => {
    setCurrentParams(params);
    setCurrentResult(result);

    // Add to local history immediately for UI responsiveness
    const entry: AnalysisEntry = {
      id: crypto.randomUUID(),
      parameters: params,
      result,
      timestamp: new Date().toISOString()
    };
    setHistory(prev => [entry, ...prev].slice(0, 50));

    // The backend call is handled by the component that calls this
  }, []);

  const clearCurrent = useCallback(() => {
    setCurrentResult(null);
    setCurrentParams(null);
  }, []);

  const uploadBatchFile = useCallback(async (file: File) => {
    setIsLoading(true);
    setError(null);
    try {
      const response = await analysisApiService.uploadBatchFile(file);
      const results: BatchResultEntry[] = response.results.map(item => ({
        params: item.params,
        safe: item.isSafe,
        wqi: item.waterQualityIndex,
        result: item,
      }));
      setBatchResults(results);
      setBatchProcessedCount(response.totalSamples);
      // Reload batch history to include the new upload
      await loadBatchHistory();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed');
    } finally {
      setIsLoading(false);
    }
  }, [loadBatchHistory]);

  return (
    <AnalysisContext.Provider value={{
      currentResult,
      currentParams,
      history,
      isLoading,
      error,
      setAnalysis,
      clearCurrent,
      loadHistory,
      batchResults,
      setBatchResults,
      batchDatasetRows,
      setBatchDatasetRows,
      batchProcessedCount,
      setBatchProcessedCount,
      batchHistory,
      loadBatchHistory,
      uploadBatchFile,
    }}>
      {children}
    </AnalysisContext.Provider>
  );
}

export function useAnalysis() {
  const context = useContext(AnalysisContext);
  if (!context) throw new Error('useAnalysis must be used within AnalysisProvider');
  return context;
}
