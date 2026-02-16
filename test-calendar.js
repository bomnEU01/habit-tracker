// Test-Skript für Kalender-Ansicht mit Puppeteer
// Führe aus mit: node test-calendar.js

const puppeteer = require('puppeteer');
const fs = require('fs');
const path = require('path');

(async () => {
    console.log('🚀 Starte Browser-Test für Habit Tracker Kalender...\n');
    
    const browser = await puppeteer.launch({
        headless: false,
        devtools: true, // Öffnet automatisch die DevTools
        args: ['--window-size=1920,1080']
    });
    
    const page = await browser.newPage();
    await page.setViewport({ width: 1920, height: 1080 });
    
    // Console-Logs sammeln
    const consoleLogs = [];
    page.on('console', msg => {
        const text = `[${msg.type()}] ${msg.text()}`;
        console.log(text);
        consoleLogs.push(text);
    });
    
    // Fehler sammeln
    page.on('pageerror', error => {
        console.error('❌ Page Error:', error.message);
        consoleLogs.push(`[ERROR] ${error.message}`);
    });
    
    console.log('1️⃣  Öffne Habit Tracker...');
    await page.goto('http://localhost:8080/index.html', { 
        waitUntil: 'networkidle0',
        timeout: 10000 
    });
    
    console.log('2️⃣  Warte auf vollständiges Laden...');
    await page.waitForTimeout(2000);
    
    console.log('3️⃣  Klicke auf Kalender-Tab...');
    await page.waitForSelector('[data-view="calendar"]');
    await page.click('[data-view="calendar"]');
    
    console.log('4️⃣  Warte auf Kalender-Rendering...');
    await page.waitForTimeout(1000);
    
    // Screenshot der gesamten Seite
    console.log('5️⃣  Erstelle Screenshot der Kalender-Ansicht...');
    await page.screenshot({ 
        path: 'screenshot-calendar-view.png',
        fullPage: true 
    });
    
    console.log('6️⃣  Führe Debug-Skript aus...');
    const debugScript = fs.readFileSync(
        path.join(__dirname, 'debug-calendar.js'), 
        'utf-8'
    );
    
    const debugResults = await page.evaluate(debugScript);
    
    console.log('\n7️⃣  Extrahiere Kalender-Informationen...');
    const calendarInfo = await page.evaluate(() => {
        const results = {
            gridExists: false,
            gridChildrenCount: 0,
            calendarDayCount: 0,
            gridHTML: '',
            appView: null,
            calendarMonth: null,
            firstDayHTML: null,
            dayElements: []
        };
        
        const grid = document.getElementById('calendar-grid');
        results.gridExists = grid !== null;
        
        if (grid) {
            results.gridChildrenCount = grid.children.length;
            results.gridHTML = grid.innerHTML.substring(0, 1000);
            
            const days = grid.querySelectorAll('.calendar-day');
            results.calendarDayCount = days.length;
            
            if (days.length > 0) {
                results.firstDayHTML = days[0].outerHTML;
                
                // Sammle Info über erste 10 Tage
                for (let i = 0; i < Math.min(10, days.length); i++) {
                    const day = days[i];
                    const styles = window.getComputedStyle(day);
                    results.dayElements.push({
                        index: i,
                        textContent: day.textContent,
                        className: day.className,
                        display: styles.display,
                        visibility: styles.visibility,
                        opacity: styles.opacity,
                        color: styles.color,
                        fontSize: styles.fontSize
                    });
                }
            }
        }
        
        if (typeof app !== 'undefined') {
            results.appView = app.currentView;
            results.calendarMonth = app.currentMonth ? app.currentMonth.toString() : null;
        }
        
        return results;
    });
    
    console.log('\n📊 === KALENDER TEST ERGEBNISSE ===\n');
    console.log('Grid existiert:', calendarInfo.gridExists);
    console.log('Grid Kinder:', calendarInfo.gridChildrenCount);
    console.log('Calendar-Day Elemente:', calendarInfo.calendarDayCount);
    console.log('Current View:', calendarInfo.appView);
    console.log('Current Month:', calendarInfo.calendarMonth);
    
    if (calendarInfo.dayElements.length > 0) {
        console.log('\nErste 3 Tag-Elemente:');
        calendarInfo.dayElements.slice(0, 3).forEach(day => {
            console.log(`  Tag ${day.index + 1}: "${day.textContent}"`);
            console.log(`    Klassen: ${day.className}`);
            console.log(`    Display: ${day.display}, Visibility: ${day.visibility}, Opacity: ${day.opacity}`);
            console.log(`    Farbe: ${day.color}, Schriftgröße: ${day.fontSize}`);
        });
    }
    
    console.log('\n📝 Console Logs:');
    consoleLogs.forEach(log => console.log('  ', log));
    
    // Speichere Ergebnisse
    const report = {
        timestamp: new Date().toISOString(),
        calendarInfo,
        consoleLogs
    };
    
    fs.writeFileSync(
        'calendar-test-report.json',
        JSON.stringify(report, null, 2)
    );
    
    console.log('\n✅ Test abgeschlossen!');
    console.log('📷 Screenshot gespeichert: screenshot-calendar-view.png');
    console.log('📄 Report gespeichert: calendar-test-report.json');
    console.log('\nBrowser bleibt offen für manuelle Inspektion...');
    console.log('Drücke Ctrl+C um zu beenden.');
    
    // Browser offen lassen für manuelle Inspektion
    // await browser.close();
})();
