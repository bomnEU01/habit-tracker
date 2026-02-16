// ===== Main Application =====

// Motivational quotes for streak milestones (days -> array of quotes)
const STREAK_QUOTES = {
    3: [
        '„Kleine Schritte führen zu großen Veränderungen.“',
        '„Drei Tage in Folge – du bist auf dem Weg!“',
        '„Konsistenz schlägt Intensität.“',
        '„Der Anfang ist gemacht.“'
    ],
    7: [
        '„Eine Woche durchgehalten – du bist stark!“',
        '„7 Tage zeigen: Du meinst es ernst.“',
        '„Eine Gewohnheit entsteht – weiter so!“',
        '„Die erste Woche ist die wichtigste.“'
    ],
    14: [
        '„Zwei Wochen! Dein Gehirn gewöhnt sich schon dran.“',
        '„14 Tage – das ist schon richtige Routine.“',
        '„Halbe Strecke zur 30-Tage-Challenge.“',
        '„Zwei Wochen am Stück – stark.“'
    ],
    21: [
        '„Drei Wochen! Die 21-Tage-Regel im Blick.“',
        '„21 Tage – viele Gewohnheiten entstehen so.“',
        '„Über den Berg – weiter so!“'
    ],
    30: [
        '„30 Tage! Das ist eine echte Gewohnheit.“',
        '„Ein Monat durchgezogen – Respekt!“',
        '„Du hast bewiesen: Du kannst es.“',
        '„Ein Monat ohne Ausrede.“'
    ],
    50: [
        '„50 Tage – du gehörst zu den Machern!“',
        '„Über 7 Wochen am Stück – beeindruckend.“',
        '„So baut man Disziplin auf.“',
        '„50 ist die neue 10.“'
    ],
    100: [
        '„100 Tage! Du bist eine Inspiration.“',
        '„Hundert Tage Streak – außergewöhnlich!“',
        '„Das ist kein Zufall mehr, das bist du.“',
        '„100 Tage verändern dich.“'
    ]
};

const STREAK_MILESTONES = [3, 7, 14, 21, 30, 50, 100];

class HabitTrackerApp {
    constructor() {
        this.currentView = 'today';
        this.currentHabitId = null;
        this.currentLogData = null;
        this.editingHabitId = null;
        this.currentMonth = new Date();
        this.audioContext = null;
    }

    // Initialize application
    async init() {
        try {
            // Register Service Worker
            if ('serviceWorker' in navigator) {
                try {
                    const registration = await navigator.serviceWorker.register('service-worker.js');
                    console.log('Service Worker registered:', registration);
                } catch (error) {
                    console.warn('Service Worker registration failed:', error);
                }
            }
            
            // Initialize storage
            await storage.init();
            
            // Initialize notifications
            await notifications.init();
            
            // Initialize charts
            charts.init();
            
            // Setup event listeners
            this.setupEventListeners();
            
            // Load theme
            this.loadTheme();
            
            // Render initial view
            await this.renderTodayView();
            
            console.log('Habit Tracker App initialized successfully');
        } catch (error) {
            console.error('Error initializing app:', error);
            this.showToast('Fehler beim Laden der App', 'error');
        }
    }

