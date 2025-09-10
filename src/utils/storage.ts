// utils/storage.ts
export class StorageManager {
  private static isClient(): boolean {
    return typeof window !== 'undefined';
  }

  static setItem(key: string, value: any): boolean {
    try {
      if (!this.isClient()) return false;
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error setting localStorage item ${key}:`, error);
      return false;
    }
  }

  static getItem<T>(key: string, defaultValue: T): T {
    try {
      if (!this.isClient()) return defaultValue;
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : defaultValue;
    } catch (error) {
      console.error(`Error getting localStorage item ${key}:`, error);
      return defaultValue;
    }
  }

  static removeItem(key: string): boolean {
    try {
      if (!this.isClient()) return false;
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing localStorage item ${key}:`, error);
      return false;
    }
  }

  static clear(): boolean {
    try {
      if (!this.isClient()) return false;
      localStorage.clear();
      return true;
    } catch (error) {
      console.error('Error clearing localStorage:', error);
      return false;
    }
  }

  static getStorageSize(): { used: number; total: number; percentage: number } {
    if (!this.isClient()) {
      return { used: 0, total: 0, percentage: 0 };
    }

    try {
      let total = 0;
      for (let key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          total += localStorage[key].length + key.length;
        }
      }

      // Most browsers have ~5-10MB limit for localStorage
      const estimated_total = 5 * 1024 * 1024; // 5MB in bytes
      const percentage = (total / estimated_total) * 100;

      return {
        used: total,
        total: estimated_total,
        percentage: Math.round(percentage * 100) / 100
      };
    } catch (error) {
      console.error('Error calculating storage size:', error);
      return { used: 0, total: 0, percentage: 0 };
    }
  }
}