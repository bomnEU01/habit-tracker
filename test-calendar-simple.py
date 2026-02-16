#!/usr/bin/env python3
"""
Vereinfachter Habit Tracker Kalender Test
Öffnet die Seite und sammelt Informationen
"""

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.common.action_chains import ActionChains
import json
import time
from datetime import datetime

def main():
    print("🚀 Starte vereinfachten Browser-Test...\n")
    
    # Chrome-Optionen
    chrome_options = Options()
    chrome_options.add_argument('--start-maximized')
    chrome_options.add_argument('--disable-blink-features=AutomationControlled')
    chrome_options.add_experimental_option('excludeSwitches', ['enable-logging'])
    
    driver = None
    
    try:
        print("1️⃣  Starte Chrome...")
        driver = webdriver.Chrome(options=chrome_options)
        
        # Öffne file:// URL direkt
        file_url = 'file:///Users/danielknoll/Desktop/Cursor/habit-tracker/index.html'
        print(f"2️⃣  Öffne {file_url}...")
        driver.get(file_url)
        
        print("3️⃣  Warte 5 Sekunden auf Laden...")
        time.sleep(5)
        
        # Screenshot Initial
        print("4️⃣  Screenshot: Initial View")
        driver.save_screenshot('screenshot-01-initial.png')
        
        # Prüfe ob Seite geladen wurde
        print("\n5️⃣  Prüfe Page Title...")
        print(f"   Title: {driver.title}")
        
        # Sammle Console-Logs
        print("\n6️⃣  Console-Logs sammeln...")
        logs = driver.get_log('browser')
        if logs:
            print("   Console-Logs gefunden:")
            for log in logs[:10]:  # Erste 10 Logs
                print(f"   [{log['level']}] {log['message'][:100]}")
        else:
            print("   Keine Console-Logs gefunden")
        
        # Suche nach Navigation
        print("\n7️⃣  Suche Kalender-Button...")
        buttons = driver.find_elements(By.CSS_SELECTOR, 'button')
        print(f"   Gefunden: {len(buttons)} Buttons")
        
        # Klicke auf Kalender
        print("\n8️⃣  Versuche auf Kalender zu klicken...")
        try:
            # Finde über data-attribute
            cal_btn = driver.find_element(By.CSS_SELECTOR, '[data-view="calendar"]')
            print(f"   Kalender Button gefunden: {cal_btn.text}")
            cal_btn.click()
            time.sleep(2)
            print("   ✅ Geklickt!")
            
            # Screenshot Calendar
            print("9️⃣  Screenshot: Calendar View")
            driver.save_screenshot('screenshot-02-calendar.png')
            
        except Exception as e:
            print(f"   ⚠️  Fehler beim Klicken: {e}")
            print("   Versuche manuelle Suche...")
            
            # Zeige alle Buttons mit data-view
            nav_buttons = driver.find_elements(By.CSS_SELECTOR, '.nav-btn')
            print(f"   Nav-Buttons gefunden: {len(nav_buttons)}")
            for i, btn in enumerate(nav_buttons):
                view = btn.get_attribute('data-view')
                text = btn.text
                print(f"     Button {i}: view={view}, text={text}")
                if view == 'calendar':
                    print(f"     Klicke auf Button {i}...")
                    btn.click()
                    time.sleep(2)
                    break
        
        # Öffne DevTools mit Tastenkombination
        print("\n🔟 Öffne DevTools...")
        actions = ActionChains(driver)
        actions.key_down(Keys.COMMAND)
        actions.key_down(Keys.ALT)
        actions.send_keys('j')
        actions.key_up(Keys.ALT)
        actions.key_up(Keys.COMMAND)
        actions.perform()
        time.sleep(2)
        
        # Führe Debug-Skript aus
        print("\n1️⃣1️⃣  Führe Debug-Skript aus...")
        
        with open('debug-calendar.js', 'r', encoding='utf-8') as f:
            debug_script = f.read()
        
        driver.execute_script(debug_script)
        time.sleep(1)
        
        # Sammle neue Console-Logs
        print("\n1️⃣2️⃣  Sammle Debug-Console-Logs...")
        logs = driver.get_log('browser')
        print(f"\n📝 Console-Logs ({len(logs)} Einträge):")
        for log in logs:
            print(f"   [{log['level']}] {log['message']}")
        
        # Sammle Kalender-Informationen
        print("\n1️⃣3️⃣  Sammle Kalender-Informationen...")
        
        info = driver.execute_script("""
            const result = {};
            
            // Grid
            const grid = document.getElementById('calendar-grid');
            result.gridExists = grid !== null;
            result.gridChildren = grid ? grid.children.length : 0;
            result.gridClasses = grid ? grid.className : '';
            
            // Days
            const days = document.querySelectorAll('.calendar-day');
            result.daysCount = days.length;
            result.firstDayText = days.length > 0 ? days[0].textContent : '';
            result.firstDayClasses = days.length > 0 ? days[0].className : '';
            
            // View
            const calView = document.getElementById('calendar-view');
            result.calViewClasses = calView ? calView.className : '';
            
            // App
            result.appExists = typeof app !== 'undefined';
            result.appView = typeof app !== 'undefined' ? app.currentView : null;
            
            return result;
        """)
        
        print("\n📊 ERGEBNISSE:")
        print("="*60)
        for key, value in info.items():
            print(f"{key}: {value}")
        print("="*60)
        
        # Screenshot Final
        print("\n1️⃣4️⃣  Screenshot: Final")
        driver.save_screenshot('screenshot-03-final.png')
        
        # Report speichern
        report = {
            'timestamp': datetime.now().isoformat(),
            'info': info,
            'console_logs': [{'level': log['level'], 'message': log['message']} for log in logs]
        }
        
        with open('calendar-test-report.json', 'w', encoding='utf-8') as f:
            json.dump(report, f, indent=2)
        
        print("\n✅ Test abgeschlossen!")
        print("📷 Screenshots: screenshot-01-initial.png, screenshot-02-calendar.png, screenshot-03-final.png")
        print("📄 Report: calendar-test-report.json")
        
        # Warte auf Enter
        print("\n⏸️  Browser bleibt offen. Drücke Enter zum Beenden...")
        input()
        
    except Exception as e:
        print(f"\n❌ Fehler: {e}")
        import traceback
        traceback.print_exc()
    
    finally:
        if driver:
            print("\n🔚 Schließe Browser...")
            driver.quit()

if __name__ == '__main__':
    main()