    // Setup all event listeners
    setupEventListeners() {
        // Navigation
        const navButtons = document.querySelectorAll('.nav-btn');
        navButtons.forEach(btn => {
            btn.addEventListener('click', () => this.switchView(btn.dataset.view));
        });

        // Add habit button
        document.getElementById('add-habit-btn')?.addEventListener('click', () => {
            this.openHabitModal();
        });

        // Habit modal
        document.querySelector('#habit-modal .modal-close')?.addEventListener('click', () => {
            this.closeModal('habit-modal');
        });
        document.getElementById('cancel-habit-btn')?.addEventListener('click', () => {
            this.closeModal('habit-modal');
        });
        document.getElementById('save-habit-btn')?.addEventListener('click', () => {
            this.saveHabit();
        });

        // Icon picker
        document.querySelectorAll('.icon-option').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.icon-option').forEach(b => b.classList.remove('selected'));
                e.target.classList.add('selected');
                document.getElementById('habit-icon').value = e.target.dataset.icon;
            });
        });

        // Color picker
        document.querySelectorAll('.color-option').forEach(btn => {
            btn.addEventListener('click', (e) => {
                document.querySelectorAll('.color-option').forEach(b => b.classList.remove('selected'));
                e.target.classList.add('selected');
                document.getElementById('habit-color').value = e.target.dataset.color;
            });
        });

        // Duration modal
        document.querySelector('#duration-modal .modal-close')?.addEventListener('click', () => {
            this.closeModal('duration-modal');
        });
        document.getElementById('cancel-duration-btn')?.addEventListener('click', () => {
            this.closeModal('duration-modal');
        });
        document.getElementById('save-duration-btn')?.addEventListener('click', () => {
            this.saveDuration();
        });

        // Notes modal
        document.querySelector('#notes-modal .modal-close')?.addEventListener('click', () => {
            this.closeModal('notes-modal');
        });
        document.getElementById('cancel-notes-btn')?.addEventListener('click', () => {
            this.closeModal('notes-modal');
        });
        document.getElementById('save-notes-btn')?.addEventListener('click', () => {
            this.saveNotes();
        });

        // Day details modal
        document.querySelector('#day-details-modal .modal-close')?.addEventListener('click', () => {
            this.closeModal('day-details-modal');
        });

        // Calendar navigation
        document.getElementById('prev-month')?.addEventListener('click', () => {
            this.currentMonth.setMonth(this.currentMonth.getMonth() - 1);
            this.renderCalendarView();
        });
        document.getElementById('next-month')?.addEventListener('click', () => {
            this.currentMonth.setMonth(this.currentMonth.getMonth() + 1);
            this.renderCalendarView();
        });

        // Settings
        document.getElementById('reminder-toggle')?.addEventListener('change', (e) => {
            this.toggleReminder(e.target.checked);
        });
        document.getElementById('reminder-time')?.addEventListener('change', (e) => {
            this.updateReminderTime(e.target.value);
        });
        document.getElementById('theme-select')?.addEventListener('change', (e) => {
            this.changeTheme(e.target.value);
        });
        document.getElementById('export-data-btn')?.addEventListener('click', () => {
            this.exportData();
        });
        document.getElementById('import-data-btn')?.addEventListener('click', () => {
            document.getElementById('import-file-input')?.click();
        });
        document.getElementById('import-file-input')?.addEventListener('change', (e) => {
            this.importData(e.target.files[0]);
        });

        document.getElementById('share-weekly-btn')?.addEventListener('click', () => {
            this.shareWeeklySummary();
        });

        document.getElementById('health-sync-toggle')?.addEventListener('change', (e) => {
            if (window.HealthBridge) window.HealthBridge.setHealthEnabled(e.target.checked);
        });
        document.getElementById('health-permission-btn')?.addEventListener('click', () => {
            this.requestHealthPermission();
        });

        // Close modals on background click
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal.id);
                }
            });
        });
    }

    // ===== VIEW MANAGEMENT =====

    switchView(viewName) {
        if (viewName === this.currentView) return;

        const previousView = this.currentView;
        const outgoingEl = document.getElementById(`${previousView}-view`);
        const incomingEl = document.getElementById(`${viewName}-view`);

        // Page transition: leave
        if (outgoingEl) {
            outgoingEl.classList.add('view-leaving');
        }

        const transitionDuration = 280;
        setTimeout(() => {
            this.currentView = viewName;

            document.querySelectorAll('.nav-btn').forEach(btn => {
                btn.classList.toggle('active', btn.dataset.view === viewName);
            });

            document.querySelectorAll('.view').forEach(view => {
                view.classList.remove('active', 'view-leaving');
            });
            if (incomingEl) incomingEl.classList.add('active');

            const titles = {
                today: 'Heute',
                calendar: 'Kalender',
                stats: 'Statistik',
                settings: 'Einstellungen'
            };
            const titleEl = document.getElementById('header-title');
            if (titleEl) titleEl.textContent = titles[viewName];

            const addBtn = document.getElementById('add-habit-btn');
            if (addBtn) addBtn.style.display = viewName === 'today' ? 'flex' : 'none';

            if (viewName === 'today') {
                this.renderTodayView();
            } else if (viewName === 'calendar') {
                this.renderCalendarView();
            } else if (viewName === 'stats') {
                charts.updateAll();
            } else if (viewName === 'settings') {
                this.renderSettingsView();
            }
        }, transitionDuration);
    }

    // ===== TODAY VIEW =====

    async renderTodayView() {
        const habits = await storage.getActiveHabits();
        const today = storage.getToday();
        const container = document.getElementById('habits-list');
        const emptyState = document.getElementById('empty-state');

        // Update date display
        const dateDisplay = document.getElementById('today-date');
        if (dateDisplay) {
            dateDisplay.textContent = this.formatDateString(new Date());
        }

        if (habits.length === 0) {
            container.innerHTML = '';
            emptyState?.classList.remove('hidden');
            this.updateTodayProgress(0, 0);
            return;
        }

        emptyState?.classList.add('hidden');

        // Render habits
        const habitsHTML = await Promise.all(habits.map(async habit => {
            const log = await storage.getLog(habit.id, today);
            const streaks = await storage.calculateStreak(habit.id);

            const iconHTML = typeof getIconHTML === 'function' ? getIconHTML(habit.icon) : `<span class="habit-icon-emoji">${habit.icon}</span>`;
            const streakIconHTML = typeof getIconHTML === 'function' ? getIconHTML('🔥', 'habit-icon-svg habit-streak-flame') : '🔥';
            return `
                <div class="habit-item" style="border-left-color: ${habit.color};" data-habit-id="${habit.id}">
                    <div class="habit-header">
                        <div class="habit-checkbox ${log?.completed ? 'checked' : ''}" 
                             onclick="app.toggleHabit('${habit.id}')">
                        </div>
                        <div class="habit-icon">${iconHTML}</div>
                        <div class="habit-info">
                            <div class="habit-name">${habit.name}</div>
                            <div class="habit-streak">${streakIconHTML} ${streaks.current} Tage</div>
                        </div>
                    </div>
                    <div class="habit-actions">
                        <button class="habit-action-btn ${log?.duration ? 'has-data' : ''}" 
                                onclick="app.openDurationModal('${habit.id}')">
                            ${log?.duration ? `⏱️ ${log.duration} Min` : '+ Zeit'}
                        </button>
                        <button class="habit-action-btn ${log?.notes ? 'has-data' : ''}" 
                                onclick="app.openNotesModal('${habit.id}')">
                            ${log?.notes ? '📝 Notiz' : '+ Notiz'}
                        </button>
                    </div>
                </div>
            `;
        }));

        container.innerHTML = habitsHTML.join('');

        // Update progress
        const completedCount = (await storage.getDateLogs(today))
            .filter(log => log.completed).length;
        this.updateTodayProgress(completedCount, habits.length);
    }

    async toggleHabit(habitId) {
        try {
            const today = storage.getToday();
            const existingLog = await storage.getLog(habitId, today);

            if (existingLog) {
                // Toggle completion status
                await storage.saveLog({
                    ...existingLog,
                    completed: !existingLog.completed
                });
            } else {
                // Create new log
                await storage.saveLog({
                    habitId,
                    date: today,
                    completed: true
                });
            }

            // Haptic feedback (if available)
            if (navigator.vibrate) {
                navigator.vibrate(50);
            }

            // Re-render today view
            await this.renderTodayView();
            
            const log = await storage.getLog(habitId, today);
            if (log?.completed) {
                this.playCheckSound();
                this.showToast('Großartig! 🎉', 'success');
                const streaks = await storage.calculateStreak(habitId);
                this.showStreakMilestoneIfReached(streaks.current);
                if (window.HealthBridge && window.HealthBridge.isHealthEnabled() && log.duration) {
                    const habit = await storage.getHabit(habitId);
                    if (habit) window.HealthBridge.writeCompletion(habit, log).catch(() => {});
                }
            }
        } catch (error) {
            console.error('Error toggling habit:', error);
            this.showToast('Fehler beim Speichern', 'error');
        }
    }

    updateTodayProgress(completed, total) {
        const progressFill = document.getElementById('today-progress-fill');
        const progressText = document.getElementById('today-progress-text');

        if (progressFill && progressText) {
            const percentage = total > 0 ? (completed / total) * 100 : 0;
            progressFill.style.width = `${percentage}%`;
            progressText.textContent = `${completed}/${total} erledigt`;
            
            // Trigger confetti and celebration sound when 100% completed
            if (percentage === 100 && total > 0) {
                this.triggerConfetti();
                this.playCelebrationSound();
            }
        }
    }

    // Confetti animation
    triggerConfetti() {
        const colors = ['#4CAF50', '#66BB6A', '#81C784', '#A5D6A7', '#FFD54F', '#FF9800'];
        const confettiCount = 50;
        
        for (let i = 0; i < confettiCount; i++) {
            setTimeout(() => {
                const confetti = document.createElement('div');
                confetti.className = 'confetti';
                confetti.style.left = Math.random() * 100 + '%';
                confetti.style.top = '-10px';
                confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
                confetti.style.transform = `rotate(${Math.random() * 360}deg)`;
                confetti.style.animationDelay = Math.random() * 0.5 + 's';
                
                document.body.appendChild(confetti);
                
                setTimeout(() => confetti.remove(), 3000);
            }, i * 30);
        }
    }

    playCheckSound() {
        try {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            const ctx = this.audioContext;
            const t = ctx.currentTime;
            const playTone = (freq, start, duration, vol = 0.12) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, t + start);
                gain.gain.setValueAtTime(0, t + start);
                gain.gain.linearRampToValueAtTime(vol, t + start + 0.02);
                gain.gain.exponentialRampToValueAtTime(0.001, t + start + duration);
                osc.start(t + start);
                osc.stop(t + start + duration);
            };
            playTone(523.25, 0, 0.12);      // C5
            playTone(659.25, 0.06, 0.18);   // E5 – kurzer Zweiton „Check“
        } catch (e) {
            // Ignore if AudioContext not allowed (e.g. autoplay policy)
        }
    }

    playCelebrationSound() {
        try {
            if (!this.audioContext) {
                this.audioContext = new (window.AudioContext || window.webkitAudioContext)();
            }
            const ctx = this.audioContext;
            const t = ctx.currentTime;
            const playTone = (freq, start, duration, vol = 0.1) => {
                const osc = ctx.createOscillator();
                const gain = ctx.createGain();
                osc.connect(gain);
                gain.connect(ctx.destination);
                osc.type = 'sine';
                osc.frequency.setValueAtTime(freq, t + start);
                gain.gain.setValueAtTime(0, t + start);
                gain.gain.linearRampToValueAtTime(vol, t + start + 0.03);
                gain.gain.exponentialRampToValueAtTime(0.001, t + start + duration);
                osc.start(t + start);
                osc.stop(t + start + duration);
            };
            playTone(523.25, 0, 0.15);      // C5
            playTone(659.25, 0.08, 0.15);   // E5
            playTone(783.99, 0.16, 0.2);    // G5 – kleines „Erfolgs-Arpeggio“
        } catch (e) {}
    }

    showStreakMilestoneIfReached(currentStreak) {
        if (!STREAK_MILESTONES.includes(currentStreak)) return;
        const quotes = STREAK_QUOTES[currentStreak];
        if (!quotes || quotes.length === 0) return;
        const quote = quotes[Math.floor(Math.random() * quotes.length)];
        const title = `${currentStreak} Tage Streak! 🔥`;
        this.showToast(`${title}\n${quote}`, 'milestone', 5000);
    }

    async shareWeeklySummary() {
        const text = await charts.getWeeklySummaryText();
        if (!text) {
            this.showToast('Keine Daten zum Teilen', 'error');
            return;
        }
        try {
            if (navigator.share) {
                await navigator.share({
                    title: 'Meine Woche – Habit Tracker',
                    text
                });
                this.showToast('Geteilt!', 'success');
            } else {
                this.fallbackCopySummary(text);
            }
        } catch (err) {
            if (err.name === 'AbortError') return;
            this.fallbackCopySummary(text);
        }
    }

    fallbackCopySummary(text) {
        navigator.clipboard.writeText(text).then(() => {
            this.showToast('In Zwischenablage kopiert', 'success');
        }).catch(() => {
            this.showToast('Teilen fehlgeschlagen', 'error');
        });
    }

    formatDateString(date) {
        const days = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
        const months = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 
                       'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
        
        return `${days[date.getDay()]}, ${date.getDate()}. ${months[date.getMonth()]}`;
    }

    // ===== CALENDAR VIEW =====

    async renderCalendarView() {
        const year = this.currentMonth.getFullYear();
        const month = this.currentMonth.getMonth();

        // Update month display
        const monthNames = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni',
                           'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];
        const monthDisplay = document.getElementById('calendar-month');
        if (monthDisplay) {
            monthDisplay.textContent = `${monthNames[month]} ${year}`;
        }

        // Generate calendar
        const grid = document.getElementById('calendar-grid');
        if (!grid) {
            console.error('Calendar grid not found!');
            return;
        }

        grid.innerHTML = '';

        // Add day headers
        const dayHeaders = ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'];
        dayHeaders.forEach(day => {
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day header';
            dayEl.textContent = day;
            grid.appendChild(dayEl);
        });

        // Get first day of month (0 = Sunday, 1 = Monday, etc.)
        const firstDay = new Date(year, month, 1);
        let startDay = firstDay.getDay();
        startDay = startDay === 0 ? 6 : startDay - 1; // Convert to Monday = 0

        // Get days in month
        const daysInMonth = new Date(year, month + 1, 0).getDate();
        const daysInPrevMonth = new Date(year, month, 0).getDate();

        // Get all habits
        const habits = await storage.getActiveHabits();
        const habitCount = habits.length;

        // Add previous month's days
        for (let i = startDay - 1; i >= 0; i--) {
            const day = daysInPrevMonth - i;
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day other-month';
            dayEl.textContent = day;
            grid.appendChild(dayEl);
        }

        // Add current month's days
        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(year, month, day);
            const dateStr = storage.formatDate(date);
            const logs = await storage.getDateLogs(dateStr);
            const completedCount = logs.filter(log => log.completed).length;

            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day';
            dayEl.textContent = day;

            // Mark today
            const today = new Date();
            if (date.toDateString() === today.toDateString()) {
                dayEl.classList.add('today');
            }

            // Color based on completion
            if (habitCount > 0 && completedCount > 0) {
                if (completedCount === habitCount) {
                    dayEl.classList.add('complete');
                } else {
                    dayEl.classList.add('partial');
                }
            } else if (habitCount > 0) {
                dayEl.classList.add('none');
            }

            dayEl.addEventListener('click', () => this.showDayDetails(dateStr));
            grid.appendChild(dayEl);
        }

        // Fill remaining cells
        const totalCells = grid.children.length - 7; // Minus headers
        const remainingCells = 35 - totalCells;
        for (let i = 1; i <= remainingCells; i++) {
            const dayEl = document.createElement('div');
            dayEl.className = 'calendar-day other-month';
            dayEl.textContent = i;
            grid.appendChild(dayEl);
        }
    }

    async showDayDetails(dateStr) {
        const logs = await storage.getDateLogs(dateStr);
        const habits = await storage.getActiveHabits();

        if (habits.length === 0) {
            this.showToast('Noch keine Aktivitäten vorhanden');
            return;
        }

        const date = new Date(dateStr);
        
        // Update modal header with formatted date
        const dateHeader = document.getElementById('day-details-date');
        if (dateHeader) {
            dateHeader.textContent = this.formatDateString(date);
        }

        // Calculate progress
        const completedCount = logs.filter(log => log.completed).length;
        const totalCount = habits.length;

        // Update progress bar
        const progressFill = document.getElementById('day-details-progress-fill');
        const progressText = document.getElementById('day-details-progress-text');
        if (progressFill && progressText) {
            const percentage = totalCount > 0 ? (completedCount / totalCount) * 100 : 0;
            progressFill.style.width = `${percentage}%`;
            progressText.textContent = `${completedCount}/${totalCount} erledigt`;
        }

        // Render activities list
        const listContainer = document.getElementById('day-details-list');
        const emptyState = document.getElementById('day-details-empty');

        if (!listContainer) return;

        const activitiesHTML = habits.map(habit => {
            const log = logs.find(l => l.habitId === habit.id);
            const isCompleted = log?.completed || false;
            const duration = log?.duration;
            const notes = log?.notes;

            let metaBadges = '';
            if (duration) {
                metaBadges += `<span class="day-detail-badge duration">⏱️ ${duration} Min</span>`;
            }
            if (notes) {
                metaBadges = metaBadges + `<span class="day-detail-badge">📝 Notiz</span>`;
            }

            let notesSection = '';
            if (notes) {
                notesSection = `<div class="day-detail-note">${notes}</div>`;
            }

            return `
                <div class="day-detail-item ${isCompleted ? 'completed' : 'not-completed'}" style="border-left-color: ${habit.color};">
                    <div class="day-detail-status ${isCompleted ? 'completed' : 'not-completed'}">
                        ${isCompleted ? '✓' : '○'}
                    </div>
                    <div class="day-detail-icon">${typeof getIconHTML === 'function' ? getIconHTML(habit.icon) : habit.icon}</div>
                    <div class="day-detail-content">
                        <div class="day-detail-name">${habit.name}</div>
                        ${metaBadges ? `<div class="day-detail-meta">${metaBadges}</div>` : ''}
                        ${notesSection}
                    </div>
                </div>
            `;
        }).join('');

        listContainer.innerHTML = activitiesHTML;

        if (emptyState) {
            emptyState.classList.add('hidden');
        }

        // Open the modal
        document.getElementById('day-details-modal')?.classList.add('active');
    }

    // ===== SETTINGS VIEW =====

    async renderSettingsView() {
        // Update notification settings
        const settings = notifications.getSettings();
        const reminderToggle = document.getElementById('reminder-toggle');
        const reminderTime = document.getElementById('reminder-time');
        const reminderTimeContainer = document.getElementById('reminder-time-container');

        if (reminderToggle) {
            reminderToggle.checked = settings.reminderEnabled;
        }
        if (reminderTime) {
            reminderTime.value = settings.reminderTime;
        }
        if (reminderTimeContainer) {
            reminderTimeContainer.style.display = settings.reminderEnabled ? 'flex' : 'none';
        }

        // Update theme setting
        const theme = localStorage.getItem('theme') || 'auto';
        const themeSelect = document.getElementById('theme-select');
        if (themeSelect) {
            themeSelect.value = theme;
        }

        // Apple Health: nur in der App sichtbar
        const healthSection = document.getElementById('apple-health-section');
        const healthToggle = document.getElementById('health-sync-toggle');
        if (healthSection && window.HealthBridge) {
            healthSection.style.display = window.HealthBridge.isCapacitor() ? 'block' : 'none';
            if (healthToggle) healthToggle.checked = window.HealthBridge.isHealthEnabled();
        }

        // Render manage habits list
        await this.renderManageHabits();
    }

    async requestHealthPermission() {
        if (!window.HealthBridge) {
            this.showToast('Nur in der iOS-App verfügbar', 'error');
            return;
        }
        const result = await window.HealthBridge.requestAuthorization();
        if (result.success) {
            this.showToast('Berechtigung erteilt', 'success');
            document.getElementById('health-sync-toggle').checked = true;
        } else {
            this.showToast(result.message || 'Berechtigung fehlgeschlagen', 'error');
        }
    }

    async renderManageHabits() {
        const habits = await storage.getAllHabits();
        const container = document.getElementById('manage-habits-list');
        if (!container) return;

        if (habits.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Noch keine Aktivitäten</p>';
            return;
        }

        container.innerHTML = habits.map(habit => `
            <div class="manage-habit-item" style="border-left-color: ${habit.color};">
                <div class="manage-habit-icon">${typeof getIconHTML === 'function' ? getIconHTML(habit.icon) : habit.icon}</div>
                <div class="manage-habit-info">
                    <div class="manage-habit-name">${habit.name}</div>
                    <div class="manage-habit-category">${habit.category}</div>
                </div>
                <div class="manage-habit-actions">
                    <button class="manage-habit-btn" onclick="app.editHabit('${habit.id}')">
                        ✏️ Bearbeiten
                    </button>
                    <button class="manage-habit-btn delete" onclick="app.confirmDeleteHabit('${habit.id}')">
                        🗑️ Löschen
                    </button>
                </div>
            </div>
        `).join('');
    }

    // ===== HABIT MANAGEMENT =====

    openHabitModal(habitId = null) {
        this.editingHabitId = habitId;
        const modal = document.getElementById('habit-modal');
        const title = document.getElementById('habit-modal-title');
        
        if (habitId) {
            title.textContent = 'Aktivität bearbeiten';
            this.loadHabitData(habitId);
        } else {
            title.textContent = 'Neue Aktivität';
            this.resetHabitForm();
        }

        modal?.classList.add('active');
    }

    async loadHabitData(habitId) {
        const habit = await storage.getHabit(habitId);
        if (!habit) return;

        document.getElementById('habit-name').value = habit.name;
        document.getElementById('habit-category').value = habit.category;
        document.getElementById('habit-icon').value = habit.icon;
        document.getElementById('habit-color').value = habit.color;

        // Update icon picker
        document.querySelectorAll('.icon-option').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.icon === habit.icon);
        });

        // Update color picker
        document.querySelectorAll('.color-option').forEach(btn => {
            btn.classList.toggle('selected', btn.dataset.color === habit.color);
        });
    }

    resetHabitForm() {
        document.getElementById('habit-name').value = '';
        document.getElementById('habit-category').value = 'Wellness';
        document.getElementById('habit-icon').value = '🎯';
        document.getElementById('habit-color').value = '#4CAF50';

        document.querySelectorAll('.icon-option').forEach((btn, i) => {
            btn.classList.toggle('selected', i === 0);
        });

        document.querySelectorAll('.color-option').forEach((btn, i) => {
            btn.classList.toggle('selected', i === 0);
        });
    }

    async saveHabit() {
        const name = document.getElementById('habit-name').value.trim();
        const category = document.getElementById('habit-category').value;
        const icon = document.getElementById('habit-icon').value;
        const color = document.getElementById('habit-color').value;

        if (!name) {
            this.showToast('Bitte gib einen Namen ein', 'error');
            return;
        }

        try {
            if (this.editingHabitId) {
                await storage.updateHabit(this.editingHabitId, { name, category, icon, color });
                this.showToast('Aktivität aktualisiert', 'success');
            } else {
                await storage.createHabit({ name, category, icon, color });
                this.showToast('Aktivität erstellt', 'success');
            }

            this.closeModal('habit-modal');
            
            if (this.currentView === 'today') {
                await this.renderTodayView();
            } else if (this.currentView === 'settings') {
                await this.renderManageHabits();
            }
        } catch (error) {
            console.error('Error saving habit:', error);
            this.showToast('Fehler beim Speichern', 'error');
        }
    }

    async editHabit(habitId) {
        this.openHabitModal(habitId);
    }

    async confirmDeleteHabit(habitId) {
        const habit = await storage.getHabit(habitId);
        if (!habit) return;

        if (confirm(`Möchtest du "${habit.name}" wirklich löschen?\n\nAlle zugehörigen Daten gehen verloren.`)) {
            try {
                await storage.hardDeleteHabit(habitId);
                
                // Delete all logs for this habit
                const logs = await storage.getHabitLogs(habitId);
                for (const log of logs) {
                    await storage.deleteLog(log.id);
                }

                this.showToast('Aktivität gelöscht', 'success');
                await this.renderManageHabits();
                
                if (this.currentView === 'today') {
                    await this.renderTodayView();
                }
            } catch (error) {
                console.error('Error deleting habit:', error);
                this.showToast('Fehler beim Löschen', 'error');
            }
        }
    }

    // ===== DURATION MODAL =====

    async openDurationModal(habitId) {
        this.currentHabitId = habitId;
        const today = storage.getToday();
        const log = await storage.getLog(habitId, today);

        const input = document.getElementById('duration-input');
        if (input) {
            input.value = log?.duration || '';
        }

        document.getElementById('duration-modal')?.classList.add('active');
    }

    async saveDuration() {
        const duration = parseInt(document.getElementById('duration-input').value);
        
        if (!duration || duration < 1) {
            this.showToast('Bitte gib eine gültige Dauer ein', 'error');
            return;
        }

        try {
            const today = storage.getToday();
            const existingLog = await storage.getLog(this.currentHabitId, today);

            await storage.saveLog({
                ...existingLog,
                habitId: this.currentHabitId,
                date: today,
                completed: existingLog?.completed || false,
                duration
            });

            this.closeModal('duration-modal');
            await this.renderTodayView();
            this.showToast('Dauer gespeichert', 'success');

            if (window.HealthBridge && window.HealthBridge.isHealthEnabled()) {
                const habit = await storage.getHabit(this.currentHabitId);
                const log = await storage.getLog(this.currentHabitId, today);
                if (habit && log?.completed && log?.duration) {
                    window.HealthBridge.writeCompletion(habit, log).catch(() => {});
                }
            }
        } catch (error) {
            console.error('Error saving duration:', error);
            this.showToast('Fehler beim Speichern', 'error');
        }
    }

    // ===== NOTES MODAL =====

    async openNotesModal(habitId) {
        this.currentHabitId = habitId;
        const today = storage.getToday();
        const log = await storage.getLog(habitId, today);

        const input = document.getElementById('notes-input');
        if (input) {
            input.value = log?.notes || '';
        }

        document.getElementById('notes-modal')?.classList.add('active');
    }

    async saveNotes() {
        const notes = document.getElementById('notes-input').value.trim();

        try {
            const today = storage.getToday();
            const existingLog = await storage.getLog(this.currentHabitId, today);

            await storage.saveLog({
                ...existingLog,
                habitId: this.currentHabitId,
                date: today,
                completed: existingLog?.completed || false,
                notes: notes || null
            });

            this.closeModal('notes-modal');
            await this.renderTodayView();
            this.showToast('Notiz gespeichert', 'success');
        } catch (error) {
            console.error('Error saving notes:', error);
            this.showToast('Fehler beim Speichern', 'error');
        }
    }

    // ===== NOTIFICATIONS =====

    async toggleReminder(enabled) {
        const reminderTimeContainer = document.getElementById('reminder-time-container');
        
        if (enabled) {
            const time = document.getElementById('reminder-time').value;
            const success = await notifications.enableReminder(time);
            
            if (!success) {
                document.getElementById('reminder-toggle').checked = false;
                this.showToast('Benachrichtigungen wurden abgelehnt', 'error');
                return;
            }
            
            reminderTimeContainer.style.display = 'flex';
            this.showToast('Erinnerung aktiviert', 'success');
        } else {
            notifications.disableReminder();
            reminderTimeContainer.style.display = 'none';
            this.showToast('Erinnerung deaktiviert');
        }
    }

    updateReminderTime(time) {
        notifications.updateReminderTime(time);
        this.showToast('Uhrzeit aktualisiert', 'success');
    }

    // ===== THEME =====

    loadTheme() {
        const theme = localStorage.getItem('theme') || 'auto';
        this.applyTheme(theme);
    }

    changeTheme(theme) {
        localStorage.setItem('theme', theme);
        this.applyTheme(theme);
        this.showToast('Theme geändert', 'success');
    }

    applyTheme(theme) {
        if (theme === 'auto') {
            document.documentElement.removeAttribute('data-theme');
        } else {
            document.documentElement.setAttribute('data-theme', theme);
        }
    }

    // ===== DATA EXPORT/IMPORT =====

    async exportData() {
        try {
            const data = await storage.exportData();
            const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `habit-tracker-backup-${Date.now()}.json`;
            a.click();
            
            URL.revokeObjectURL(url);
            this.showToast('Daten exportiert', 'success');
        } catch (error) {
            console.error('Error exporting data:', error);
            this.showToast('Fehler beim Export', 'error');
        }
    }

    async importData(file) {
        if (!file) return;

        try {
            const text = await file.text();
            const data = JSON.parse(text);
            
            if (confirm('Möchtest du die Daten wirklich importieren?\n\nDies überschreibt vorhandene Daten.')) {
                await storage.importData(data);
                this.showToast('Daten importiert', 'success');
                
                // Refresh current view
                this.switchView(this.currentView);
            }
        } catch (error) {
            console.error('Error importing data:', error);
            this.showToast('Fehler beim Import', 'error');
        }
    }

    // ===== UTILITY =====

    closeModal(modalId) {
        document.getElementById(modalId)?.classList.remove('active');
    }

    showToast(message, type = 'info', duration = 3000) {
        const container = document.getElementById('toast-container');
        if (!container) return;

        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        if (type === 'milestone' && message.includes('\n')) {
            const [title, quote] = message.split('\n');
            toast.innerHTML = `<span>${title}</span><span class="toast-quote">${quote}</span>`;
        } else {
            toast.textContent = message;
        }
        toast.style.whiteSpace = type === 'milestone' ? 'normal' : 'nowrap';
        
        container.appendChild(toast);

        setTimeout(() => toast.remove(), duration);
    }
}

// Initialize app when DOM is ready
let app;
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        app = new HabitTrackerApp();
        app.init();
    });
} else {
    app = new HabitTrackerApp();
    app.init();
}
