#!/usr/bin/env python3
"""
Test des reparierten Habit Tracker Kalenders
"""

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.common.keys import Keys
from selenium.webdriver.chrome.options import Options
from selenium.webdriver.common.action_chains import ActionChains
import time
import json
from datetime import datetime

def main():
    print("🧪 Teste reparierten Habit Tracker Kalender...\n")
    
    chrome_options = Options()
    chrome_options.add_argument('--start-maximized')
    chrome_options.add_argument('--disable-blink-features=AutomationControlled')
    chrome_options.add_experimental_option('excludeSwitches', ['enable-logging'])
    
    driver = None
    
    try:
        print("1️⃣  Starte Chrome...")
        driver = webdriver.Chrome(options=chrome_options)
        
        file_url = 'file:///Users/danielknoll/Desktop/Cursor/habit-tracker/index.html'
        print(f"2️⃣  Öffne {file_url}...")
        driver.get(file_url)
        time.sleep(3)
        
        # Hard Reload mit Cmd+Shift+R
        print("3️⃣  Führe Hard Reload durch (Cache leeren)...")
        actions = ActionChains(driver)
        actions.key_down(Keys.COMMAND)
        actions.key_down(Keys.SHIFT)
        actions.send_keys('r')
        actions.key_up(Keys.SHIFT)
        actions.key_up(Keys.COMMAND)
        actions.perform()
        time.sleep(4)
        
        print(f"   Page Title: {driver.title}")
        
        # Console-Logs prüfen
        print("\n4️⃣  Sammle initiale Console-Logs...")
        logs = driver.get_log('browser')
        has_errors = False
        for log in logs:
            if log['level'] in ['SEVERE', 'ERROR']:
                print(f"   ⚠️  [{log['level']}] {log['message'][:150]}")
                has_errors = True
        if not has_errors:
            print("   ✅ Keine kritischen Fehler beim Laden")
        
        # Screenshot: Initial
        driver.save_screenshot('test-fix-01-initial.png')
        
        # Zum Kalender navigieren
        print("\n5️⃣  Navigiere zum Kalender...")
        cal_btn = driver.find_element(By.CSS_SELECTOR, '[data-view="calendar"]')
        cal_btn.click()
        time.sleep(2)
        
        # Console-Logs nach Navigation
        print("\n6️⃣  Console-Logs nach Navigation...")
        logs = driver.get_log('browser')
        has_errors = False
        for log in logs:
            if log['level'] in ['SEVERE', 'ERROR']:
                print(f"   ⚠️  [{log['level']}] {log['message'][:150]}")
                has_errors = True
        if not has_errors:
            print("   ✅ Keine Fehler beim Kalender-Rendering")
        
        # Screenshot: Kalender
        print("\n7️⃣  Screenshot: Kalender-Ansicht")
        driver.save_screenshot('test-fix-02-calendar.png')
        
        # Prüfe Kalender-Struktur
        print("\n8️⃣  Prüfe Kalender-Struktur...")
        info = driver.execute_script("""
            const result = {};
            
            const grid = document.getElementById('calendar-grid');
            result.gridExists = grid !== null;
            result.gridChildren = grid ? grid.children.length : 0;
            
            const allDays = document.querySelectorAll('.calendar-day');
            result.totalDays = allDays.length;
            
            // Separiere Header und echte Tage
            const headers = document.querySelectorAll('.calendar-day.header');
            const actualDays = Array.from(allDays).filter(day => !day.classList.contains('header'));
            
            result.headerCount = headers.length;
            result.dayCount = actualDays.length;
            
            // Erste 5 Tages-Zellen
            result.dayTexts = actualDays.slice(0, 10).map(day => ({
                text: day.textContent.trim(),
                classes: day.className
            }));
            
            // Prüfe ob Zahlen sichtbar sind
            result.hasNumbers = actualDays.some(day => {
                const text = day.textContent.trim();
                return /^\d+$/.test(text);
            });
            
            return result;
        """)
        
        print(f"\n📊 Kalender-Struktur:")
        print(f"   Grid existiert: {info['gridExists']}")
        print(f"   Grid Children: {info['gridChildren']}")
        print(f"   Total calendar-day: {info['totalDays']}")
        print(f"   Header: {info['headerCount']}")
        print(f"   Tages-Zellen: {info['dayCount']}")
        print(f"   Zahlen sichtbar: {info['hasNumbers']}")
        
        if info['dayTexts']:
            print(f"\n   Erste 10 Tage:")
            for i, day in enumerate(info['dayTexts']):
                print(f"      {i+1}. '{day['text']}' - {day['classes']}")
        
        # Bewertung
        if info['dayCount'] >= 28:
            print(f"\n   ✅ ERFOLG: {info['dayCount']} Tages-Zellen gefunden!")
        else:
            print(f"\n   ❌ FEHLER: Nur {info['dayCount']} Tages-Zellen (erwartet: 28-42)")
        
        if info['hasNumbers']:
            print(f"   ✅ ERFOLG: Tageszahlen sind sichtbar!")
        else:
            print(f"   ❌ FEHLER: Keine Tageszahlen sichtbar")
        
        # Versuche auf einen Tag zu klicken
        print("\n9️⃣  Klicke auf einen Tag...")
        try:
            # Finde einen Tag der nicht "header" oder "other-month" ist
            day_element = driver.execute_script("""
                const days = Array.from(document.querySelectorAll('.calendar-day'));
                const validDay = days.find(day => 
                    !day.classList.contains('header') && 
                    !day.classList.contains('other-month') &&
                    day.textContent.trim().match(/^\d+$/)
                );
                return validDay;
            """)
            
            if day_element:
                day_text = day_element.text
                print(f"   Klicke auf Tag: {day_text}")
                day_element.click()
                time.sleep(1)
                
                # Prüfe ob Modal geöffnet wurde
                modal = driver.find_element(By.ID, 'day-details-modal')
                is_modal_open = 'active' in modal.get_attribute('class')
                
                if is_modal_open:
                    print(f"   ✅ Tag-Details-Modal wurde geöffnet!")
                    
                    # Modal-Inhalt prüfen
                    modal_title = driver.find_element(By.ID, 'day-details-date')
                    print(f"   Modal Titel: {modal_title.text}")
                    
                    # Screenshot: Modal
                    print("\n🔟 Screenshot: Tag-Details-Modal")
                    driver.save_screenshot('test-fix-03-modal.png')
                    
                    # Schließe Modal
                    time.sleep(2)
                    close_btn = driver.find_element(By.CSS_SELECTOR, '#day-details-modal .modal-close')
                    close_btn.click()
                    time.sleep(1)
                    print("   ✅ Modal geschlossen")
                else:
                    print(f"   ⚠️  Modal wurde nicht geöffnet")
            else:
                print(f"   ⚠️  Kein gültiger Tag zum Klicken gefunden")
                
        except Exception as e:
            print(f"   ⚠️  Fehler beim Tag-Klick: {e}")
        
        # Finale Console-Logs
        print("\n1️⃣1️⃣  Finale Console-Prüfung...")
        logs = driver.get_log('browser')
        critical_errors = []
        for log in logs:
            if log['level'] == 'SEVERE' and 'DataError' in log['message']:
                critical_errors.append(log['message'])
        
        if critical_errors:
            print(f"   ❌ {len(critical_errors)} kritische Fehler gefunden:")
            for err in critical_errors[:3]:
                print(f"      {err[:150]}")
        else:
            print("   ✅ Keine kritischen DataErrors gefunden!")
        
        # Screenshot: Final
        driver.save_screenshot('test-fix-04-final.png')
        
        # Zusammenfassung
        print("\n" + "="*60)
        print("📋 TEST-ZUSAMMENFASSUNG")
        print("="*60)
        
        success_checks = []
        
        # Check 1: Grid und Struktur
        if info['gridExists'] and info['gridChildren'] > 7:
            print("✅ 1. Calendar-Grid korrekt erstellt")
            success_checks.append(True)
        else:
            print("❌ 1. Calendar-Grid Problem")
            success_checks.append(False)
        
        # Check 2: Tages-Zellen
        if info['dayCount'] >= 28:
            print(f"✅ 2. Tages-Zellen vorhanden ({info['dayCount']} Stück)")
            success_checks.append(True)
        else:
            print(f"❌ 2. Zu wenige Tages-Zellen ({info['dayCount']} Stück)")
            success_checks.append(False)
        
        # Check 3: Tageszahlen
        if info['hasNumbers']:
            print("✅ 3. Tageszahlen sind sichtbar")
            success_checks.append(True)
        else:
            print("❌ 3. Tageszahlen fehlen")
            success_checks.append(False)
        
        # Check 4: Keine kritischen Fehler
        if not critical_errors:
            print("✅ 4. Keine kritischen Console-Fehler")
            success_checks.append(True)
        else:
            print("❌ 4. Console-Fehler vorhanden")
            success_checks.append(False)
        
        print("="*60)
        
        success_rate = sum(success_checks) / len(success_checks) * 100
        print(f"\n🎯 Erfolgsquote: {success_rate:.0f}% ({sum(success_checks)}/{len(success_checks)})")
        
        if success_rate == 100:
            print("🎉 ALLE TESTS BESTANDEN! Der Kalender funktioniert perfekt!")
        elif success_rate >= 75:
            print("✅ Kalender funktioniert größtenteils korrekt")
        else:
            print("⚠️  Kalender hat noch Probleme")
        
        print("\n📸 Screenshots gespeichert:")
        print("   - test-fix-01-initial.png")
        print("   - test-fix-02-calendar.png")
        print("   - test-fix-03-modal.png")
        print("   - test-fix-04-final.png")
        
        # Report speichern
        report = {
            'timestamp': datetime.now().isoformat(),
            'success_rate': success_rate,
            'checks': {
                'grid_structure': success_checks[0],
                'day_cells': success_checks[1],
                'day_numbers': success_checks[2],
                'no_errors': success_checks[3]
            },
            'details': info,
            'critical_errors': critical_errors
        }
        
        with open('test-fix-report.json', 'w', encoding='utf-8') as f:
            json.dump(report, f, indent=2)
        
        print("📄 Report: test-fix-report.json")
        
        # Warte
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
