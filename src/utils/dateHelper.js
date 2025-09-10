// Date formatting utilities
export const formatDate = (date, locale = 'id-ID', options = {}) => {
  if (!date) return '';
  
  const defaultOptions = {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  };
  
  return date.toLocaleDateString(locale, { ...defaultOptions, ...options });
};

export const formatShortDate = (date, locale = 'id-ID') => {
  return formatDate(date, locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short'
  });
};

export const formatTime = (date, locale = 'id-ID') => {
  if (!date) return '';
  return date.toLocaleTimeString(locale, {
    hour: '2-digit',
    minute: '2-digit'
  });
};

export const formatDateTime = (date, locale = 'id-ID') => {
  if (!date) return '';
  return date.toLocaleString(locale, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Date comparison utilities
export const isToday = (date) => {
  if (!date) return false;
  const today = new Date();
  return date.toDateString() === today.toDateString();
};

export const isTomorrow = (date) => {
  if (!date) return false;
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return date.toDateString() === tomorrow.toDateString();
};

export const isYesterday = (date) => {
  if (!date) return false;
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);
  return date.toDateString() === yesterday.toDateString();
};

export const isSameDay = (date1, date2) => {
  if (!date1 || !date2) return false;
  return date1.toDateString() === date2.toDateString();
};

export const isSameWeek = (date1, date2) => {
  if (!date1 || !date2) return false;
  
  const startOfWeek1 = getStartOfWeek(date1);
  const startOfWeek2 = getStartOfWeek(date2);
  
  return startOfWeek1.toDateString() === startOfWeek2.toDateString();
};

export const isSameMonth = (date1, date2) => {
  if (!date1 || !date2) return false;
  return date1.getMonth() === date2.getMonth() && 
         date1.getFullYear() === date2.getFullYear();
};

export const isSameYear = (date1, date2) => {
  if (!date1 || !date2) return false;
  return date1.getFullYear() === date2.getFullYear();
};

// Date calculation utilities
export const addDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
};

export const addWeeks = (date, weeks) => {
  return addDays(date, weeks * 7);
};

export const addMonths = (date, months) => {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
};

export const addYears = (date, years) => {
  const result = new Date(date);
  result.setFullYear(result.getFullYear() + years);
  return result;
};

export const subtractDays = (date, days) => {
  return addDays(date, -days);
};

export const subtractWeeks = (date, weeks) => {
  return addWeeks(date, -weeks);
};

export const subtractMonths = (date, months) => {
  return addMonths(date, -months);
};

export const subtractYears = (date, years) => {
  return addYears(date, -years);
};

// Date range utilities
export const getStartOfDay = (date) => {
  const result = new Date(date);
  result.setHours(0, 0, 0, 0);
  return result;
};

export const getEndOfDay = (date) => {
  const result = new Date(date);
  result.setHours(23, 59, 59, 999);
  return result;
};

export const getStartOfWeek = (date, startOfWeek = 0) => {
  const result = new Date(date);
  const day = result.getDay();
  const diff = (day < startOfWeek ? 7 : 0) + day - startOfWeek;
  result.setDate(result.getDate() - diff);
  return getStartOfDay(result);
};

export const getEndOfWeek = (date, startOfWeek = 0) => {
  const startWeek = getStartOfWeek(date, startOfWeek);
  return getEndOfDay(addDays(startWeek, 6));
};

export const getStartOfMonth = (date) => {
  const result = new Date(date);
  result.setDate(1);
  return getStartOfDay(result);
};

export const getEndOfMonth = (date) => {
  const result = new Date(date);
  result.setMonth(result.getMonth() + 1, 0);
  return getEndOfDay(result);
};

export const getStartOfYear = (date) => {
  const result = new Date(date);
  result.setMonth(0, 1);
  return getStartOfDay(result);
};

export const getEndOfYear = (date) => {
  const result = new Date(date);
  result.setMonth(11, 31);
  return getEndOfDay(result);
};

// Date array utilities
export const getDaysInMonth = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  
  const days = [];
  for (let day = 1; day <= daysInMonth; day++) {
    days.push(new Date(year, month, day));
  }
  
  return days;
};

export const getDateRange = (startDate, endDate) => {
  const dates = [];
  const current = new Date(startDate);
  
  while (current <= endDate) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  
  return dates;
};

export const getWeekdays = (startDate, endDate) => {
  return getDateRange(startDate, endDate).filter(date => {
    const day = date.getDay();
    return day !== 0 && day !== 6; // Exclude Sunday (0) and Saturday (6)
  });
};

export const getWeekends = (startDate, endDate) => {
  return getDateRange(startDate, endDate).filter(date => {
    const day = date.getDay();
    return day === 0 || day === 6; // Include only Sunday (0) and Saturday (6)
  });
};

