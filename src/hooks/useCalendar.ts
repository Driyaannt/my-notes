// hooks/useCalendar.ts
import { useState, useCallback, useMemo } from 'react';

// Updated types to match implementation
export interface CalendarInfo {
  currentMonth: Date;
  selectedDate: Date | undefined;
  monthName: string;
  year: number;
  month: number;
  daysInMonth: (Date | null)[];
  weeksInMonth: (Date | null)[][];
  hasSelection: boolean;
  selectedDateFormatted: string | null;
}

export interface WeekRange {
  startOfWeek: Date;
  endOfWeek: Date;
}

export interface MonthRange {
  startOfMonth: Date;
  endOfMonth: Date;
}

export interface UseCalendarReturn {
  // State
  selectedDate: Date | undefined;
  currentMonth: Date;
  calendarInfo: CalendarInfo;
  
  // Computed values
  daysInCurrentMonth: (Date | null)[];
  weeksInCurrentMonth: (Date | null)[][];
  monthName: string;
  dayNames: string[];
  fullDayNames: string[];
  
  // Navigation
  goToNextMonth: () => void;
  goToPrevMonth: () => void;
  goToToday: () => void;
  goToSpecificMonth: (year: number, month: number) => void;
  
  // Selection
  selectDate: (date: Date | undefined) => void;
  clearSelection: () => void;
  
  // Date checking
  isToday: (date: Date | null) => boolean;
  isSelected: (date: Date | null) => boolean;
  isSameMonth: (date: Date | null, referenceDate?: Date) => boolean;
  isWeekend: (date: Date | null) => boolean;
  isPast: (date: Date | null) => boolean;
  isFuture: (date: Date | null) => boolean;
  
  // Formatting
  formatDate: (date: Date | null, options?: Intl.DateTimeFormatOptions) => string;
  formatShortDate: (date: Date | null) => string;
  getMonthName: (date?: Date) => string;
  
  // Utilities
  getDaysInMonth: (date: Date) => (Date | null)[];
  getWeeksInMonth: (date: Date) => (Date | null)[][];
  getDateRange: (startDate: Date, endDate: Date) => Date[];
  getWeekRange: (date: Date) => WeekRange;
  getMonthRange: (date?: Date) => MonthRange;
}

