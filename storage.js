// ===== IndexedDB Storage Manager =====

const DB_NAME = 'HabitTrackerDB';
const DB_VERSION = 1;
const HABITS_STORE = 'habits';
const LOGS_STORE = 'logs';

class StorageManager {
    constructor() {
        this.db = null;
    }

    // Initialize Database
    async init() {
        return new Promise((resolve, reject) => {
            const request = indexedDB.open(DB_NAME, DB_VERSION);

            request.onerror = () => reject(request.error);
            request.onsuccess = () => {
                this.db = request.result;
                resolve(this.db);
            };

            request.onupgradeneeded = (event) => {
                const db = event.target.result;

                // Create Habits Object Store
                if (!db.objectStoreNames.contains(HABITS_STORE)) {
                    const habitStore = db.createObjectStore(HABITS_STORE, { keyPath: 'id' });
                    habitStore.createIndex('isActive', 'isActive', { unique: false });
                    habitStore.createIndex('createdAt', 'createdAt', { unique: false });
                }

                // Create Logs Object Store
                if (!db.objectStoreNames.contains(LOGS_STORE)) {
                    const logStore = db.createObjectStore(LOGS_STORE, { keyPath: 'id' });
                    logStore.createIndex('habitId', 'habitId', { unique: false });
                    logStore.createIndex('date', 'date', { unique: false });
                    logStore.createIndex('habitDate', ['habitId', 'date'], { unique: true });
                }
            };
        });
    }