// Date validation utilities
export const isValidDate = (date) => {
  return date instanceof Date && !isNaN(date);
};

export const isWeekend = (date) => {
  if (!isValidDate(date)) return false;
  const day = date.getDay();
  return day === 0 || day === 6;
};

export const isWeekday = (date) => {
  return !isWeekend(date);
};

export const isPast = (date) => {
  if (!isValidDate(date)) return false;
  const today = getStartOfDay(new Date());
  const compareDate = getStartOfDay(date);
  return compareDate < today;
};

export const isFuture = (date) => {
  if (!isValidDate(date)) return false;
  const today = getStartOfDay(new Date());
  const compareDate = getStartOfDay(date);
  return compareDate > today;
};

// Difference calculations
export const getDaysDifference = (date1, date2) => {
  const timeDiff = Math.abs(date2 - date1);
  return Math.ceil(timeDiff / (1000 * 60 * 60 * 24));
};

export const getWeeksDifference = (date1, date2) => {
  return Math.ceil(getDaysDifference(date1, date2) / 7);
};

export const getMonthsDifference = (date1, date2) => {
  let months = (date2.getFullYear() - date1.getFullYear()) * 12;
  months -= date1.getMonth();
  months += date2.getMonth();
  return Math.abs(months);
};

export const getYearsDifference = (date1, date2) => {
  return Math.abs(date2.getFullYear() - date1.getFullYear());
};

// Relative time utilities
export const getRelativeTimeString = (date, locale = 'id-ID') => {
  if (!isValidDate(date)) return '';
  
  const now = new Date();
  const diffMs = now - date;
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  
  if (diffDays > 0) {
    if (diffDays === 1) return 'Kemarin';
    if (diffDays < 7) return `${diffDays} hari yang lalu`;
    if (diffDays < 30) return `${Math.floor(diffDays / 7)} minggu yang lalu`;
    if (diffDays < 365) return `${Math.floor(diffDays / 30)} bulan yang lalu`;
    return `${Math.floor(diffDays / 365)} tahun yang lalu`;
  } else if (diffDays < 0) {
    const absDiffDays = Math.abs(diffDays);
    if (absDiffDays === 1) return 'Besok';
    if (absDiffDays < 7) return `${absDiffDays} hari lagi`;
    if (absDiffDays < 30) return `${Math.floor(absDiffDays / 7)} minggu lagi`;
    if (absDiffDays < 365) return `${Math.floor(absDiffDays / 30)} bulan lagi`;
    return `${Math.floor(absDiffDays / 365)} tahun lagi`;
  } else {
    if (diffHours > 0) return `${diffHours} jam yang lalu`;
    if (diffMinutes > 0) return `${diffMinutes} menit yang lalu`;
    return 'Baru saja';
  }
};

// Calendar grid utilities
export const getCalendarGrid = (date) => {
  const year = date.getFullYear();
  const month = date.getMonth();
  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const daysInMonth = lastDay.getDate();
  const startingDayOfWeek = firstDay.getDay();
  
  const grid = [];
  
  // Add empty cells for days before the first day of the month
  for (let i = 0; i < startingDayOfWeek; i++) {
    grid.push(null);
  }
  
  // Add days of the month
  for (let day = 1; day <= daysInMonth; day++) {
    grid.push(new Date(year, month, day));
  }
  
  // Add empty cells to complete the last week if needed
  const totalCells = Math.ceil(grid.length / 7) * 7;
  while (grid.length < totalCells) {
    grid.push(null);
  }
  
  return grid;
};

export const getCalendarWeeks = (date) => {
  const grid = getCalendarGrid(date);
  const weeks = [];
  
  for (let i = 0; i < grid.length; i += 7) {
    weeks.push(grid.slice(i, i + 7));
  }
  
  return weeks;
};

// Time utilities
export const parseTimeString = (timeString) => {
  if (!timeString) return null;
  
  const [hours, minutes] = timeString.split(':').map(num => parseInt(num, 10));
  if (isNaN(hours) || isNaN(minutes)) return null;
  
  return { hours, minutes };
};

export const formatTimeString = (hours, minutes) => {
  const h = hours.toString().padStart(2, '0');
  const m = minutes.toString().padStart(2, '0');
  return `${h}:${m}`;
};

export const createDateWithTime = (date, timeString) => {
  const time = parseTimeString(timeString);
  if (!time) return date;
  
  const result = new Date(date);
  result.setHours(time.hours, time.minutes, 0, 0);
  return result;
};

// Indonesian day and month names
export const INDONESIAN_DAYS = [
  'Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'
];

export const INDONESIAN_DAYS_SHORT = [
  'Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'
];

export const INDONESIAN_MONTHS = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

export const INDONESIAN_MONTHS_SHORT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'
];