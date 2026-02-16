-- AppleScript zur Automatisierung des Browser-Tests
tell application "Google Chrome"
    activate
    delay 1
    
    -- Öffne DevTools mit Cmd+Option+J
    tell application "System Events"
        keystroke "j" using {command down, option down}
    end tell
    
    delay 2
    
    -- Klicke auf die Console im DevTools (falls nicht schon aktiv)
    -- Note: Dies funktioniert nur wenn DevTools bereits offen sind
    
end tell

-- Nachricht an Benutzer
display dialog "Browser-DevTools wurden geöffnet. Bitte:" & return & return & "1. Klicke auf den Kalender-Tab (📅)" & return & "2. Führe das debug-calendar.js Skript in der Console aus" & return & "3. Überprüfe die Console-Ausgabe" buttons {"OK"} default button "OK"
