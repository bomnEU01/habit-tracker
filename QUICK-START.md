# 🚀 Habit Tracker - Quick Start Guide

## Schritt 1: App starten (lokal testen)

### Option A: Python (empfohlen)
```bash
cd habit-tracker
python3 -m http.server 8000
```
Dann öffne: **http://localhost:8000**

### Option B: PHP
```bash
cd habit-tracker
php -S localhost:8000
```

### Option C: Node.js
```bash
npx http-server habit-tracker -p 8000
```

---

## Schritt 2: Erste Aktivität anlegen

1. Klicke auf das **+** Symbol oben rechts
2. Gib einen Namen ein (z.B. "Meditieren")
3. Wähle eine Kategorie (z.B. "Wellness")
4. Wähle ein Icon (z.B. 🧘)
5. Wähle eine Farbe (z.B. Grün)
6. Klicke auf **Speichern**

---

## Schritt 3: Aktivität tracken

1. Tippe auf die **Checkbox** um sie als erledigt zu markieren
2. Optional: Klicke **+ Zeit** um Dauer hinzuzufügen
3. Optional: Klicke **+ Notiz** um eine Notiz zu schreiben

---

## Schritt 4: Auf iPhone installieren

1. Öffne die App in **Safari** (wichtig!)
2. Tippe auf das **Teilen-Symbol** (Quadrat mit Pfeil nach oben)
3. Scrolle runter und wähle **"Zum Home-Bildschirm"**
4. Tippe auf **"Hinzufügen"**

Die App erscheint jetzt als Icon auf deinem Home-Bildschirm! 🎉

---

## Schritt 5: Erinnerungen einrichten

1. Öffne die App
2. Gehe zur **Einstellungen**-Tab (⚙️)
3. Aktiviere **"Tägliche Erinnerung"**
4. Wähle deine bevorzugte **Uhrzeit** (z.B. 20:00)
5. Bestätige die Notification-Berechtigung

---

## 🎯 Die 4 Hauptansichten

### 📋 Heute
- Deine heutige To-Do-Liste
- Checke Aktivitäten ab
- Sieh deinen Fortschritt

### 📅 Kalender
- Monatsübersicht
- Grün = alles erledigt
- Gelb = teilweise
- Grau = nichts erledigt

### 📊 Statistik
- Wöchentliche Übersicht
- Completion Rate
- Streak-Tracking
- Details pro Aktivität

### ⚙️ Einstellungen
- Erinnerungen
- Theme (Hell/Dunkel)
- Daten exportieren/importieren
- Aktivitäten verwalten

---

## 💾 Backup erstellen

1. Gehe zu **Einstellungen**
2. Klicke auf **"Daten exportieren"**
3. JSON-Datei wird heruntergeladen
4. Speichere sie an einem sicheren Ort

**Tipp:** Erstelle monatlich ein Backup!

---

## 🔧 Troubleshooting

### Problem: App lädt nicht
**Lösung:** Stelle sicher, dass alle Dateien im gleichen Ordner sind

### Problem: Keine Benachrichtigungen
**Lösung:** 
1. App muss zum Home-Bildschirm hinzugefügt sein
2. Safari-Einstellungen → Benachrichtigungen prüfen

### Problem: Daten weg nach Neuladen
**Lösung:** Nutze Safari (nicht Chrome auf iOS)

### Problem: Icons fehlen
**Lösung:** Erstelle Icons mit `python3 generate-icons.py` oder nutze Platzhalter

---

## 📱 Browser-Kompatibilität

✅ **iOS Safari 14+** (empfohlen)
✅ **Chrome/Edge 90+**
✅ **Firefox 88+**

⚠️ **Wichtig:** Auf iOS funktionieren PWA-Features nur in Safari!

---

## 🎨 Tipps & Tricks

### Tipp 1: Kategorien nutzen
Organisiere deine Habits nach Themen:
- 🧘 Wellness (Meditation, Yoga)
- 🏃 Sport (Laufen, Gym)
- 📚 Lernen (Lesen, Kurse)

### Tipp 2: Realistische Ziele
Starte mit 3-5 Habits, nicht mit 20!

### Tipp 3: Konsistenz > Perfektion
Lieber jeden Tag 5 Minuten als einmal pro Woche 1 Stunde.

### Tipp 4: Nutze Streaks als Motivation
Die 🔥-Anzeige zeigt, wie viele Tage in Folge du dabei bist!

### Tipp 5: Backup nicht vergessen
Exportiere deine Daten regelmäßig!

---

## ❓ Häufige Fragen

**Q: Sind meine Daten sicher?**  
A: Ja! Alle Daten werden nur auf deinem Gerät gespeichert. Keine Cloud, kein Server.

**Q: Funktioniert es offline?**  
A: Ja! Nach dem ersten Laden funktioniert alles offline.

**Q: Kann ich die App auf mehreren Geräten nutzen?**  
A: Ja, aber Daten werden nicht synchronisiert. Nutze Export/Import zum Übertragen.

**Q: Kostet die App etwas?**  
A: Nein, komplett kostenlos und werbefrei!

**Q: Kann ich Habits nachträglich bearbeiten?**  
A: Ja! Gehe zu Einstellungen → Aktivitäten verwalten

---

## 🎉 Viel Erfolg!

Du bist jetzt bereit, deine Gewohnheiten zu tracken und deine Ziele zu erreichen! 💪

Bei Fragen oder Problemen schau in den **CODE-REVIEW-REPORT.md** für technische Details.

**Happy Tracking! 🎯**
