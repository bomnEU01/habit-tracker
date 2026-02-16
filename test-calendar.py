#!/usr/bin/env python3
"""
Habit Tracker Kalender Test mit Selenium
"""

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support.ui import WebDriverWait
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.chrome.options import Options
import json
import time
from datetime import datetime

def main():
    print("🚀 Starte Browser-Test für Habit Tracker Kalender...\n")
    
    # Chrome-Optionen
    chrome_options = Options()
    chrome_options.add_argument('--start-maximized')
    chrome_options.add_experimental_option('excludeSwitches', ['enable-logging'])
    
    # Browser starten
    print("1️⃣  Starte Chrome...")
    driver = webdriver.Chrome(options=chrome_options)
    
    # Console-Logs sammeln
    console_logs = []
    
    try:
        # Seite laden
        print("2️⃣  Öffne Habit Tracker...")
        driver.get('http://localhost:8080/index.html')
        
        # Warte auf vollständiges Laden
        print("3️⃣  Warte auf vollständiges Laden...")
        WebDriverWait(driver, 10).until(
            EC.presence_of_element_located((By.ID, 'app'))
        )
        time.sleep(2)
        
        # Sammle initiale Console-Logs
        logs = driver.get_log('browser')
        for log in logs:
            console_logs.append(log)
            print(f"   [Console] {log['level']}: {log['message']}")
        
        # Screenshot 1: Initial View
        print("\n4️⃣  Screenshot: Initial View")
        driver.save_screenshot('screenshot-01-initial.png')
        
        # Zum Kalender navigieren
        print("\n5️⃣  Klicke auf Kalender-Tab...")
        calendar_btn = WebDriverWait(driver, 10).until(
            EC.element_to_be_clickable((By.CSS_SELECTOR, '[data-view="calendar"]'))
        )
        calendar_btn.click()
        time.sleep(1)
        
        # Sammle Console-Logs nach Navigation
        logs = driver.get_log('browser')
        for log in logs:
            console_logs.append(log)
            print(f"   [Console] {log['level']}: {log['message']}")
        
        # Screenshot 2: Calendar View
        print("\n6️⃣  Screenshot: Calendar View")
        driver.save_screenshot('screenshot-02-calendar.png')
        
        # Debug-Skript ausführen
        print("\n7️⃣  Führe Debug-Skript aus...")
        
        with open('debug-calendar.js', 'r', encoding='utf-8') as f:
            debug_script = f.read()
        
        # Führe Debug-Skript aus
        driver.execute_script(debug_script)
        time.sleep(1)
        
        # Sammle Console-Logs nach Debug
        logs = driver.get_log('browser')
        print("\n📝 Debug Console-Logs:")
        for log in logs:
            console_logs.append(log)
            print(f"   [{log['level']}] {log['message']}")
        
        # Extrahiere Kalender-Informationen
        print("\n8️⃣  Extrahiere Kalender-Informationen...")
        
        calendar_info = driver.execute_script("""
            const results = {
                gridExists: false,
                gridChildrenCount: 0,
                calendarDayCount: 0,
                gridHTML: '',
                appView: null,
                calendarMonth: null,
                dayElements: [],
                viewClasses: ''
            };
            
            // Calendar Grid
            const grid = document.getElementById('calendar-grid');
            results.gridExists = grid !== null;
            
            if (grid) {
                results.gridChildrenCount = grid.children.length;
                results.gridHTML = grid.innerHTML.substring(0, 1000);
                
                // Calendar Days
                const days = grid.querySelectorAll('.calendar-day');
                results.calendarDayCount = days.length;
                
                // Erste 10 Tage
                for (let i = 0; i < Math.min(10, days.length); i++) {
                    const day = days[i];
                    const styles = window.getComputedStyle(day);
                    results.dayElements.push({
                        index: i,
                        textContent: day.textContent.trim(),
                        className: day.className,
                        display: styles.display,
                        visibility: styles.visibility,
                        opacity: styles.opacity,
                        color: styles.color,
                        fontSize: styles.fontSize,
                        backgroundColor: styles.backgroundColor
                    });
                }
            }
            
            // App Status
            if (typeof app !== 'undefined') {
                results.appView = app.currentView;
                results.calendarMonth = app.currentMonth ? app.currentMonth.toString() : null;
            }
            
            // Calendar View
            const calendarView = document.getElementById('calendar-view');
            if (calendarView) {
                results.viewClasses = calendarView.className;
            }
            
            return results;
        """)
        
        # Ergebnisse ausgeben
        print("\n" + "="*60)
        print("📊 KALENDER TEST ERGEBNISSE")
        print("="*60)
        print(f"✓ Grid existiert: {calendar_info['gridExists']}")
        print(f"✓ Grid Kinder: {calendar_info['gridChildrenCount']}")
        print(f"✓ Calendar-Day Elemente: {calendar_info['calendarDayCount']}")
        print(f"✓ Current View: {calendar_info['appView']}")
        print(f"✓ Calendar View Klassen: {calendar_info['viewClasses']}")
        print(f"✓ Current Month: {calendar_info['calendarMonth']}")
        
        if calendar_info['dayElements']:
            print(f"\n📅 Erste 5 Tag-Elemente:")
            for day in calendar_info['dayElements'][:5]:
                print(f"   Tag {day['index'] + 1}: '{day['textContent']}'")
                print(f"      Klassen: {day['className']}")
                print(f"      Display: {day['display']}, Visibility: {day['visibility']}")
                print(f"      Farbe: {day['color']}, BG: {day['backgroundColor']}")
                print()
        
        # Screenshot 3: Final State
        print("9️⃣  Screenshot: Final State")
        driver.save_screenshot('screenshot-03-final.png')
        
        # Report speichern
        report = {
            'timestamp': datetime.now().isoformat(),
            'calendar_info': calendar_info,
            'console_logs': [
                {
                    'level': log['level'],
                    'message': log['message'],
                    'timestamp': log['timestamp']
                }
                for log in console_logs
            ]
        }
        
        with open('calendar-test-report.json', 'w', encoding='utf-8') as f:
            json.dump(report, f, indent=2, ensure_ascii=False)
        
        print("\n✅ Test abgeschlossen!")
        print("📷 Screenshots gespeichert:")
        print("   - screenshot-01-initial.png")
        print("   - screenshot-02-calendar.png")
        print("   - screenshot-03-final.png")
        print("📄 Report gespeichert: calendar-test-report.json")
        
        # Browser offen lassen für manuelle Inspektion
        print("\n⏸️  Browser bleibt offen für manuelle Inspektion...")
        print("   Drücke Enter um zu beenden...")
        input()
        
    except Exception as e:
        print(f"\n❌ Fehler: {e}")
        import traceback
        traceback.print_exc()
    
    finally:
        print("\n🔚 Schließe Browser...")
        driver.quit()

if __name__ == '__main__':
    main()
