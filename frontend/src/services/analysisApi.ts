import { apiService } from './api';
import type { WaterParameters, PredictionResult } from './mlPrediction';

export interface AnalysisHistoryEntry {
  id: string;
  isSafe: boolean;
  wqi: number;
  confidence: number;
  createdAt: string;
  result: PredictionResult;
}

export interface BatchHistoryEntry {
  id: string;
  filename: string;
  totalSamples: number;
  safeCount: number;
  avgWqi: number;
  createdAt: string;
}

export type AnalysisResponse = PredictionResult & {
  id: string;
};

class AnalysisApiService {
  async analyzeWater(params: WaterParameters): Promise<AnalysisResponse> {
    // Backend expects snake_case field names
    const payload = {
      ph: params.ph,
      hardness: params.hardness,
      tds: params.tds,
      chloramines: params.chloramines,
      sulfate: params.sulfate,
      conductivity: params.conductivity,
      organic_carbon: params.organicCarbon,
      trihalomethanes: params.trihalomethanes,
      turbidity: params.turbidity,
    };
    return apiService.request<AnalysisResponse>('/analysis/predict', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }

  async getAnalysisHistory(): Promise<AnalysisHistoryEntry[]> {
    return apiService.request<AnalysisHistoryEntry[]>('/analysis/history');
  }

  async getAnalysis(analysisId: string): Promise<PredictionResult> {
    const response = await apiService.request<{ id: string } & PredictionResult>(`/analysis/${analysisId}`);
    return response as PredictionResult;
  }

  async uploadBatchFile(file: File): Promise<{
    batchId: string;
    totalSamples: number;
    safeCount: number;
    unsafeCount: number;
    avgWqi: number;
    results: Array<{ params: WaterParameters } & PredictionResult>;
  }> {
    const formData = new FormData();
    formData.append('file', file);

    const response = await fetch('http://localhost:8000/api/batch/upload', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiService.getToken()}`,
      },
      body: formData,
    });

    if (!response.ok) {
      const error = await response.text();
      throw new Error(`Upload failed: ${response.status} - ${error}`);
    }

    return response.json();
  }

  async getBatchHistory(): Promise<BatchHistoryEntry[]> {
    return apiService.request<BatchHistoryEntry[]>('/batch/history');
  }

  async saveBatchResults(payload: {
    filename: string;
    totalSamples: number;
    safeCount: number;
    unsafeCount: number;
    avgWqi: number;
    results: unknown[];
  }): Promise<{ batchId: string }> {
    return apiService.request('/batch/save', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  }
}

export const analysisApiService = new AnalysisApiService();
