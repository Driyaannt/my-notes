// services/geminiAI.ts
import config from '../config/env';

export interface GeminiResponse {
  candidates: Array<{
    content: {
      parts: Array<{
        text: string;
      }>;
    };
  }>;
}

export class GeminiAIService {
  private apiKey: string;
  private model: string;
  private baseUrl: string;

  constructor(apiKey: string, model: string = config.gemini.model) {
    this.apiKey = apiKey;
    this.model = model;
    this.baseUrl = config.gemini.apiUrl;
  }

  private async makeRequest(prompt: string): Promise<GeminiResponse> {
    const url = `${this.baseUrl}/${this.model}:generateContent?key=${this.apiKey}`;
    
    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      })
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(`Gemini API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
    }

    return response.json();
  }

  async generateResponse(message: string, context: string): Promise<string> {
    try {
      const prompt = this.buildPrompt(message, context);
      const response = await this.makeRequest(prompt);
      
      return response.candidates?.[0]?.content?.parts?.[0]?.text || 
             'Maaf, saya tidak dapat memberikan jawaban saat ini.';
             
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      throw error;
    }
  }

  private buildPrompt(message: string, context: string): string {
    return `Anda adalah asisten AI yang membantu mengelola jadwal dan catatan pribadi. 
Berikan jawaban yang membantu, ramah, dan dalam bahasa Indonesia.

Konteks data pengguna:
${context}

Instruksi khusus:
- Jika pengguna menanyakan jadwal/agenda, gunakan data yang tersedia
- Berikan saran praktis jika diminta
- Jawab dengan format yang mudah dibaca
- Gunakan emoji yang relevan untuk membuat respon lebih menarik
- Jika tidak ada data yang relevan, berikan saran yang konstruktif

Pertanyaan pengguna: ${message}

Jawaban:`;
  }

  async testConnection(): Promise<boolean> {
    try {
      const response = await this.generateResponse('Hello', 'Test connection');
      return response.length > 0;
    } catch (error) {
      return false;
    }
  }
}