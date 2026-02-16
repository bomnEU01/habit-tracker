// ===== Push Notifications Manager =====

class NotificationManager {
    constructor() {
        this.permission = 'default';
        this.isSupported = 'Notification' in window;
        this.reminderTime = '20:00';
        this.reminderEnabled = false;
        this.scheduledNotificationId = null;
    }

    // Initialize notifications
    async init() {
        if (!this.isSupported) {
            console.warn('Notifications not supported');
            return false;
        }

        this.permission = Notification.permission;
        this.loadSettings();
        
        if (this.reminderEnabled && this.permission === 'granted') {
            this.scheduleReminder();
        }

        return true;
    }

    // Request permission
    async requestPermission() {
        if (!this.isSupported) {
            return false;
        }

        try {
            const permission = await Notification.requestPermission();
            this.permission = permission;
            return permission === 'granted';
        } catch (error) {
            console.error('Error requesting notification permission:', error);
            return false;
        }
    }

    // Show notification
    showNotification(title, options = {}) {
        if (!this.isSupported || this.permission !== 'granted') {
            return null;
        }

        const defaultOptions = {
            icon: '/assets/icons/icon-192.png',
            badge: '/assets/icons/icon-192.png',
            vibrate: [200, 100, 200],
            tag: 'habit-tracker',
            requireInteraction: false
        };

        const notification = new Notification(title, {
            ...defaultOptions,
            ...options
        });

        notification.onclick = () => {
            window.focus();
            notification.close();
        };

        return notification;
    }

    // Schedule daily reminder
    scheduleReminder() {
        if (!this.reminderEnabled || this.permission !== 'granted') {
            return;
        }

        // Clear existing reminder
        if (this.scheduledNotificationId) {
            clearTimeout(this.scheduledNotificationId);
        }

        const now = new Date();
        const [hours, minutes] = this.reminderTime.split(':').map(Number);
        
        let scheduledTime = new Date();
        scheduledTime.setHours(hours, minutes, 0, 0);

        // If time has passed today, schedule for tomorrow
        if (scheduledTime <= now) {
            scheduledTime.setDate(scheduledTime.getDate() + 1);
        }

        const timeUntilNotification = scheduledTime.getTime() - now.getTime();

        this.scheduledNotificationId = setTimeout(() => {
            this.showNotification('Zeit, deinen Fortschritt zu dokumentieren! 🎯', {
                body: 'Hast du heute deine Aktivitäten erledigt?',
                tag: 'daily-reminder'
            });

            // Schedule next reminder for tomorrow
            this.scheduleReminder();
        }, timeUntilNotification);

        console.log(`Reminder scheduled for ${scheduledTime.toLocaleString()}`);
    }

    // Enable reminder
    async enableReminder(time = '20:00') {
        if (this.permission !== 'granted') {
            const granted = await this.requestPermission();
            if (!granted) {
                return false;
            }
        }

        this.reminderTime = time;
        this.reminderEnabled = true;
        this.saveSettings();
        this.scheduleReminder();
        
        return true;
    }

    // Disable reminder
    disableReminder() {
        this.reminderEnabled = false;
        this.saveSettings();
        
        if (this.scheduledNotificationId) {
            clearTimeout(this.scheduledNotificationId);
            this.scheduledNotificationId = null;
        }
    }

    // Update reminder time
    updateReminderTime(time) {
        this.reminderTime = time;
        this.saveSettings();
        
        if (this.reminderEnabled) {
            this.scheduleReminder();
        }
    }

    // Save settings to localStorage
    saveSettings() {
        localStorage.setItem('notificationSettings', JSON.stringify({
            reminderEnabled: this.reminderEnabled,
            reminderTime: this.reminderTime
        }));
    }

    // Load settings from localStorage
    loadSettings() {
        const saved = localStorage.getItem('notificationSettings');
        if (saved) {
            try {
                const settings = JSON.parse(saved);
                this.reminderEnabled = settings.reminderEnabled || false;
                this.reminderTime = settings.reminderTime || '20:00';
            } catch (error) {
                console.error('Error loading notification settings:', error);
            }
        }
    }

    // Get current settings
    getSettings() {
        return {
            isSupported: this.isSupported,
            permission: this.permission,
            reminderEnabled: this.reminderEnabled,
            reminderTime: this.reminderTime
        };
    }
}

// Create global instance
const notifications = new NotificationManager();
