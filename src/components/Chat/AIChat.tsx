// components/Chat/AIChat.tsx
import React, { useState, useRef, useEffect } from 'react';
import { MessageCircle, Send, Bot, User, Settings } from 'lucide-react';
import { Note, Message } from '../../types';

interface AIChatProps {
  notes: Note[];
}

// Gemini AI Configuration
interface GeminiConfig {
  apiKey: string;
  model: string;
}

// Gemini API service
class GeminiAIService {
  private apiKey: string;
  private model: string;
  private apiUrl: string;

  constructor(config: GeminiConfig) {
    this.apiKey = config.apiKey;
    this.model = config.model || 'gemini-1.5-flash';
    this.apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent`;
  }

  async generateResponse(message: string, context: string): Promise<string> {
    try {
      const prompt = `Anda adalah asisten AI yang membantu mengelola jadwal dan catatan. 
      
Konteks data pengguna:
${context}

Pertanyaan pengguna: ${message}

Berikan jawaban yang membantu dalam bahasa Indonesia. Jika pengguna menanyakan tentang jadwal, gunakan data yang tersedia. Jika tidak ada data yang relevan, berikan saran yang konstruktif.`;

      const response = await fetch(`${this.apiUrl}?key=${this.apiKey}`, {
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
        const errorData = await response.json();
        throw new Error(`Gemini API Error: ${response.status} - ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      return data.candidates?.[0]?.content?.parts?.[0]?.text || 'Maaf, saya tidak dapat memberikan jawaban saat ini.';
      
    } catch (error) {
      console.error('Error calling Gemini API:', error);
      return 'Maaf, terjadi kesalahan saat menghubungi AI. Pastikan koneksi internet Anda stabil dan token API valid.';
    }
  }
}

// Simple fallback AI response generator
const generateFallbackResponse = (message: string, notes: Note[]): string => {
  const lowerMessage = message.toLowerCase().trim();
  
  if (!lowerMessage) {
    return 'Saya dapat membantu Anda dengan jadwal dan note. Ada yang ingin ditanyakan?';
  }
  
  if (lowerMessage.match(/^(hai|halo|hello|hi|selamat)/)) {
    return 'Halo! Ada yang bisa saya bantu dengan jadwal atau note Anda?';
  }
  
  const today = new Date();
  const todayNotes = notes.filter(note => 
    note.date.toDateString() === today.toDateString()
  );
  
  if (lowerMessage.match(/(hari ini|today|jadwal.*hari ini)/)) {
    if (todayNotes.length === 0) {
      return 'Anda tidak memiliki jadwal untuk hari ini. Waktu yang tepat untuk bersantai!';
    }
    
    const todaySchedule = todayNotes
      .sort((a, b) => a.time.localeCompare(b.time))
      .map(note => `• ${note.time} - ${note.title}`)
      .join('\n');
    
    return `Jadwal Anda hari ini (${todayNotes.length} item):\n\n${todaySchedule}`;
  }
  
  return 'Silakan atur token Gemini AI untuk pengalaman yang lebih baik, atau gunakan pertanyaan sederhana seperti "jadwal hari ini".';
};

