// hooks/useNotes.ts
import { useState, useCallback, useMemo, useEffect } from 'react';
import { Note, NoteStats, UseNotesReturn } from '@/types';

// localStorage key for notes data
const NOTES_STORAGE_KEY = 'my-note-app-notes';
const SETTINGS_STORAGE_KEY = 'my-note-app-settings';

// Helper functions for localStorage operations
const loadNotesFromStorage = (): Note[] => {
  try {
    if (typeof window === 'undefined') return []; // SSR check

    const storedNotes = localStorage.getItem(NOTES_STORAGE_KEY);
    if (storedNotes) {
      const parsed = JSON.parse(storedNotes);
      // Convert date strings back to Date objects
      return parsed.map((note: any) => ({
        ...note,
        id: Number(note.id), // Ensure ID is number
        date: new Date(note.date),
        createdAt: new Date(note.createdAt),
        updatedAt: note.updatedAt ? new Date(note.updatedAt) : undefined
      }));
    }
    return [];
  } catch (error) {
    console.error('Error loading notes from localStorage:', error);
    return [];
  }
};

const saveNotesToStorage = (notes: Note[]): void => {
  try {
    if (typeof window === 'undefined') return; // SSR check
    localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(notes));
  } catch (error) {
    console.error('Error saving notes to localStorage:', error);
  }
};

const loadSettingsFromStorage = () => {
  try {
    if (typeof window === 'undefined') return {}; // SSR check

    const storedSettings = localStorage.getItem(SETTINGS_STORAGE_KEY);
    return storedSettings ? JSON.parse(storedSettings) : {};
  } catch (error) {
    console.error('Error loading settings from localStorage:', error);
    return {};
  }
};

const saveSettingsToStorage = (settings: any): void => {
  try {
    if (typeof window === 'undefined') return; // SSR check
    localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving settings to localStorage:', error);
  }
};

