// components/notes/NoteForm.tsx
import React, { useState } from 'react';
import { Plus, Clock } from 'lucide-react';
import { Note } from '@/types';

interface NoteFormProps {
  selectedDate: Date | null;
  onAddNote: (note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>) => void;
}

interface FormData {
  title: string;
  content: string;
  time: string;
}

const NoteForm: React.FC<NoteFormProps> = ({ selectedDate, onAddNote }) => {
  const [formData, setFormData] = useState<FormData>({
    title: '',
    content: '',
    time: ''
  });
  
  const handleInputChange = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData(prev => ({
      ...prev,
      [field]: e.target.value
    }));
  };
  
  const handleSubmit = (): void => {
    if (!selectedDate || !formData.title.trim() || !formData.content.trim()) {
      alert('Silakan pilih tanggal dan isi semua field!');
      return;
    }
    
    const newNote: Omit<Note, 'id' | 'createdAt' | 'updatedAt'> = {
      date: selectedDate,
      title: formData.title.trim(),
      content: formData.content.trim(),
      time: formData.time || '00:00'
    };
    
    onAddNote(newNote);
    setFormData({ title: '', content: '', time: '' });
  };
  
  const handleKeyPress = (e: React.KeyboardEvent): void => {
    if (e.key === 'Enter' && e.ctrlKey) {
      handleSubmit();
    }
  };
  
  return (
    <div className="bg-white rounded-lg shadow-md p-4 mt-4">
      <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
        <Plus className="h-5 w-5" />
        Tambah Note
      </h3>
      
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Judul
          </label>
          <input
            type="text"
            value={formData.title}
            onChange={handleInputChange('title')}
            onKeyPress={handleKeyPress}
            placeholder="Masukkan judul note..."
            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Waktu
          </label>
          <div className="relative">
            <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400 pointer-events-none" />
            <input
              type="time"
              value={formData.time}
              onChange={handleInputChange('time')}
              className="w-full pl-10 pr-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
              style={{ 
                colorScheme: 'light',
                WebkitAppearance: 'none',
                MozAppearance: 'textfield'
              }}
            />
          </div>
        </div>
        
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Isi Note
          </label>
          <textarea
            value={formData.content}
            onChange={handleInputChange('content')}
            onKeyPress={handleKeyPress}
            placeholder="Tuliskan isi note Anda..."
            rows={4}
            className="w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
          />
        </div>
        
        <button
          onClick={handleSubmit}
          disabled={!selectedDate}
          className={`
            w-full py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2
            ${selectedDate 
              ? 'bg-blue-500 text-white hover:bg-blue-600' 
              : 'bg-gray-300 text-gray-500 cursor-not-allowed'
            }
          `}
        >
          <Plus className="h-4 w-4" />
          Tambah Note
        </button>
        
        {!selectedDate && (
          <p className="text-sm text-gray-500 text-center">
            Pilih tanggal terlebih dahulu untuk menambah note
          </p>
        )}
      </div>
    </div>
  );
};

export default NoteForm;