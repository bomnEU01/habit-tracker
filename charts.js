// ===== Charts Manager =====

class ChartsManager {
    constructor() {
        this.weeklyChart = null;
    }

    // Initialize charts
    init() {
        // Chart will be created when stats view is opened
    }

    // Create weekly completion chart
    async createWeeklyChart() {
        const canvas = document.getElementById('weekly-chart');
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        
        // Destroy existing chart
        if (this.weeklyChart) {
            this.weeklyChart.destroy();
        }

        // Get data for the last 7 days
        const weekData = await this.getWeeklyData();

        this.weeklyChart = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: weekData.labels,
                datasets: [{
                    label: 'Erledigte Aktivitäten',
                    data: weekData.values,
                    backgroundColor: getComputedStyle(document.documentElement)
                        .getPropertyValue('--primary-color').trim() || '#4CAF50',
                    borderRadius: 8,
                    barThickness: 30
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        padding: 12,
                        cornerRadius: 8,
                        titleFont: {
                            size: 14
                        },
                        bodyFont: {
                            size: 13
                        },
                        callbacks: {
                            label: function(context) {
                                return `${context.parsed.y} Aktivitäten`;
                            }
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            stepSize: 1,
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--text-secondary').trim()
                        },
                        grid: {
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--border-color').trim()
                        }
                    },
                    x: {
                        ticks: {
                            color: getComputedStyle(document.documentElement)
                                .getPropertyValue('--text-secondary').trim()
                        },
                        grid: {
                            display: false
                        }
                    }
                }
            }
        });
    }

    // Get weekly data
    async getWeeklyData() {
        const labels = [];
        const values = [];
        const today = new Date();

        for (let i = 6; i >= 0; i--) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            
            const dateStr = storage.formatDate(date);
            const dayName = this.getDayName(date, i === 0);
            
            labels.push(dayName);
            
            // Get completed habits for this date
            const logs = await storage.getDateLogs(dateStr);
            const completedCount = logs.filter(log => log.completed).length;
            values.push(completedCount);
        }

        return { labels, values };
    }

    // Get day name
    getDayName(date, isToday = false) {
        if (isToday) return 'Heute';
        
        const days = ['So', 'Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa'];
        return days[date.getDay()];
    }

    // Calculate statistics
    async calculateStats() {
        const habits = await storage.getActiveHabits();
        const today = new Date();
        
        // Calculate this week's completion rate
        let totalPossible = 0;
        let totalCompleted = 0;
        
        for (let i = 0; i < 7; i++) {
            const date = new Date(today);
            date.setDate(date.getDate() - i);
            const dateStr = storage.formatDate(date);
            
            const logs = await storage.getDateLogs(dateStr);
            totalPossible += habits.length;
            totalCompleted += logs.filter(log => log.completed).length;
        }

        const completionRate = totalPossible > 0 
            ? Math.round((totalCompleted / totalPossible) * 100) 
            : 0;

        // Calculate longest streak across all habits
        let longestStreak = 0;
        for (const habit of habits) {
            const streaks = await storage.calculateStreak(habit.id);
            longestStreak = Math.max(longestStreak, streaks.longest);
        }

        return {
            totalHabits: habits.length,
            completionRate,
            longestStreak
        };
    }

    // Get habit statistics
    async getHabitStats() {
        const habits = await storage.getActiveHabits();
        const stats = [];

        for (const habit of habits) {
            const logs = await storage.getHabitLogs(habit.id);
            const completedLogs = logs.filter(log => log.completed);
            const streaks = await storage.calculateStreak(habit.id);
            
            const completionRate = logs.length > 0 
                ? Math.round((completedLogs.length / logs.length) * 100)
                : 0;

            stats.push({
                id: habit.id,
                name: habit.name,
                icon: habit.icon,
                color: habit.color,
                totalLogs: logs.length,
                completedLogs: completedLogs.length,
                completionRate,
                currentStreak: streaks.current,
                longestStreak: streaks.longest
            });
        }

        return stats;
    }

    // Render habit statistics list
    async renderHabitStats() {
        const container = document.getElementById('habits-stats');
        if (!container) return;

        const stats = await this.getHabitStats();

        if (stats.length === 0) {
            container.innerHTML = '<p style="text-align: center; color: var(--text-secondary);">Noch keine Daten verfügbar</p>';
            return;
        }

        const iconHTML = (icon) => typeof getIconHTML === 'function' ? getIconHTML(icon) : icon;
        container.innerHTML = stats.map(stat => `
            <div class="habit-stat-item">
                <div class="habit-stat-icon">${iconHTML(stat.icon)}</div>
                <div class="habit-stat-info">
                    <div class="habit-stat-name">${stat.name}</div>
                    <div class="habit-stat-bar">
                        <div class="habit-stat-fill" style="width: ${stat.completionRate}%; background: ${stat.color};"></div>
                    </div>
                    <div class="habit-stat-text">
                        ${stat.completionRate}% • ${iconHTML('🔥')} ${stat.currentStreak} Tage • Längster: ${stat.longestStreak}
                    </div>
                </div>
            </div>
        `).join('');
    }

    async getWeeklySummaryText() {
        const stats = await this.calculateStats();
        const weekData = await this.getWeeklyData();
        const habits = await storage.getActiveHabits();
        if (habits.length === 0) return '';
        const totalPossible = habits.length * 7;
        const totalDone = weekData.values.reduce((a, b) => a + b, 0);
        const lines = [
            `Meine Woche – Habit Tracker`,
            ``,
            `${stats.completionRate}% erledigt diese Woche (${totalDone}/${totalPossible} Aktivitäten)`,
            `Längster Streak: ${stats.longestStreak} Tage`,
            ``,
            weekData.labels.map((label, i) => `${label}: ${weekData.values[i]}/${habits.length}`).join('\n')
        ];
        return lines.join('\n');
    }

    // Update all charts and stats
    async updateAll() {
        await this.createWeeklyChart();
        await this.renderHabitStats();
        
        const stats = await this.calculateStats();
        
        const totalHabitsEl = document.getElementById('total-habits');
        const completionRateEl = document.getElementById('completion-rate');
        const longestStreakEl = document.getElementById('longest-streak');

        if (totalHabitsEl) totalHabitsEl.textContent = stats.totalHabits;
        if (completionRateEl) completionRateEl.textContent = `${stats.completionRate}%`;
        if (longestStreakEl) longestStreakEl.textContent = stats.longestStreak;

        const summaryEl = document.getElementById('weekly-summary-text');
        if (summaryEl) {
            const text = await this.getWeeklySummaryText();
            summaryEl.textContent = text || 'Keine Aktivitäten diese Woche.';
        }
    }
}

// Create global instance
const charts = new ChartsManager();
