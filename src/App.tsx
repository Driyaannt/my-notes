// App.tsx
import React from 'react';
import Header from './components/Header';
import CalendarComponent from './components/calendar/CalendarComponent';
import NoteForm from './components/notes/NoteForm';
import NoteList from './components/notes/NoteList';
import AIChat from './components/Chat/AIChat';
import useNotes from './hooks/useNotes';
import useCalendar from './hooks/useCalendar';
import { Note } from './types';

const App: React.FC = () => {
  // Custom hooks for state management
  const {
    notes,
    addNote,
    updateNote,
    deleteNote,
    stats
  } = useNotes();

  const {
    selectedDate,
    selectDate,
    currentMonth,
    goToNextMonth,
    goToPrevMonth,
    isToday,
    isSelected,
    formatDate
  } = useCalendar();

  // Get notes for selected date
  const getNotesForDate = (date: Date | undefined): Note[] => {
    if (!date) return [];
    return notes.filter(note => 
      note.date.toDateString() === date.toDateString()
    );
  };

  const selectedDateNotes = getNotesForDate(selectedDate);

  // Event handlers
  const handleDateSelect = (date: Date | undefined): void => {
    selectDate(date);
  };

  const handleAddNote = (noteData: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): void => {
    const newNote = addNote(noteData);
    console.log('Note added:', newNote);
  };

  const handleUpdateNote = (note: Note): void => {
    const { id, ...updatedData } = note;
    updateNote(id, updatedData);
    console.log('Note updated:', id);
  };

  const handleDeleteNote = (noteId: number): void => {
    deleteNote(noteId);
    console.log('Note deleted:', noteId);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />

      <main className="max-w-7xl mx-auto p-4 sm:p-6">
        {/* Stats Overview */}
        {stats.total > 0 && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="text-2xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-gray-600">Total Notes</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="text-2xl font-bold text-green-600">{stats.today}</div>
              <div className="text-sm text-gray-600">Hari Ini</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="text-2xl font-bold text-orange-600">{stats.upcoming}</div>
              <div className="text-sm text-gray-600">Mendatang</div>
            </div>
            <div className="bg-white rounded-lg shadow-sm p-4">
              <div className="text-2xl font-bold text-gray-600">{stats.past}</div>
              <div className="text-sm text-gray-600">Selesai</div>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-4 gap-6">
          {/* Left Column - Calendar and Note List */}
          <div className="xl:col-span-2 space-y-6">
            {/* Calendar and Selected Date Notes Side by Side */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Calendar */}
              <CalendarComponent
                selectedDate={selectedDate}
                onDateSelect={handleDateSelect}
                notes={notes}
              />
              
              {/* Notes for Selected Date */}
              <div className="space-y-4">
                <NoteList
                  notes={selectedDateNotes}
                  selectedDate={selectedDate}
                  onDeleteNote={handleDeleteNote}
                  onEditNote={handleUpdateNote}
                  title={selectedDate ? 
                    `Note untuk ${selectedDate.toLocaleDateString('id-ID', { 
                      weekday: 'short', 
                      day: 'numeric', 
                      month: 'short' 
                    })}` : 
                    'Pilih tanggal untuk melihat note'
                  }
                />
              </div>
            </div>

            {/* Note Form Section */}
            <NoteForm
              selectedDate={selectedDate || null}
              onAddNote={handleAddNote}
            />

            {/* All Notes List */}
            {notes.length > 0 && (
              <div className="bg-white rounded-lg shadow-md p-4">
                <h3 className="text-lg font-semibold mb-4">Semua Note ({notes.length})</h3>
                <NoteList
                  notes={notes}
                  onDeleteNote={handleDeleteNote}
                  onEditNote={handleUpdateNote}
                  showAllNotes={true}
                  maxHeight="300px"
                />
              </div>
            )}
          </div>

          {/* Right Column - AI Chat */}
          <div className="xl:col-span-2">
            <div className="sticky top-6">
              <AIChat notes={notes} />
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-500 text-sm">
            <p>© 2025 My Note App. Kelola jadwal Anda dengan mudah dan efisien.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;