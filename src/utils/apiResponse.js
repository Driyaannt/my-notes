import { isToday, isTomorrow, formatShortDate, getStartOfWeek, getEndOfWeek } from './dateHelpers';

// AI Response patterns and templates
const GREETINGS = [
  'Halo! Ada yang bisa saya bantu?',
  'Hai! Bagaimana kabar Anda hari ini?',
  'Selamat datang! Ada pertanyaan tentang jadwal Anda?',
  'Halo! Saya siap membantu Anda dengan note dan jadwal.'
];

const THANKS_RESPONSES = [
  'Sama-sama! Senang bisa membantu.',
  'Dengan senang hati! Jangan ragu bertanya lagi.',
  'Tidak masalah! Selalu siap membantu Anda.',
  'Terima kasih kembali! Ada lagi yang bisa dibantu?'
];

const DEFAULT_RESPONSES = [
  'Saya bisa membantu Anda dengan:\n• Mengecek jadwal hari ini\n• Melihat jadwal besok\n• Menampilkan jadwal minggu ini\n• Menghitung jumlah total note\n\nAda yang ingin Anda tanyakan?',
  'Saya adalah asisten AI yang dapat membantu mengelola note dan jadwal Anda. Coba tanyakan tentang jadwal hari ini atau minggu ini!',
  'Maaf, saya tidak begitu mengerti. Bisakah Anda bertanya tentang jadwal, note, atau menggunakan kata kunci seperti "hari ini", "besok", "minggu ini"?'
];

// Helper functions for note analysis
const getScheduleInfo = (notes) => {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const todayNotes = notes.filter(note => isToday(note.date));
  const tomorrowNotes = notes.filter(note => isTomorrow(note.date));
  
  const upcomingNotes = notes.filter(note => {
    const noteDateTime = new Date(note.date.toDateString() + ' ' + note.time);
    return noteDateTime > new Date();
  }).sort((a, b) => {
    const dateA = new Date(a.date.toDateString() + ' ' + a.time);
    const dateB = new Date(b.date.toDateString() + ' ' + b.time);
    return dateA - dateB;
  });
  
  const weekStart = getStartOfWeek(today);
  const weekEnd = getEndOfWeek(today);
  
  const weekNotes = notes.filter(note => 
    note.date >= weekStart && note.date <= weekEnd
  );
  
  return { todayNotes, tomorrowNotes, upcomingNotes, weekNotes };
};

// Response generators for different query types
const generateScheduleResponse = (notes, type = 'today') => {
  const { todayNotes, tomorrowNotes, upcomingNotes, weekNotes } = getScheduleInfo(notes);
  
  switch (type) {
    case 'today':
      if (todayNotes.length === 0) {
        return 'Anda tidak memiliki jadwal untuk hari ini. Waktu yang tepat untuk bersantai! 😊';
      }
      
      const todaySchedule = todayNotes
        .sort((a, b) => a.time.localeCompare(b.time))
        .map(note => `• ${note.time} - ${note.title}${note.content ? ` (${note.content.substring(0, 50)}${note.content.length > 50 ? '...' : ''})` : ''}`)
        .join('\n');
      
      return `Jadwal Anda hari ini (${todayNotes.length} item):\n\n${todaySchedule}`;
    
    case 'tomorrow':
      if (tomorrowNotes.length === 0) {
        return 'Tidak ada jadwal untuk besok. Hari yang bebas! 🌟';
      }
      
      const tomorrowSchedule = tomorrowNotes
        .sort((a, b) => a.time.localeCompare(b.time))
        .map(note => `• ${note.time} - ${note.title}`)
        .join('\n');
      
      return `Jadwal besok (${tomorrowNotes.length} item):\n\n${tomorrowSchedule}`;
    
    case 'week':
      if (weekNotes.length === 0) {
        return 'Tidak ada jadwal untuk minggu ini. Minggu yang santai! 🏖️';
      }
      
      const weekSchedule = weekNotes
        .sort((a, b) => {
          const dateA = new Date(a.date.toDateString() + ' ' + a.time);
          const dateB = new Date(b.date.toDateString() + ' ' + b.time);
          return dateA - dateB;
        })
        .map(note => {
          const dateStr = formatShortDate(note.date);
          return `• ${dateStr} ${note.time} - ${note.title}`;
        })
        .join('\n');
      
      return `Jadwal minggu ini (${weekNotes.length} item):\n\n${weekSchedule}`;
    
    case 'upcoming':
      if (upcomingNotes.length === 0) {
        return 'Tidak ada jadwal mendatang. Semua tugas sudah selesai! ✅';
      }
      
      const upcomingSchedule = upcomingNotes
        .slice(0, 10) // Limit to 10 items
        .map(note => {
          const dateStr = formatShortDate(note.date);
          return `• ${dateStr} ${note.time} - ${note.title}`;
        })
        .join('\n');
      
      const moreItems = upcomingNotes.length > 10 ? `\n\n...dan ${upcomingNotes.length - 10} jadwal lainnya.` : '';
      
      return `Jadwal mendatang (${upcomingNotes.length} item):\n\n${upcomingSchedule}${moreItems}`;
    
    default:
      return generateScheduleResponse(notes, 'today');
  }
};

