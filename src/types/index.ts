// types/index.ts

export interface Note {
  id: number;
  title: string;
  content: string;
  date: Date;
  time: string;
  category?: string;
  createdAt: Date;
  updatedAt?: Date;
}

export interface NoteStats {
  total: number;
  today: number;
  upcoming: number;
  past: number;
  thisWeek: number;
  thisMonth: number;
}

export interface CalendarInfo {
  currentMonth: Date;
  selectedDate: Date | null;
  monthName: string;
  year: number;
  month: number;
  daysInMonth: (Date | null)[];
  weeksInMonth: (Date | null)[][];
  hasSelection: boolean;
  selectedDateFormatted: string | null;
}

export interface DateRange {
  startDate: Date;
  endDate: Date;
}

export interface WeekRange {
  startOfWeek: Date;
  endOfWeek: Date;
}

export interface MonthRange {
  startOfMonth: Date;
  endOfMonth: Date;
}

export interface Message {
  id: number;
  sender: 'user' | 'ai';
  text: string;
  timestamp: Date;
}

export interface UseNotesReturn {
  notes: Note[];
  allNotes: Note[];
  sortedNotes: Note[];
  todayNotes: Note[];
  upcomingNotes: Note[];
  pastNotes: Note[];
  stats: NoteStats;
  isLoading: boolean; // ✅ tambahkan ini

  // Actions
  addNote: (note: Omit<Note, "id" | "createdAt" | "updatedAt">) => Note;
  updateNote: (noteId: number, updatedData: Partial<Note>) => void;
  deleteNote: (noteId: number) => void;
  duplicateNote: (noteId: number) => Note | null;
  clearAllNotes: () => void;
  bulkDelete: (noteIds: number[]) => void;
  bulkUpdate: (noteIds: number[], updatedData: Partial<Note>) => void;

  // Queries
  getNoteById: (noteId: number) => Note | undefined;
  getNotesByDate: (date: Date) => Note[];
  getNotesByDateRange: (startDate: Date, endDate: Date) => Note[];
  getNotesByCategory: (category: string) => Note[];
  getCategories: () => string[];
  searchNotes: (query: string) => Note[];

  // Archive
  archiveNote: (noteId: number) => void;
  unarchiveNote: (noteId: number, newCategory?: string) => void;
  getArchivedNotes: () => Note[];
  getActiveNotes: () => Note[];

  // Storage
  exportNotes: () => string;
  importNotes: (notesJson: string) => boolean;
  clearStorage: () => void;
  createBackup: () => string;
  restoreBackup: (backupJson: string) => boolean;
  getStorageInfo: () => {
    notesSize: number;
    settingsSize: number;
    totalSize: number;
    noteCount: number;
    lastModified: number | null;
  } | null;
}


export interface UseCalendarReturn {
  selectedDate: Date | null;
  currentMonth: Date;
  calendarInfo: CalendarInfo;
  daysInCurrentMonth: (Date | null)[];
  weeksInCurrentMonth: (Date | null)[][];
  monthName: string;
  dayNames: string[];
  fullDayNames: string[];
  goToNextMonth: () => void;
  goToPrevMonth: () => void;
  goToToday: () => void;
  goToSpecificMonth: (year: number, month: number) => void;
  selectDate: (date: Date) => void;
  clearSelection: () => void;
  isToday: (date: Date | null) => boolean;
  isSelected: (date: Date | null) => boolean;
  isSameMonth: (date: Date | null, referenceDate?: Date) => boolean;
  isWeekend: (date: Date | null) => boolean;
  isPast: (date: Date | null) => boolean;
  isFuture: (date: Date | null) => boolean;
  formatDate: (date: Date | null, options?: Intl.DateTimeFormatOptions) => string;
  formatShortDate: (date: Date | null) => string;
  getMonthName: (date?: Date) => string;
  getDaysInMonth: (date: Date) => (Date | null)[];
  getWeeksInMonth: (date: Date) => (Date | null)[][];
  getDateRange: (startDate: Date, endDate: Date) => Date[];
  getWeekRange: (date: Date) => WeekRange;
  getMonthRange: (date?: Date) => MonthRange;
}

export type DateFormatOptions = Intl.DateTimeFormatOptions;

export type LocaleString = 'id-ID' | 'en-US' | string;