const useNotes = (): UseNotesReturn => {
  // Initialize state with data from localStorage
  const [notes, setNotes] = useState<Note[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Load notes from localStorage on mount
  useEffect(() => {
    const loadedNotes = loadNotesFromStorage();
    setNotes(loadedNotes);
    setIsLoading(false);
  }, []);

  // Save to localStorage whenever notes change (except during initial load)
  useEffect(() => {
    if (!isLoading) {
      saveNotesToStorage(notes);
    }
  }, [notes, isLoading]);

  // Add new note
  const addNote = useCallback((note: Omit<Note, 'id' | 'createdAt' | 'updatedAt'>): Note => {
    const newNote: Note = {
      ...note,
      id: Date.now() + Math.random(), // More unique ID
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setNotes(prev => {
      const updated = [...prev, newNote];
      return updated;
    });
    return newNote;
  }, []);

  // Update existing note
  const updateNote = useCallback((noteId: number, updatedData: Partial<Note>): void => {
    setNotes(prev => {
      const updated = prev.map(note =>
        note.id === noteId
          ? { ...note, ...updatedData, updatedAt: new Date() }
          : note
      );
      return updated;
    });
  }, []);

  // Delete note
  const deleteNote = useCallback((noteId: number): void => {
    setNotes(prev => {
      const updated = prev.filter(note => note.id !== noteId);
      return updated;
    });
  }, []);

  // Get note by ID
  const getNoteById = useCallback((noteId: number): Note | undefined => {
    return notes.find(note => note.id === noteId);
  }, [notes]);

  // Get notes by date
  const getNotesByDate = useCallback((date: Date): Note[] => {
    return notes.filter(note =>
      note.date.toDateString() === date.toDateString()
    );
  }, [notes]);

  // Get notes by date range
  const getNotesByDateRange = useCallback((startDate: Date, endDate: Date): Note[] => {
    return notes.filter(note =>
      note.date >= startDate && note.date <= endDate
    );
  }, [notes]);

  // Search notes
  const searchNotes = useCallback((query: string): Note[] => {
    if (!query.trim()) return notes;

    const searchTerm = query.toLowerCase();
    return notes.filter(note =>
      note.title.toLowerCase().includes(searchTerm) ||
      note.content.toLowerCase().includes(searchTerm) ||
      note.category?.toLowerCase().includes(searchTerm)
    );
  }, [notes]);

  // Get notes by category
  const getNotesByCategory = useCallback((category: string): Note[] => {
    return notes.filter(note => note.category === category);
  }, [notes]);

  // Get all categories
  const getCategories = useCallback((): string[] => {
    const categories = notes
      .map(note => note.category)
      .filter(Boolean) as string[];
    return Array.from(new Set(categories));
  }, [notes]);

  // Computed values using useMemo for performance
  const sortedNotes = useMemo((): Note[] => {
    return [...notes].sort((a, b) => {
      const dateA = new Date(a.date.toDateString() + ' ' + a.time);
      const dateB = new Date(b.date.toDateString() + ' ' + b.time);
      return dateB.getTime() - dateA.getTime();
    });
  }, [notes]);

  const todayNotes = useMemo((): Note[] => {
    const today = new Date();
    return notes.filter(note =>
      note.date.toDateString() === today.toDateString()
    );
  }, [notes]);

  const upcomingNotes = useMemo((): Note[] => {
    const now = new Date();
    return notes.filter(note => {
      const noteDateTime = new Date(note.date.toDateString() + ' ' + note.time);
      return noteDateTime > now;
    }).sort((a, b) => {
      const dateA = new Date(a.date.toDateString() + ' ' + a.time);
      const dateB = new Date(b.date.toDateString() + ' ' + b.time);
      return dateA.getTime() - dateB.getTime();
    });
  }, [notes]);

  const pastNotes = useMemo((): Note[] => {
    const now = new Date();
    return notes.filter(note => {
      const noteDateTime = new Date(note.date.toDateString() + ' ' + note.time);
      return noteDateTime < now;
    });
  }, [notes]);

  // Statistics
  const stats = useMemo((): NoteStats => {
    const now = new Date();
    const today = new Date();
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - today.getDay());
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 6);

    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
    const monthEnd = new Date(now.getFullYear(), now.getMonth() + 1, 0);

    return {
      total: notes.length,
      today: todayNotes.length,
      upcoming: upcomingNotes.length,
      past: pastNotes.length,
      thisWeek: getNotesByDateRange(weekStart, weekEnd).length,
      thisMonth: getNotesByDateRange(monthStart, monthEnd).length
    };
  }, [notes, todayNotes, upcomingNotes, pastNotes, getNotesByDateRange]);

  // Clear all notes
  const clearAllNotes = useCallback((): void => {
    setNotes([]);
  }, []);

  // Bulk operations
  const bulkDelete = useCallback((noteIds: number[]): void => {
    setNotes(prev => {
      const updated = prev.filter(note => !noteIds.includes(note.id));
      return updated;
    });
  }, []);

  const bulkUpdate = useCallback((noteIds: number[], updatedData: Partial<Note>): void => {
    setNotes(prev => {
      const updated = prev.map(note =>
        noteIds.includes(note.id)
          ? { ...note, ...updatedData, updatedAt: new Date() }
          : note
      );
      return updated;
    });
  }, []);

  // Additional utility functions for localStorage management
  const exportNotes = useCallback((): string => {
    return JSON.stringify(notes, null, 2);
  }, [notes]);

  const importNotes = useCallback((notesJson: string): boolean => {
    try {
      const importedNotes = JSON.parse(notesJson);
      const validNotes = importedNotes.map((note: any, index: number) => ({
        ...note,
        id: note.id || (Date.now() + index), // Ensure unique IDs
        date: new Date(note.date),
        createdAt: new Date(note.createdAt),
        updatedAt: note.updatedAt ? new Date(note.updatedAt) : undefined
      }));
      setNotes(validNotes);
      return true;
    } catch (error) {
      console.error('Error importing notes:', error);
      return false;
    }
  }, []);

  const clearStorage = useCallback((): void => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(NOTES_STORAGE_KEY);
        localStorage.removeItem(SETTINGS_STORAGE_KEY);
        setNotes([]);
      }
    } catch (error) {
      console.error('Error clearing notes from localStorage:', error);
    }
  }, []);

  // Backup and restore functionality
  const createBackup = useCallback((): string => {
    const backup = {
      notes: notes,
      settings: loadSettingsFromStorage(),
      timestamp: new Date().toISOString(),
      version: '1.0'
    };
    return JSON.stringify(backup, null, 2);
  }, [notes]);

  const restoreBackup = useCallback((backupJson: string): boolean => {
    try {
      const backup = JSON.parse(backupJson);

      if (backup.notes && Array.isArray(backup.notes)) {
        const validNotes = backup.notes.map((note: any, index: number) => ({
          ...note,
          id: note.id || (Date.now() + index),
          date: new Date(note.date),
          createdAt: new Date(note.createdAt),
          updatedAt: note.updatedAt ? new Date(note.updatedAt) : undefined
        }));
        setNotes(validNotes);
      }

      if (backup.settings) {
        saveSettingsToStorage(backup.settings);
      }

      return true;
    } catch (error) {
      console.error('Error restoring backup:', error);
      return false;
    }
  }, []);

  // Storage info
  const getStorageInfo = useCallback(() => {
    try {
      if (typeof window === 'undefined') return null;

      const notesSize = localStorage.getItem(NOTES_STORAGE_KEY)?.length || 0;
      const settingsSize = localStorage.getItem(SETTINGS_STORAGE_KEY)?.length || 0;

      return {
        notesSize,
        settingsSize,
        totalSize: notesSize + settingsSize,
        noteCount: notes.length,
        lastModified: notes.length > 0 ?
          Math.max(...notes.map(n => n.updatedAt?.getTime() || n.createdAt.getTime())) :
          null
      };
    } catch (error) {
      console.error('Error getting storage info:', error);
      return null;
    }
  }, [notes]);

  // Duplicate note
  const duplicateNote = useCallback((noteId: number): Note | null => {
    const originalNote = getNoteById(noteId);
    if (!originalNote) return null;

    const duplicatedNote = {
      ...originalNote,
      title: `${originalNote.title} (Copy)`,
      id: undefined, // Will be assigned by addNote
      createdAt: undefined,
      updatedAt: undefined
    };

    return addNote(duplicatedNote);
  }, [getNoteById, addNote]);

  // Archive functionality (using category)
  const archiveNote = useCallback((noteId: number): void => {
    updateNote(noteId, { category: 'archived' });
  }, [updateNote]);

  const unarchiveNote = useCallback((noteId: number, newCategory?: string): void => {
    updateNote(noteId, { category: newCategory || undefined });
  }, [updateNote]);

  const getArchivedNotes = useCallback((): Note[] => {
    return notes.filter(note => note.category === 'archived');
  }, [notes]);

  const getActiveNotes = useCallback((): Note[] => {
    return notes.filter(note => note.category !== 'archived');
  }, [notes]);

  return {
    // State
    notes: getActiveNotes(), // Only return non-archived notes by default
    allNotes: notes, // All notes including archived
    sortedNotes: sortedNotes.filter(note => note.category !== 'archived'),
    todayNotes: todayNotes.filter(note => note.category !== 'archived'),
    upcomingNotes: upcomingNotes.filter(note => note.category !== 'archived'),
    pastNotes: pastNotes.filter(note => note.category !== 'archived'),
    stats,
    isLoading,

    // Actions
    addNote,
    updateNote,
    deleteNote,
    duplicateNote,
    clearAllNotes,
    bulkDelete,
    bulkUpdate,

    // Queries
    getNoteById,
    getNotesByDate,
    getNotesByDateRange,
    getNotesByCategory,
    getCategories,
    searchNotes,

    // Archive functionality
    archiveNote,
    unarchiveNote,
    getArchivedNotes,
    getActiveNotes,

    // Storage utilities
    exportNotes,
    importNotes,
    clearStorage,
    createBackup,
    restoreBackup,
    getStorageInfo
  };
};

export default useNotes;