const generateStatsResponse = (notes) => {
  const { todayNotes, tomorrowNotes, upcomingNotes } = getScheduleInfo(notes);
  const completedNotes = notes.filter(note => {
    const noteDateTime = new Date(note.date.toDateString() + ' ' + note.time);
    return noteDateTime < new Date();
  });
  
  return `📊 Statistik Note Anda:

📝 Total note: ${notes.length}
📅 Hari ini: ${todayNotes.length}
🌅 Besok: ${tomorrowNotes.length}
⏰ Mendatang: ${upcomingNotes.length}
✅ Selesai: ${completedNotes.length}

${notes.length === 0 ? '\nBelum ada note yang dibuat. Yuk mulai tambahkan jadwal pertama Anda!' : ''}`;
};

const generateSearchResponse = (notes, query) => {
  const searchTerm = query.toLowerCase();
  const matchingNotes = notes.filter(note => 
    note.title.toLowerCase().includes(searchTerm) ||
    note.content.toLowerCase().includes(searchTerm)
  );
  
  if (matchingNotes.length === 0) {
    return `Tidak ditemukan note yang mengandung "${query}". Coba gunakan kata kunci lain.`;
  }
  
  const results = matchingNotes
    .slice(0, 5) // Limit to 5 results
    .map(note => {
      const dateStr = formatShortDate(note.date);
      return `• ${dateStr} ${note.time} - ${note.title}`;
    })
    .join('\n');
  
  const moreItems = matchingNotes.length > 5 ? `\n\n...dan ${matchingNotes.length - 5} hasil lainnya.` : '';
  
  return `🔍 Ditemukan ${matchingNotes.length} note untuk "${query}":\n\n${results}${moreItems}`;
};

const generateReminderResponse = (notes) => {
  const now = new Date();
  const nextHour = new Date(now.getTime() + 60 * 60 * 1000);
  
  const upcomingReminders = notes.filter(note => {
    const noteDateTime = new Date(note.date.toDateString() + ' ' + note.time);
    return noteDateTime > now && noteDateTime <= nextHour;
  });
  
  if (upcomingReminders.length === 0) {
    return '🔔 Tidak ada reminder dalam 1 jam ke depan. Anda bisa bersantai sebentar!';
  }
  
  const reminders = upcomingReminders
    .sort((a, b) => {
      const dateA = new Date(a.date.toDateString() + ' ' + a.time);
      const dateB = new Date(b.date.toDateString() + ' ' + b.time);
      return dateA - dateB;
    })
    .map(note => `• ${note.time} - ${note.title}`)
    .join('\n');
  
  return `🔔 Reminder dalam 1 jam ke depan:\n\n${reminders}`;
};

