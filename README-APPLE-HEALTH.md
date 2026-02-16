# Apple Health Anbindung – Habit Tracker

Die App kann erledigte Aktivitäten **mit Dauer** als **aktive Kalorien** in Apple Health (HealthKit) schreiben. So siehst du deine Gewohnheiten auch in der Health-App und kannst sie mit anderen Apps (z. B. Fitness-Apps) zusammen nutzen.

---

## Voraussetzungen

- **Node.js** (z. B. v18 oder neuer) und **npm**
- **Mac** mit **Xcode** (für die iOS-App)
- **iPhone** mit iOS 14+

---

## 1. Projekt vorbereiten

Im Ordner `habit-tracker`:

```bash
cd habit-tracker
npm install
npx cap add ios
npx cap sync
```

Damit werden Capacitor, das Health-Plugin und das iOS-Projekt angelegt.

---

## 2. HealthKit in Xcode aktivieren

1. **iOS-Projekt öffnen**
   ```bash
   npx cap open ios
   ```
2. In Xcode links **„App“** unter dem blauen Projekt-Icon auswählen.
3. Tab **„Signing & Capabilities“** öffnen.
4. **„+ Capability“** klicken und **„HealthKit“** hinzufügen.
5. Bei **HealthKit** die Option **„Clinical Health Records“** deaktiviert lassen.
6. Unter **HealthKit** nur **„Background Delivery“** optional; für Schreiben reicht die Standard-HealthKit-Capability.

---

## 3. Datenschutz-Texte (Info.plist)

Apple verlangt Nutzungshinweise für Health-Daten. In Xcode:

1. Im Projektnavigator **„App“** → **„Info“** auswählen (oder `ios/App/App/Info.plist` öffnen).
2. Neue Zeilen hinzufügen (Rechtsklick → **Add Row**):

| Key | Typ | Wert (Beispiel) |
|-----|-----|------------------|
| `NSHealthShareUsageDescription` | String | Diese App liest keine Health-Daten. |
| `NSHealthUpdateUsageDescription` | String | Erledigte Aktivitäten mit Dauer werden als aktive Energie in Apple Health übernommen. |

Die Werte kannst du an deine App anpassen. Ohne diese Einträge wird HealthKit von Apple abgelehnt.

---

## 4. App bauen und testen

1. In Xcode ein **iPhone** oder den **Simulator** als Ziel wählen.
2. **Run** (▶️) starten.
3. Auf dem Gerät: **Einstellungen** → **Apple Health**:
   - Toggle **„An Apple Health senden“** aktivieren.
   - **„Berechtigung in Apple Health erteilen“** tippen und Schreibzugriff für **Aktive Energie** erlauben.
4. Eine **Aktivität mit Dauer** erledigen (z. B. „Meditation“ abhaken, **+ Zeit** → 10 Min speichern).
5. In der **Health-App** unter **Aktivität** → **Aktive Energie** prüfen, ob der Eintrag erscheint.

---

## Was wird geschrieben?

- **Datentyp:** Aktive Energie (Kilokalorien).
- **Zeitpunkt:** Das **Datum** der Aktivität (Uhrzeit mittags 12:00, Dauer = eingegebene Minuten).
- **Berechnung:** Aus **Kategorie** und **Dauer**:
  - Sport: 8 kcal/Min
  - Wellness: 2 kcal/Min
  - Lesen / Lernen / Soziales / Sonstiges: 1–2 kcal/Min

So erscheinen Gewohnheiten in Health und können z. B. für Aktivitätsringe oder andere Auswertungen genutzt werden.

---

## Nur in der App sichtbar

Die Einstellung **„Apple Health“** erscheint nur, wenn die App **als native iOS-App** (über Xcode) läuft. Im **Browser** oder als reine **PWA** gibt es keine Health-Funktion und keinen entsprechenden Menüpunkt.

---

## Fehlerbehebung

- **„Plugin nicht geladen“:** App muss über Xcode (Capacitor) laufen, nicht im Safari.
- **Keine Einträge in Health:** Toggle „An Apple Health senden“ prüfen, Berechtigung erneut erteilen, Aktivität **mit Dauer** erfassen.
- **Xcode-Build-Fehler:** `npx cap sync` erneut ausführen, dann in Xcode **Product → Clean Build Folder** und neu bauen.