    // Generate UUID
    generateUUID() {
        return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
            const r = Math.random() * 16 | 0;
            const v = c === 'x' ? r : (r & 0x3 | 0x8);
            return v.toString(16);
        });
    }

    // ===== HABITS CRUD =====

    // Create Habit
    async createHabit(habitData) {
        const habit = {
            id: this.generateUUID(),
            name: habitData.name,
            category: habitData.category || 'Sonstiges',
            color: habitData.color || '#4CAF50',
            icon: habitData.icon || '🎯',
            createdAt: Date.now(),
            isActive: true
        };

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([HABITS_STORE], 'readwrite');
            const store = transaction.objectStore(HABITS_STORE);
            const request = store.add(habit);

            request.onsuccess = () => resolve(habit);
            request.onerror = () => reject(request.error);
        });
    }

    // Get All Active Habits
    async getActiveHabits() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([HABITS_STORE], 'readonly');
            const store = transaction.objectStore(HABITS_STORE);
            const request = store.getAll();

            request.onsuccess = () => {
                // Filter for active habits (isActive === true)
                const activeHabits = request.result
                    .filter(habit => habit.isActive === true)
                    .sort((a, b) => a.createdAt - b.createdAt);
                resolve(activeHabits);
            };
            request.onerror = () => reject(request.error);
        });
    }

    // Get All Habits (including inactive)
    async getAllHabits() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([HABITS_STORE], 'readonly');
            const store = transaction.objectStore(HABITS_STORE);
            const request = store.getAll();

            request.onsuccess = () => {
                const habits = request.result.sort((a, b) => a.createdAt - b.createdAt);
                resolve(habits);
            };
            request.onerror = () => reject(request.error);
        });
    }

    // Get Habit by ID
    async getHabit(habitId) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([HABITS_STORE], 'readonly');
            const store = transaction.objectStore(HABITS_STORE);
            const request = store.get(habitId);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Update Habit
    async updateHabit(habitId, updates) {
        const habit = await this.getHabit(habitId);
        if (!habit) throw new Error('Habit not found');

        const updatedHabit = { ...habit, ...updates };

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([HABITS_STORE], 'readwrite');
            const store = transaction.objectStore(HABITS_STORE);
            const request = store.put(updatedHabit);

            request.onsuccess = () => resolve(updatedHabit);
            request.onerror = () => reject(request.error);
        });
    }

    // Delete Habit (soft delete - set isActive to false)
    async deleteHabit(habitId) {
        return this.updateHabit(habitId, { isActive: false });
    }

    // Hard Delete Habit
    async hardDeleteHabit(habitId) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([HABITS_STORE], 'readwrite');
            const store = transaction.objectStore(HABITS_STORE);
            const request = store.delete(habitId);

            request.onsuccess = () => resolve(true);
            request.onerror = () => reject(request.error);
        });
    }

    // ===== LOGS CRUD =====

    // Create or Update Log
    async saveLog(logData) {
        const log = {
            id: logData.id || this.generateUUID(),
            habitId: logData.habitId,
            date: logData.date, // Format: YYYY-MM-DD
            completed: logData.completed !== undefined ? logData.completed : true,
            duration: logData.duration || null,
            notes: logData.notes || null,
            timestamp: Date.now()
        };

        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([LOGS_STORE], 'readwrite');
            const store = transaction.objectStore(LOGS_STORE);
            const request = store.put(log);

            request.onsuccess = () => resolve(log);
            request.onerror = () => reject(request.error);
        });
    }

    // Get Log for specific habit and date
    async getLog(habitId, date) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([LOGS_STORE], 'readonly');
            const store = transaction.objectStore(LOGS_STORE);
            const index = store.index('habitDate');
            const request = index.get([habitId, date]);

            request.onsuccess = () => resolve(request.result || null);
            request.onerror = () => reject(request.error);
        });
    }

    // Get All Logs for a specific habit
    async getHabitLogs(habitId) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([LOGS_STORE], 'readonly');
            const store = transaction.objectStore(LOGS_STORE);
            const index = store.index('habitId');
            const request = index.getAll(habitId);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Get All Logs for a specific date
    async getDateLogs(date) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([LOGS_STORE], 'readonly');
            const store = transaction.objectStore(LOGS_STORE);
            const index = store.index('date');
            const request = index.getAll(date);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Get Logs for date range
    async getLogsInRange(startDate, endDate) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([LOGS_STORE], 'readonly');
            const store = transaction.objectStore(LOGS_STORE);
            const index = store.index('date');
            const range = IDBKeyRange.bound(startDate, endDate);
            const request = index.getAll(range);

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error);
        });
    }

    // Delete Log
    async deleteLog(logId) {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([LOGS_STORE], 'readwrite');
            const store = transaction.objectStore(LOGS_STORE);
            const request = store.delete(logId);

            request.onsuccess = () => resolve(true);
            request.onerror = () => reject(request.error);
        });
    }

    // ===== STREAK CALCULATIONS =====

    // Calculate current streak for a habit
    async calculateStreak(habitId) {
        const logs = await this.getHabitLogs(habitId);
        const completedDates = logs
            .filter(log => log.completed)
            .map(log => log.date)
            .sort()
            .reverse(); // Most recent first

        if (completedDates.length === 0) return { current: 0, longest: 0 };

        let currentStreak = 0;
        let longestStreak = 0;
        let tempStreak = 0;

        const today = this.formatDate(new Date());
        const yesterday = this.formatDate(new Date(Date.now() - 86400000));

        // Calculate current streak
        let checkDate = completedDates.includes(today) ? today : yesterday;
        let checkTime = new Date(checkDate).getTime();

        for (const date of completedDates) {
            const logTime = new Date(date).getTime();
            
            if (logTime === checkTime) {
                currentStreak++;
                checkTime -= 86400000; // Go back one day
            } else if (logTime < checkTime) {
                break;
            }
        }

        // Calculate longest streak
        const allDates = completedDates.sort();
        for (let i = 0; i < allDates.length; i++) {
            tempStreak = 1;
            let prevDate = new Date(allDates[i]).getTime();

            for (let j = i + 1; j < allDates.length; j++) {
                const currDate = new Date(allDates[j]).getTime();
                const diff = (currDate - prevDate) / 86400000;

                if (diff === 1) {
                    tempStreak++;
                    prevDate = currDate;
                } else {
                    break;
                }
            }

            longestStreak = Math.max(longestStreak, tempStreak);
        }

        return { current: currentStreak, longest: longestStreak };
    }

    // ===== UTILITY FUNCTIONS =====

    // Format date as YYYY-MM-DD
    formatDate(date) {
        const d = new Date(date);
        const year = d.getFullYear();
        const month = String(d.getMonth() + 1).padStart(2, '0');
        const day = String(d.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    // Get today's date formatted
    getToday() {
        return this.formatDate(new Date());
    }

    // ===== DATA EXPORT/IMPORT =====

    // Export all data as JSON
    async exportData() {
        const habits = await this.getAllHabits();
        const transaction = this.db.transaction([LOGS_STORE], 'readonly');
        const store = transaction.objectStore(LOGS_STORE);
        
        return new Promise((resolve, reject) => {
            const request = store.getAll();
            
            request.onsuccess = () => {
                const logs = request.result;
                const exportData = {
                    version: DB_VERSION,
                    exportDate: new Date().toISOString(),
                    habits,
                    logs
                };
                resolve(exportData);
            };
            request.onerror = () => reject(request.error);
        });
    }

    // Import data from JSON
    async importData(data) {
        if (!data.habits || !data.logs) {
            throw new Error('Invalid data format');
        }

        // Import habits
        for (const habit of data.habits) {
            await new Promise((resolve, reject) => {
                const transaction = this.db.transaction([HABITS_STORE], 'readwrite');
                const store = transaction.objectStore(HABITS_STORE);
                const request = store.put(habit);
                
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            });
        }

        // Import logs
        for (const log of data.logs) {
            await new Promise((resolve, reject) => {
                const transaction = this.db.transaction([LOGS_STORE], 'readwrite');
                const store = transaction.objectStore(LOGS_STORE);
                const request = store.put(log);
                
                request.onsuccess = () => resolve();
                request.onerror = () => reject(request.error);
            });
        }

        return true;
    }

    // Clear all data
    async clearAllData() {
        return new Promise((resolve, reject) => {
            const transaction = this.db.transaction([HABITS_STORE, LOGS_STORE], 'readwrite');
            
            transaction.objectStore(HABITS_STORE).clear();
            transaction.objectStore(LOGS_STORE).clear();
            
            transaction.oncomplete = () => resolve(true);
            transaction.onerror = () => reject(transaction.error);
        });
    }
}

// Create global instance
const storage = new StorageManager();