const AIChat: React.FC<AIChatProps> = ({ notes }) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 1,
      sender: 'ai',
      text: 'Halo! Saya asisten AI Anda. Saya bisa membantu Anda mengecek jadwal, mengingatkan tentang note, atau menjawab pertanyaan lainnya. Ada yang bisa saya bantu?',
      timestamp: new Date()
    }
  ]);
  const [inputMessage, setInputMessage] = useState<string>('');
  const [isTyping, setIsTyping] = useState<boolean>(false);
  const [showSettings, setShowSettings] = useState<boolean>(false);
  const [geminiConfig, setGeminiConfig] = useState<GeminiConfig>({
    apiKey: localStorage.getItem('gemini-api-key') || '',
    model: localStorage.getItem('gemini-model') || 'gemini-1.5-flash'
  });
  const [geminiService, setGeminiService] = useState<GeminiAIService | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Initialize Gemini service when config changes
  useEffect(() => {
    if (geminiConfig.apiKey) {
      setGeminiService(new GeminiAIService(geminiConfig));
    } else {
      setGeminiService(null);
    }
  }, [geminiConfig]);
  
  const scrollToBottom = (): void => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  
  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Generate context from notes data
  const generateContext = (): string => {
    const today = new Date();
    const todayNotes = notes.filter(note => 
      note.date.toDateString() === today.toDateString()
    );
    const upcomingNotes = notes.filter(note => {
      const noteDateTime = new Date(note.date.toDateString() + ' ' + note.time);
      return noteDateTime > new Date();
    }).slice(0, 10); // Limit to 10 upcoming notes

    let context = `Data Catatan Pengguna:
- Total catatan: ${notes.length}
- Catatan hari ini: ${todayNotes.length}
- Catatan mendatang: ${upcomingNotes.length}

`;

    if (todayNotes.length > 0) {
      context += `Jadwal Hari Ini:\n`;
      todayNotes
        .sort((a, b) => a.time.localeCompare(b.time))
        .forEach(note => {
          context += `- ${note.time}: ${note.title} (${note.content || 'Tanpa deskripsi'})\n`;
        });
      context += '\n';
    }

    if (upcomingNotes.length > 0) {
      context += `Jadwal Mendatang:\n`;
      upcomingNotes.forEach(note => {
        const dateStr = note.date.toLocaleDateString('id-ID');
        context += `- ${dateStr} ${note.time}: ${note.title} (${note.content || 'Tanpa deskripsi'})\n`;
      });
    }

    return context;
  };
  
  const handleSendMessage = async (): Promise<void> => {
    if (!inputMessage.trim()) return;
    
    const userMessage: Message = {
      id: Date.now(),
      sender: 'user',
      text: inputMessage.trim(),
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsTyping(true);
    
    const messageText = inputMessage.trim();
    setInputMessage('');
    
    try {
      let responseText: string;
      
      if (geminiService && geminiConfig.apiKey) {
        const context = generateContext();
        responseText = await geminiService.generateResponse(messageText, context);
      } else {
        // Fallback to simple responses if no Gemini config
        responseText = generateFallbackResponse(messageText, notes);
      }
      
      const aiResponse: Message = {
        id: Date.now() + 1,
        sender: 'ai',
        text: responseText,
        timestamp: new Date()
      };
      
      setMessages(prev => [...prev, aiResponse]);
    } catch (error) {
      console.error('Error generating AI response:', error);
      const errorResponse: Message = {
        id: Date.now() + 1,
        sender: 'ai',
        text: 'Maaf, terjadi kesalahan. Silakan coba lagi atau periksa pengaturan API.',
        timestamp: new Date()
      };
      setMessages(prev => [...prev, errorResponse]);
    } finally {
      setIsTyping(false);
    }
  };
  
  const handleKeyPress = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleSaveConfig = (): void => {
    localStorage.setItem('gemini-api-key', geminiConfig.apiKey);
    localStorage.setItem('gemini-model', geminiConfig.model);
    setShowSettings(false);
  };
  
  const formatTime = (timestamp: Date): string => {
    return timestamp.toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };
  
  const quickQuestions: string[] = [
    "Apa jadwal saya hari ini?",
    "Adakah jadwal besok?",
    "Berapa total note saya?",
    "Apa yang harus saya lakukan minggu ini?"
  ];
  
  const handleQuickQuestion = (question: string): void => {
    setInputMessage(question);
  };
  
  return (
    <div className="bg-white rounded-lg shadow-md p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          AI Assistant
          {geminiService && <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Gemini</span>}
        </h3>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setShowSettings(!showSettings)}
            className="p-1 hover:bg-gray-100 rounded"
            title="Pengaturan AI"
          >
            <Settings className="h-4 w-4" />
          </button>
          <div className="flex items-center gap-1">
            <div className={`w-2 h-2 rounded-full animate-pulse ${geminiService ? 'bg-green-500' : 'bg-yellow-500'}`}></div>
            <span className="text-xs text-gray-500">
              {geminiService ? 'Gemini AI' : 'Basic Mode'}
            </span>
          </div>
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <div className="mb-4 p-3 bg-gray-50 rounded-lg border">
          <h4 className="font-medium mb-2">Pengaturan Gemini AI</h4>
          <div className="space-y-2">
            <div>
              <label className="block text-xs text-gray-600 mb-1">API Key</label>
              <input
                type="password"
                value={geminiConfig.apiKey}
                onChange={(e) => setGeminiConfig(prev => ({...prev, apiKey: e.target.value}))}
                placeholder="Masukkan Gemini API Key"
                className="w-full text-xs p-2 border rounded focus:ring-1 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-xs text-gray-600 mb-1">Model</label>
              <select
                value={geminiConfig.model}
                onChange={(e) => setGeminiConfig(prev => ({...prev, model: e.target.value}))}
                className="w-full text-xs p-2 border rounded focus:ring-1 focus:ring-blue-500"
              >
                <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
                <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
                <option value="gemini-1.0-pro">Gemini 1.0 Pro</option>
              </select>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleSaveConfig}
                className="text-xs px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600"
              >
                Simpan
              </button>
              <button
                onClick={() => setShowSettings(false)}
                className="text-xs px-3 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400"
              >
                Batal
              </button>
            </div>
          </div>
          <p className="text-xs text-gray-500 mt-2">
            Dapatkan API key gratis di: <a href="https://makersuite.google.com/app/apikey" target="_blank" rel="noopener noreferrer" className="text-blue-500 underline">Google AI Studio</a>
          </p>
        </div>
      )}
      
      {/* Quick Questions */}
      {messages.length <= 1 && (
        <div className="mb-4">
          <p className="text-xs text-gray-500 mb-2">Pertanyaan cepat:</p>
          <div className="grid grid-cols-1 gap-1">
            {quickQuestions.map((question, index) => (
              <button
                key={index}
                onClick={() => handleQuickQuestion(question)}
                className="text-left text-xs p-2 bg-gray-50 hover:bg-gray-100 rounded text-blue-600 transition-colors"
              >
                {question}
              </button>
            ))}
          </div>
        </div>
      )}
      
      {/* Messages Container */}
      <div className="flex-1 overflow-y-auto mb-4 space-y-3 max-h-96 min-h-64">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex items-start gap-2 ${
              message.sender === 'user' ? 'flex-row-reverse' : 'flex-row'
            }`}
          >
            <div className={`
              flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center text-white text-xs
              ${message.sender === 'user' ? 'bg-blue-500' : 'bg-green-500'}
            `}>
              {message.sender === 'user' ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
            </div>
            
            <div className={`
              max-w-xs lg:max-w-md px-4 py-2 rounded-lg text-sm whitespace-pre-line
              ${message.sender === 'user' 
                ? 'bg-blue-500 text-white rounded-tr-none' 
                : 'bg-gray-100 text-gray-800 rounded-tl-none'
              }
            `}>
              <div>{message.text}</div>
              <div className={`
                text-xs mt-1 opacity-70
                ${message.sender === 'user' ? 'text-blue-100' : 'text-gray-500'}
              `}>
                {formatTime(message.timestamp)}
              </div>
            </div>
          </div>
        ))}
        
        {/* Typing Indicator */}
        {isTyping && (
          <div className="flex items-start gap-2">
            <div className="flex-shrink-0 w-8 h-8 rounded-full bg-green-500 flex items-center justify-center text-white text-xs">
              <Bot className="h-4 w-4" />
            </div>
            <div className="bg-gray-100 text-gray-800 px-4 py-2 rounded-lg rounded-tl-none text-sm">
              <div className="flex items-center gap-1">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                  <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
                </div>
                <span className="ml-2 text-xs text-gray-500">AI sedang mengetik...</span>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>
      
      {/* Input Area */}
      <div className="flex gap-2">
        <textarea
          value={inputMessage}
          onChange={(e) => setInputMessage(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder={geminiService ? "Tanya apa saja tentang jadwal Anda..." : "Tanya tentang jadwal atau atur API key untuk fitur lengkap..."}
          rows={1}
          className="flex-1 p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none max-h-24"
          style={{
            minHeight: '40px',
            height: 'auto'
          }}
        />
        <button
          onClick={handleSendMessage}
          disabled={!inputMessage.trim() || isTyping}
          className={`
            p-2 rounded-lg transition-colors flex-shrink-0
            ${!inputMessage.trim() || isTyping
              ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
              : 'bg-blue-500 text-white hover:bg-blue-600'
            }
          `}
        >
          <Send className="h-4 w-4" />
        </button>
      </div>
      
      <p className="text-xs text-gray-400 mt-2 text-center">
        {geminiService 
          ? 'Didukung oleh Google Gemini AI' 
          : 'Mode dasar - atur API key untuk fitur AI lengkap'
        }
      </p>
    </div>
  );
};

export default AIChat;