// Main AI response generator
export const generateAIResponse = (message, notes) => {
  const lowerMessage = message.toLowerCase().trim();
  
  // Handle empty message
  if (!lowerMessage) {
    return getRandomResponse(DEFAULT_RESPONSES);
  }
  
  // Greeting patterns
  if (lowerMessage.match(/^(hai|halo|hello|hi|selamat)/)) {
    return getRandomResponse(GREETINGS);
  }
  
  // Thank you patterns
  if (lowerMessage.match(/(terima kasih|thanks|thank you|makasih)/)) {
    return getRandomResponse(THANKS_RESPONSES);
  }
  
  // Schedule queries
  if (lowerMessage.match(/(jadwal|schedule)/)) {
    if (lowerMessage.includes('hari ini') || lowerMessage.includes('today')) {
      return generateScheduleResponse(notes, 'today');
    }
    if (lowerMessage.includes('besok') || lowerMessage.includes('tomorrow')) {
      return generateScheduleResponse(notes, 'tomorrow');
    }
    if (lowerMessage.includes('minggu') || lowerMessage.includes('week')) {
      return generateScheduleResponse(notes, 'week');
    }
    if (lowerMessage.includes('mendatang') || lowerMessage.includes('upcoming')) {
      return generateScheduleResponse(notes, 'upcoming');
    }
    return generateScheduleResponse(notes, 'today');
  }
  
  // Today queries
  if (lowerMessage.match(/(hari ini|today|sekarang)/)) {
    return generateScheduleResponse(notes, 'today');
  }
  
  // Tomorrow queries
  if (lowerMessage.match(/(besok|tomorrow)/)) {
    return generateScheduleResponse(notes, 'tomorrow');
  }
  
  // Week queries
  if (lowerMessage.match(/(minggu ini|week|seminggu)/)) {
    return generateScheduleResponse(notes, 'week');
  }
  
  // Statistics queries
  if (lowerMessage.match(/(total|jumlah|berapa|statistik|stats)/)) {
    return generateStatsResponse(notes);
  }
  
  // Search queries
  if (lowerMessage.match(/(cari|search|find|ada.*tentang)/)) {
    const searchMatch = lowerMessage.match(/(?:cari|search|find|tentang)\s+(.+)/);
    if (searchMatch) {
      return generateSearchResponse(notes, searchMatch[1]);
    }
  }
  
  // Reminder queries
  if (lowerMessage.match(/(reminder|pengingat|alarm)/)) {
    return generateReminderResponse(notes);
  }
  
  // Time-based queries
  if (lowerMessage.match(/(kapan|when|jam)/)) {
    if (notes.length === 0) {
      return 'Belum ada jadwal yang terdaftar. Silakan tambahkan note pertama Anda!';
    }
    return generateScheduleResponse(notes, 'upcoming');
  }
  
  // Help queries
  if (lowerMessage.match(/(help|bantuan|apa yang bisa|fitur)/)) {
    return `🤖 Saya dapat membantu Anda dengan:

📅 **Jadwal & Note:**
• "Jadwal hari ini" - Lihat agenda hari ini
• "Jadwal besok" - Lihat agenda besok  
• "Jadwal minggu ini" - Lihat agenda seminggu
• "Berapa total note" - Statistik note

🔍 **Pencarian:**
• "Cari [kata kunci]" - Cari note berdasarkan judul/isi

⏰ **Reminder:**
• "Reminder" - Lihat pengingat dalam 1 jam

💬 Atau tanyakan dengan bahasa natural, saya akan coba membantu!`;
  }
  
  // Motivational queries
  if (lowerMessage.match(/(motivasi|semangat|inspiration)/)) {
    const motivations = [
      '💪 Tetap semangat! Setiap tugas yang diselesaikan adalah langkah menuju kesuksesan!',
      '🌟 Anda sudah membuat jadwal dengan baik. Tinggal eksekusi dengan konsisten!',
      '🎯 Fokus pada satu tugas dalam satu waktu. Anda pasti bisa!',
      '⭐ Ingat, progress kecil setiap hari akan menghasilkan pencapaian besar!',
      '🚀 Hari ini adalah kesempatan baru untuk menjadi lebih baik dari kemarin!'
    ];
    return getRandomResponse(motivations);
  }
  
  // Weather-like queries (fun responses)
  if (lowerMessage.match(/(cuaca|weather|hujan|panas)/)) {
    return '🌤️ Maaf, saya tidak bisa mengecek cuaca. Tapi saya bisa membantu Anda mengecek "cuaca" jadwal Anda! Coba tanya "jadwal hari ini".';
  }
  
  // Fun queries
  if (lowerMessage.match(/(joke|lucu|humor)/)) {
    const jokes = [
      '😄 Kenapa calendar selalu stress? Karena setiap hari ada deadline! 📅',
      '😂 Note yang paling susah dihapus? Note mantan! 💔',
      '🤣 Jadwal paling favorit programmer? Sleep() function! 💤'
    ];
    return getRandomResponse(jokes);
  }
  
  // Default response for unrecognized queries
  return getRandomResponse(DEFAULT_RESPONSES);
};

