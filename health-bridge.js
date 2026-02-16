/**
 * Apple Health / Health Connect Bridge
 * Schreibt erledigte Aktivitäten (mit Dauer) als aktive Kalorien in Apple Health.
 * Läuft nur in der nativen Capacitor-App (iOS/Android), im Browser keine Wirkung.
 */

(function () {
    'use strict';

    const STORAGE_KEY = 'habit-tracker-health-enabled';
    const CALORIES_PER_MINUTE = {
        Sport: 8,
        Wellness: 2,
        Lesen: 1,
        Kreativität: 1.5,
        Lernen: 2,
        Soziales: 2,
        Sonstiges: 2
    };

    function isCapacitor() {
        return typeof window.Capacitor !== 'undefined' && window.Capacitor.isNativePlatform && window.Capacitor.isNativePlatform();
    }

    function getHealthPlugin() {
        if (!isCapacitor() || !window.Capacitor.Plugins) return null;
        return window.Capacitor.Plugins.Health || window.Capacitor.Plugins.CapacitorHealth || null;
    }

    function isHealthEnabled() {
        try {
            return localStorage.getItem(STORAGE_KEY) === 'true';
        } catch (e) {
            return false;
        }
    }

    function setHealthEnabled(value) {
        try {
            localStorage.setItem(STORAGE_KEY, value ? 'true' : 'false');
        } catch (e) {}
    }

    /**
     * Prüft, ob Health auf diesem Gerät verfügbar ist.
     * @returns {Promise<{available: boolean, reason?: string}>}
     */
    async function isAvailable() {
        const Health = getHealthPlugin();
        if (!Health || typeof Health.isAvailable !== 'function') {
            return { available: false, reason: 'Plugin nicht geladen (nur in der App)' };
        }
        try {
            const result = await Health.isAvailable();
            return { available: result.available === true, reason: result.reason };
        } catch (e) {
            return { available: false, reason: e && e.message ? e.message : 'Unbekannt' };
        }
    }

    /**
     * Fordert Schreibrechte für aktive Kalorien an (Apple Health / Health Connect).
     * @returns {Promise<{success: boolean, message?: string}>}
     */
    async function requestAuthorization() {
        const Health = getHealthPlugin();
        if (!Health || typeof Health.requestAuthorization !== 'function') {
            return { success: false, message: 'Health-Plugin nur in der iOS/Android-App verfügbar.' };
        }
        try {
            await Health.requestAuthorization({
                read: [],
                write: ['calories']
            });
            setHealthEnabled(true);
            return { success: true };
        } catch (e) {
            const msg = (e && e.message) ? e.message : 'Berechtigung fehlgeschlagen';
            return { success: false, message: msg };
        }
    }

    /**
     * Schreibt eine erledigte Aktivität mit Dauer als aktive Kalorien in Health.
     * @param {Object} habit - { category, name }
     * @param {Object} log - { date, duration, completed }
     * @returns {Promise<{written: boolean, message?: string}>}
     */
    async function writeCompletion(habit, log) {
        if (!isHealthEnabled()) return { written: false };
        if (!log.completed || !log.duration || log.duration < 1) return { written: false };

        const Health = getHealthPlugin();
        if (!Health || typeof Health.saveSample !== 'function') return { written: false };

        const kcalPerMin = CALORIES_PER_MINUTE[habit.category] || CALORIES_PER_MINUTE.Sonstiges;
        const calories = Math.round(kcalPerMin * log.duration);
        if (calories < 1) return { written: false };

        const dateStr = log.date; // YYYY-MM-DD
        const startDate = new Date(dateStr + 'T12:00:00');
        if (isNaN(startDate.getTime())) return { written: false };
        const endDate = new Date(startDate.getTime() + log.duration * 60 * 1000);

        try {
            await Health.saveSample({
                dataType: 'calories',
                value: calories,
                startDate: startDate.toISOString(),
                endDate: endDate.toISOString()
            });
            return { written: true };
        } catch (e) {
            return { written: false, message: e && e.message ? e.message : 'Schreiben fehlgeschlagen' };
        }
    }

    window.HealthBridge = {
        isCapacitor: isCapacitor,
        getHealthPlugin: getHealthPlugin,
        isHealthEnabled: isHealthEnabled,
        setHealthEnabled: setHealthEnabled,
        isAvailable: isAvailable,
        requestAuthorization: requestAuthorization,
        writeCompletion: writeCompletion
    };
})();
