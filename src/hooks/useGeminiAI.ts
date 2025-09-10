// hooks/useGeminiAI.ts
import { useState, useEffect, useCallback } from 'react';
import { GeminiAIService } from '../services/geminiAi';
import { StorageManager } from '../utils/storage';
import config from '../config/env';

interface UseGeminiAIReturn {
  service: GeminiAIService | null;
  isConnected: boolean;
  isLoading: boolean;
  error: string | null;
  apiKey: string;
  model: string;
  setApiKey: (key: string) => void;
  setModel: (model: string) => void;
  testConnection: () => Promise<boolean>;
  clearError: () => void;
}

export const useGeminiAI = (): UseGeminiAIReturn => {
  const [service, setService] = useState<GeminiAIService | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [apiKey, setApiKey] = useState(() => 
    StorageManager.getItem(config.app.storageKeys.geminiApiKey, '')
  );
  const [model, setModel] = useState(() => 
    StorageManager.getItem(config.app.storageKeys.geminiModel, config.gemini.model)
  );

  // Initialize service when apiKey or model changes
  useEffect(() => {
    if (apiKey.trim()) {
      try {
        const newService = new GeminiAIService(apiKey, model);
        setService(newService);
        StorageManager.setItem(config.app.storageKeys.geminiApiKey, apiKey);
        StorageManager.setItem(config.app.storageKeys.geminiModel, model);
        setError(null);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to initialize AI service');
        setService(null);
      }
    } else {
      setService(null);
      setIsConnected(false);
    }
  }, [apiKey, model]);

  const testConnection = useCallback(async (): Promise<boolean> => {
    if (!service) return false;

    setIsLoading(true);
    setError(null);

    try {
      const connected = await service.testConnection();
      setIsConnected(connected);
      if (!connected) {
        setError('Gagal terhubung ke Gemini AI. Periksa API key Anda.');
      }
      return connected;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Connection test failed';
      setError(errorMessage);
      setIsConnected(false);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [service]);

  const handleSetApiKey = useCallback((key: string) => {
    setApiKey(key);
    setError(null);
  }, []);

  const handleSetModel = useCallback((newModel: string) => {
    setModel(newModel);
    setError(null);
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  return {
    service,
    isConnected,
    isLoading,
    error,
    apiKey,
    model,
    setApiKey: handleSetApiKey,
    setModel: handleSetModel,
    testConnection,
    clearError
  };
};