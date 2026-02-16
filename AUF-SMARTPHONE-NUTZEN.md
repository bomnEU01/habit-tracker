# Habit Tracker auf dem Smartphone nutzen

Zwei Wege: **schnell im WLAN** (Mac muss laufen) oder **dauerhaft online** (von überall).

---

## Option 1: Schnell – im gleichen WLAN (ca. 2 Minuten)

So siehst du die App sofort auf dem Handy, ohne etwas zu veröffentlichen.

### Auf dem Mac

1. **Terminal öffnen** und in den Projektordner wechseln:
   ```bash
   cd /Users/danielknoll/Desktop/Cursor/habit-tracker
   ```

2. **Einen kleinen Webserver starten** (einer der beiden Befehle reicht):

   **Mit Python (meist schon installiert):**
   ```bash
   python3 -m http.server 8080
   ```
   Oder mit **Node/npx** (wenn du Node installiert hast):
   ```bash
   npx -y serve -l 8080
   ```

3. **IP-Adresse deines Macs notieren:**
   ```bash
   ipconfig getifaddr en0
   ```
   Ausgabe z. B. `192.168.1.45`.  
   (Falls nichts kommt: Systemeinstellungen → Netzwerk → WLAN → Details → IP-Adresse.)

### Auf dem Smartphone

1. **Gleiches WLAN** wie der Mac (gleicher Router).
2. **Browser öffnen** (Safari auf iPhone, Chrome auf Android).
3. **Adresse eingeben:** `http://DEINE-IP:8080`  
   Beispiel: `http://192.168.1.45:8080`
4. Die App lädt. Du kannst sie nutzen wie gewohnt.

### Wie eine App auf dem Home-Bildschirm (optional)

- **iPhone:** In Safari unten auf **Teilen** (Quadrat mit Pfeil) → **„Zum Home-Bildschirm“** → Hinzufügen.
- **Android:** Im Browser Menü (⋮) → **„Zum Startbildschirm hinzufügen“** / **„App installieren“**.

Dann startest du den Habit Tracker wie eine App über das Icon.

**Hinweis:** Solange du die App so nutzt, muss der Mac **eingeschaltet** sein und der Server **laufen** (Terminal nicht schließen). Handy und Mac müssen im **gleichen WLAN** sein.

---

## Option 2: Dauerhaft online – von überall (einmal einrichten)

Wenn die App **ohne Mac** und in jedem Netz (z. B. unterwegs) laufen soll, einmal kostenlos hosten.

### Mit Netlify Drop (ohne Konto, sehr einfach)

1. Gehe auf **[https://app.netlify.com/drop](https://app.netlify.com/drop)**.
2. Den **kompletten Ordner** `habit-tracker` per Drag & Drop in das Fenster ziehen  
   (oder den Ordner als ZIP packen und die ZIP hochladen).
3. Netlify erstellt eine URL, z. B. `https://irgendwas-123.netlify.app`.
4. Diese URL auf dem Handy im Browser öffnen.
5. **„Zum Home-Bildschirm“** (iPhone) bzw. **„Zum Startbildschirm hinzufügen“** (Android) – dann hast du die App dauerhaft von überall.

**Wichtig:** Beim Hochladen muss der **Inhalt** des Ordners sichtbar sein (z. B. `index.html`, `styles.css`, `app.js` direkt in der ZIP bzw. im hochgeladenen Bereich), nicht nur der Ordner „habit-tracker“ als einzelner Eintrag.

### Mit GitHub Pages (mit GitHub-Konto)

1. Neues Repository auf GitHub anlegen (z. B. `habit-tracker`).
2. Alle Dateien aus dem Ordner `habit-tracker` ins Repository pushen.
3. Unter **Settings → Pages** als Source **„main“** (oder „master“) und Ordner **„/ (root)“** wählen, speichern.
4. Nach 1–2 Minuten ist die App unter `https://DEIN-USERNAME.github.io/habit-tracker/` erreichbar.
5. Diese URL auf dem Handy öffnen und zum Home-Bildschirm hinzufügen.

---

## Kurz-Vergleich

| | Option 1 (WLAN) | Option 2 (Online) |
|---|----------------|-------------------|
| **Setup** | Server starten + IP eingeben | Einmal hochladen |
| **Mac nötig?** | Ja, beim Nutzen | Nein |
| **Internet** | Nur WLAN zu Hause | Überall mit Internet |
| **Daten** | Bleiben im Browser auf dem Handy (IndexedDB) | Ebenfalls nur auf dem Handy (kein Server speichert deine Habits) |

Deine **Daten** (Aktivitäten, Streaks) liegen bei beiden Optionen **nur auf dem Gerät** (im Browser-Speicher / IndexedDB), es wird nichts auf einem Server gespeichert.

Wenn du sagst, ob du Option 1 (WLAN) oder Option 2 (online) nutzen willst, kann ich dir die Schritte dafür nochmal Schritt für Schritt anpassen (z. B. nur Mac + iPhone oder nur Netlify).
