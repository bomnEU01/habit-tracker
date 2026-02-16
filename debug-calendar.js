// Kalender Debug-Skript
// Kopieren Sie diesen Code in die Browser-Console (F12 → Console-Tab)

console.log('=== KALENDER DEBUG START ===');

// 1. Prüfe ob calendar-grid existiert
const grid = document.getElementById('calendar-grid');
console.log('1. Calendar Grid gefunden:', grid !== null);
if (grid) {
    console.log('   - Grid Klassen:', grid.className);
    console.log('   - Anzahl Kinder:', grid.children.length);
    console.log('   - Grid HTML (erste 500 Zeichen):', grid.innerHTML.substring(0, 500));
}

// 2. Prüfe alle calendar-day Elemente
const allDays = document.querySelectorAll('.calendar-day');
console.log('2. Anzahl calendar-day Elemente:', allDays.length);

if (allDays.length > 0) {
    console.log('   - Erstes Element:', allDays[0]);
    console.log('   - Erstes Element HTML:', allDays[0].outerHTML);
    console.log('   - Erstes Element textContent:', allDays[0].textContent);
    console.log('   - Erstes Element Styles:');
    const styles = window.getComputedStyle(allDays[0]);
    console.log('     * display:', styles.display);
    console.log('     * color:', styles.color);
    console.log('     * font-size:', styles.fontSize);
    console.log('     * background:', styles.background);
    console.log('     * visibility:', styles.visibility);
    console.log('     * opacity:', styles.opacity);
}

// 3. Prüfe App-Objekt
console.log('3. App-Objekt existiert:', typeof app !== 'undefined');
if (typeof app !== 'undefined') {
    console.log('   - Current View:', app.currentView);
    console.log('   - Current Month:', app.currentMonth);
}

// 4. Prüfe Storage
console.log('4. Storage existiert:', typeof storage !== 'undefined');
if (typeof storage !== 'undefined') {
    console.log('   - Storage DB:', storage.db);
}

// 5. Teste Kalender-Rendering manuell
console.log('5. Teste manuelles Kalender-Rendering...');
if (typeof app !== 'undefined' && app.renderCalendarView) {
    app.renderCalendarView().then(() => {
        console.log('   - Render abgeschlossen');
        const newGrid = document.getElementById('calendar-grid');
        if (newGrid) {
            console.log('   - Neue Anzahl Kinder:', newGrid.children.length);
        }
    }).catch(err => {
        console.error('   - Render Fehler:', err);
    });
}

console.log('=== KALENDER DEBUG ENDE ===');
