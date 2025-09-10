// config/env.ts
export interface AppConfig {
  gemini: {
    apiKey?: string;
    model: string;
    apiUrl: string;
  };
  app: {
    name: string;
    version: string;
    storageKeys: {
      notes: string;
      settings: string;
      geminiApiKey: string;
      geminiModel: string;
    };
  };
}

const config: AppConfig = {
  gemini: {
    apiKey: process.env.NEXT_PUBLIC_GEMINI_API_KEY || undefined,
    model: process.env.NEXT_PUBLIC_GEMINI_MODEL || 'gemini-1.5-flash',
    apiUrl: 'https://generativelanguage.googleapis.com/v1beta/models'
  },
  app: {
    name: 'My Note App',
    version: '1.0.0',
    storageKeys: {
      notes: 'my-note-app-notes',
      settings: 'my-note-app-settings',
      geminiApiKey: 'gemini-api-key',
      geminiModel: 'gemini-model'
    }
  }
};

export default config;