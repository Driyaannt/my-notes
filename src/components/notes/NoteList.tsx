// components/notes/NoteList.tsx
import React, { useState } from 'react';
import { Trash2, Edit3, Clock, Calendar, FileText } from 'lucide-react';
import { Note } from '@/types';

interface NoteListProps {
  notes: Note[];
  selectedDate?: Date | undefined;
  onDeleteNote: (noteId: number) => void;
  onEditNote: (note: Note) => void;
  title?: string;
  showAllNotes?: boolean;
  maxHeight?: string;
}

interface EditingNote {
  id: number;
  title: string;
  content: string;
  time: string;
}

const NoteList: React.FC<NoteListProps> = ({ 
  notes, 
  selectedDate,
  onDeleteNote, 
  onEditNote,
  title,
  showAllNotes = false,
  maxHeight = "400px"
}) => {
  const [editingNote, setEditingNote] = useState<EditingNote | null>(null);

  const handleEditStart = (note: Note): void => {
    setEditingNote({
      id: note.id,
      title: note.title,
      content: note.content,
      time: note.time
    });
  };

  const handleEditCancel = (): void => {
    setEditingNote(null);
  };

  const handleEditSave = (): void => {
    if (!editingNote) return;
    
    const originalNote = notes.find(note => note.id === editingNote.id);
    if (!originalNote) return;

    const updatedNote: Note = {
      ...originalNote,
      title: editingNote.title.trim(),
      content: editingNote.content.trim(),
      time: editingNote.time,
      updatedAt: new Date()
    };

    onEditNote(updatedNote);
    setEditingNote(null);
  };

  const handleEditChange = (field: keyof EditingNote) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    if (!editingNote) return;
    
    setEditingNote(prev => prev ? {
      ...prev,
      [field]: e.target.value
    } : null);
  };

  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat('id-ID', {
      weekday: 'short',
      day: '2-digit',
      month: '2-digit',
      year: '2-digit'
    }).format(date);
  };

  const formatTime = (time: string): string => {
    if (!time) return '';
    return time;
  };

  const isToday = (date: Date): boolean => {
    const today = new Date();
    return date.toDateString() === today.toDateString();
  };

  const isPast = (date: Date): boolean => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const noteDate = new Date(date);
    noteDate.setHours(0, 0, 0, 0);
    return noteDate < today;
  };

  // Empty state
  if (notes.length === 0) {
    if (selectedDate && !showAllNotes) {
      return (
        <div className="bg-white rounded-lg shadow-md p-6 text-center h-fit">
          <div className="text-gray-400 mb-3">
            <FileText className="h-8 w-8 mx-auto" />
          </div>
          <h3 className="text-sm font-medium text-gray-700 mb-1">
            {title || 'Tidak ada note'}
          </h3>
          <p className="text-xs text-gray-500">
            Belum ada note untuk tanggal ini.
          </p>
          <p className="text-xs text-gray-400 mt-1">
            Gunakan form di bawah untuk menambah note.
          </p>
        </div>
      );
    }
    
    return (
      <div className="bg-white rounded-lg shadow-md p-6 text-center">
        <div className="text-gray-400 mb-2">
          <Calendar className="h-12 w-12 mx-auto" />
        </div>
        <h3 className="text-lg font-medium text-gray-900 mb-1">Belum ada note</h3>
        <p className="text-gray-500">Pilih tanggal dan tambahkan note pertama Anda!</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow-md p-4 h-fit">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold flex items-center gap-2">
          <FileText className="h-5 w-5" />
          {title || `Daftar Note (${notes.length})`}
        </h3>
        {selectedDate && !showAllNotes && (
          <div className="text-xs text-gray-500">
            {notes.length} note{notes.length > 1 ? 's' : ''}
          </div>
        )}
      </div>
      
      <div 
        className="space-y-3 overflow-y-auto"
        style={{ maxHeight }}
      >
        {notes.map((note) => {
          const noteIsToday = isToday(note.date);
          const noteIsPast = isPast(note.date);
          
          return (
            <div 
              key={note.id} 
              className={`border rounded-lg p-3 transition-all duration-200 hover:shadow-sm ${
                noteIsToday ? 'border-green-300 bg-green-50' :
                noteIsPast ? 'border-gray-200 bg-gray-50' :
                'border-blue-200 bg-blue-50'
              }`}
            >
              {editingNote?.id === note.id ? (
                // Edit mode
                <div className="space-y-3">
                  <input
                    type="text"
                    value={editingNote.title}
                    onChange={handleEditChange('title')}
                    className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Judul note..."
                  />
                  
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4 text-gray-400" />
                    <input
                      type="time"
                      value={editingNote.time}
                      onChange={handleEditChange('time')}
                      className="p-1 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                  
                  <textarea
                    value={editingNote.content}
                    onChange={handleEditChange('content')}
                    rows={2}
                    className="w-full p-2 text-sm border border-gray-300 rounded focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                    placeholder="Isi note..."
                  />
                  
                  <div className="flex gap-2 justify-end">
                    <button
                      onClick={handleEditCancel}
                      className="px-3 py-1 text-xs bg-gray-500 text-white rounded hover:bg-gray-600 transition-colors"
                    >
                      Batal
                    </button>
                    <button
                      onClick={handleEditSave}
                      disabled={!editingNote.title.trim() || !editingNote.content.trim()}
                      className="px-3 py-1 text-xs bg-blue-500 text-white rounded hover:bg-blue-600 disabled:bg-gray-300 transition-colors"
                    >
                      Simpan
                    </button>
                  </div>
                </div>
              ) : (
                // View mode
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-medium text-gray-900 text-sm leading-tight">
                      {note.title}
                    </h4>
                    <div className="flex gap-1 ml-2 flex-shrink-0">
                      <button
                        onClick={() => handleEditStart(note)}
                        className="p-1 text-gray-500 hover:text-blue-600 hover:bg-blue-100 rounded transition-colors"
                        title="Edit note"
                      >
                        <Edit3 className="h-3 w-3" />
                      </button>
                      <button
                        onClick={() => onDeleteNote(note.id)}
                        className="p-1 text-gray-500 hover:text-red-600 hover:bg-red-100 rounded transition-colors"
                        title="Hapus note"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                  
                  <p className="text-gray-700 text-xs mb-3 whitespace-pre-wrap leading-relaxed">
                    {note.content}
                  </p>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <div className="flex items-center gap-3">
                      {showAllNotes && (
                        <span className={`flex items-center gap-1 ${
                          noteIsToday ? 'text-green-600 font-medium' :
                          noteIsPast ? 'text-gray-500' : 'text-blue-600'
                        }`}>
                          <Calendar className="h-3 w-3" />
                          {formatDate(note.date)}
                          {noteIsToday && ' (Hari ini)'}
                        </span>
                      )}
                      {note.time && (
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatTime(note.time)}
                        </span>
                      )}
                    </div>
                    
                    {note.updatedAt && note.updatedAt > note.createdAt && (
                      <span className="text-blue-600">
                        Diperbarui: {new Intl.DateTimeFormat('id-ID', {
                          day: '2-digit',
                          month: '2-digit',
                          hour: '2-digit',
                          minute: '2-digit'
                        }).format(note.updatedAt)}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default NoteList;