// Utility function to get random response
const getRandomResponse = (responses) => {
  return responses[Math.floor(Math.random() * responses.length)];
};

// Generate contextual suggestions based on notes
export const generateSuggestions = (notes) => {
  const { todayNotes, upcomingNotes } = getScheduleInfo(notes);
  const suggestions = [];
  
  if (todayNotes.length > 0) {
    suggestions.push("Apa jadwal saya hari ini?");
  }
  
  if (upcomingNotes.length > 0) {
    suggestions.push("Kapan jadwal selanjutnya?");
  }
  
  if (notes.length > 5) {
    suggestions.push("Berapa total note saya?");
  }
  
  if (notes.length === 0) {
    suggestions.push("Bagaimana cara menambah note?");
  }
  
  // Always include some default suggestions
  if (suggestions.length < 3) {
    const defaultSuggestions = [
      "Jadwal minggu ini?",
      "Ada reminder tidak?",
      "Motivasi dong!",
      "Help - apa saja fiturnya?"
    ];
    
    defaultSuggestions.forEach(suggestion => {
      if (suggestions.length < 4 && !suggestions.includes(suggestion)) {
        suggestions.push(suggestion);
      }
    });
  }
  
  return suggestions.slice(0, 4);
};

// Generate smart responses based on time context
export const generateTimeBasedResponse = (notes) => {
  const now = new Date();
  const hour = now.getHours();
  const { todayNotes } = getScheduleInfo(notes);
  
  let greeting = '';
  let suggestion = '';
  
  // Time-based greetings
  if (hour >= 5 && hour < 12) {
    greeting = '🌅 Selamat pagi!';
    suggestion = todayNotes.length > 0 
      ? 'Siap memulai hari dengan jadwal yang sudah direncanakan?'
      : 'Hari baru, semangat baru! Ada rencana hari ini?';
  } else if (hour >= 12 && hour < 17) {
    greeting = '☀️ Selamat siang!';
    suggestion = todayNotes.length > 0 
      ? 'Bagaimana progress jadwal hari ini?'
      : 'Siang yang produktif! Butuh bantuan planning?';
  } else if (hour >= 17 && hour < 19) {
    greeting = '🌇 Selamat sore!';
    suggestion = 'Sudah waktunya review hari ini dan planning besok!';
  } else {
    greeting = '🌙 Selamat malam!';
    suggestion = 'Waktu yang tepat untuk refleksi dan planning esok hari.';
  }
  
  return `${greeting} ${suggestion}\n\nAda yang bisa saya bantu dengan jadwal Anda?`;
};

export default generateAIResponse;