const useCalendar = (): UseCalendarReturn => {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [currentMonth, setCurrentMonth] = useState<Date>(new Date());
  
  // Navigation functions
  const goToNextMonth = useCallback((): void => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1));
  }, []);
  
  const goToPrevMonth = useCallback((): void => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1));
  }, []);
  
  const goToToday = useCallback((): void => {
    const today = new Date();
    setCurrentMonth(today);
    setSelectedDate(today);
  }, []);
  
  const goToSpecificMonth = useCallback((year: number, month: number): void => {
    setCurrentMonth(new Date(year, month));
  }, []);
  
  // Date selection
  const selectDate = useCallback((date: Date | undefined): void => {
    setSelectedDate(date);
  }, []);
  
  const clearSelection = useCallback((): void => {
    setSelectedDate(undefined);
  }, []);
  
  // Helper functions
  const getDaysInMonth = useCallback((date: Date): (Date | null)[] => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();
    
    const days: (Date | null)[] = [];
    
    // Empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }
    
    // Days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }
    
    return days;
  }, []);
  
  const getWeeksInMonth = useCallback((date: Date): (Date | null)[][] => {
    const days = getDaysInMonth(date);
    const weeks: (Date | null)[][] = [];
    
    for (let i = 0; i < days.length; i += 7) {
      weeks.push(days.slice(i, i + 7));
    }
    
    return weeks;
  }, [getDaysInMonth]);
  
  // Date checking functions
  const isToday = useCallback((date: Date | null): boolean => {
    if (!date) return false;
    const today = new Date();
    return date.toDateString() === today.toDateString();
  }, []);
  
  const isSelected = useCallback((date: Date | null): boolean => {
    if (!date || !selectedDate) return false;
    return date.toDateString() === selectedDate.toDateString();
  }, [selectedDate]);
  
  const isSameMonth = useCallback((date: Date | null, referenceDate: Date = currentMonth): boolean => {
    if (!date) return false;
    return date.getMonth() === referenceDate.getMonth() && 
           date.getFullYear() === referenceDate.getFullYear();
  }, [currentMonth]);
  
  const isWeekend = useCallback((date: Date | null): boolean => {
    if (!date) return false;
    const day = date.getDay();
    return day === 0 || day === 6; // Sunday = 0, Saturday = 6
  }, []);
  
  const isPast = useCallback((date: Date | null): boolean => {
    if (!date) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    return compareDate < today;
  }, []);
  
  const isFuture = useCallback((date: Date | null): boolean => {
    if (!date) return false;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const compareDate = new Date(date);
    compareDate.setHours(0, 0, 0, 0);
    return compareDate > today;
  }, []);
  
  // Formatting functions
  const formatDate = useCallback((date: Date | null, options: Intl.DateTimeFormatOptions = {}): string => {
    if (!date) return '';
    
    const defaultOptions: Intl.DateTimeFormatOptions = {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    };
    
    return date.toLocaleDateString('id-ID', { ...defaultOptions, ...options });
  }, []);
  
  const formatShortDate = useCallback((date: Date | null): string => {
    return formatDate(date, {
      weekday: 'short',
      day: 'numeric',
      month: 'short'
    });
  }, [formatDate]);
  
  const getMonthName = useCallback((date: Date = currentMonth): string => {
    return date.toLocaleDateString('id-ID', { month: 'long', year: 'numeric' });
  }, [currentMonth]);
  
  // Computed values
  const daysInCurrentMonth = useMemo((): (Date | null)[] => 
    getDaysInMonth(currentMonth), [getDaysInMonth, currentMonth]
  );
  
  const weeksInCurrentMonth = useMemo((): (Date | null)[][] => 
    getWeeksInMonth(currentMonth), [getWeeksInMonth, currentMonth]
  );
  
  const monthName = useMemo((): string => 
    getMonthName(), [getMonthName]
  );
  
  const dayNames = useMemo((): string[] => 
    ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'], []
  );
  
  const fullDayNames = useMemo((): string[] => 
    ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], []
  );
  
  // Calendar info
  const calendarInfo = useMemo((): CalendarInfo => ({
    currentMonth,
    selectedDate,
    monthName,
    year: currentMonth.getFullYear(),
    month: currentMonth.getMonth(),
    daysInMonth: daysInCurrentMonth,
    weeksInMonth: weeksInCurrentMonth,
    hasSelection: selectedDate !== undefined,
    selectedDateFormatted: selectedDate ? formatDate(selectedDate) : null
  }), [
    currentMonth, 
    selectedDate, 
    monthName, 
    daysInCurrentMonth, 
    weeksInCurrentMonth, 
    formatDate
  ]);
  
  // Date range utilities
  const getDateRange = useCallback((startDate: Date, endDate: Date): Date[] => {
    const dates: Date[] = [];
    const current = new Date(startDate);
    
    while (current <= endDate) {
      dates.push(new Date(current));
      current.setDate(current.getDate() + 1);
    }
    
    return dates;
  }, []);
  
  const getWeekRange = useCallback((date: Date): WeekRange => {
    const startOfWeek = new Date(date);
    startOfWeek.setDate(date.getDate() - date.getDay());
    
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(startOfWeek.getDate() + 6);
    
    return { startOfWeek, endOfWeek };
  }, []);
  
  const getMonthRange = useCallback((date: Date = currentMonth): MonthRange => {
    const startOfMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    const endOfMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    
    return { startOfMonth, endOfMonth };
  }, [currentMonth]);

  return {
    // State
    selectedDate,
    currentMonth,
    calendarInfo,
    
    // Computed values
    daysInCurrentMonth,
    weeksInCurrentMonth,
    monthName,
    dayNames,
    fullDayNames,
    
    // Navigation
    goToNextMonth,
    goToPrevMonth,
    goToToday,
    goToSpecificMonth,
    
    // Selection
    selectDate,
    clearSelection,
    
    // Date checking
    isToday,
    isSelected,
    isSameMonth,
    isWeekend,
    isPast,
    isFuture,
    
    // Formatting
    formatDate,
    formatShortDate,
    getMonthName,
    
    // Utilities
    getDaysInMonth,
    getWeeksInMonth,
    getDateRange,
    getWeekRange,
    getMonthRange
  };
};

export default useCalendar;