# Habit Tracker – App für andere verfügbar machen

Deine App ist eine **statische PWA** (Progressive Web App). Alle Daten liegen im Browser (IndexedDB) des Nutzers. Es gibt **keinen Server mit Datenbank** – du musst nur die Dateien irgendwo hosten, dann können andere die App im Browser öffnen (und optional „Zum Startbildschirm hinzufügen“ nutzen).

---

## Option 1: **Netlify** (sehr einfach, kostenlos)

1. Gehe zu [netlify.com](https://netlify.com) und erstelle einen Account (kostenlos).
2. Ziehe den Ordner `habit-tracker` per **Drag & Drop** in den Bereich „Deploy“ auf der Netlify-Website – oder verbinde ein Git-Repository (z. B. GitHub) mit Netlify.
3. Netlify erkennt automatisch eine statische Seite. **Publish directory** sollte der Ordner sein, in dem `index.html` liegt (z. B. `habit-tracker` oder `/` wenn du nur den Inhalt hochlädst).
4. Nach dem Deploy bekommst du eine URL wie `https://dein-projekt.netlify.app`. Diese URL kannst du an andere weitergeben.

**Vorteile:** Kein Code nötig, HTTPS inklusive, gut für PWAs.

---

## Option 2: **Vercel** (ebenfalls sehr einfach, kostenlos)

1. Gehe zu [vercel.com](https://vercel.com) und melde dich an.
2. „Add New Project“ → Repository verbinden **oder** Ordner per Vercel CLI hochladen:
   ```bash
   cd habit-tracker
   npx vercel
   ```
3. Vercel baut und veröffentlicht automatisch. Du erhältst eine URL wie `https://habit-tracker-xxx.vercel.app`.

**Vorteile:** Schnell, kostenlos, automatische HTTPS.

---

## Option 3: **GitHub Pages** (kostenlos, wenn du GitHub nutzt)

1. Erstelle ein GitHub-Repository und lade den Inhalt von `habit-tracker` hoch (oder nur den Ordner, je nachdem wie du das Repo strukturierst).
2. Unter **Settings → Pages**:
   - **Source:** „Deploy from a branch“
   - **Branch:** z. B. `main` oder `develop`
   - **Folder:** `/ (root)` oder den Unterordner, in dem `index.html` liegt.
3. Nach ein paar Minuten ist die App unter `https://deinusername.github.io/repository-name/` erreichbar.

**Hinweis:** Bei GitHub Pages in einem Unterordner muss in `manifest.json` und ggf. im Service Worker die `start_url` und der Pfad zu Icons angepasst werden (z. B. `start_url: "/repository-name/"`).

---

## Option 4: **Eigener Server / VPS** (z. B. Raspberry Pi, Hetzner, DigitalOcean)

- Du kopierst alle Dateien (HTML, CSS, JS, `manifest.json`, `service-worker.js`, `assets/`) in ein Verzeichnis eines Webservers (z. B. Nginx oder Apache).
- Du richtest HTTPS ein (z. B. mit Let’s Encrypt), damit die PWA-Funktionen zuverlässig funktionieren.

**Vorteile:** Volle Kontrolle. **Nachteile:** Du musst Server und Updates selbst verwalten.

---

## Was du vor dem ersten Deploy prüfen solltest

1. **Alle Pfade relativ**  
   Links und Script-/Stylesheet-Pfade sollten relativ sein (z. B. `href="styles.css"`), damit es auf jeder Domain funktioniert.

2. **Service Worker**  
   In `service-worker.js` sollten keine festen lokalen URLs (z. B. `localhost`) vorkommen, die nur bei dir funktionieren. Beim Hosting unter einer anderen Domain (z. B. Netlify) wird die App automatisch unter dieser Domain laufen – der Service Worker arbeitet dann relativ zu dieser Domain.

3. **manifest.json**  
   - Wenn die App **nicht** im Root der Domain liegt (z. B. unter `https://example.com/habit-tracker/`), dann `start_url` anpassen, z. B.:
     ```json
     "start_url": "/habit-tracker/"
     ```
   - Bei Root-Deployment (z. B. `https://meine-app.netlify.app/`) reicht `"start_url": "/"`.

4. **Icons**  
   Der Ordner `assets/icons/` muss mit hochgeladen werden, damit die PWA-Icons und „Zum Startbildschirm hinzufügen“ korrekt aussehen.

---

## Kurzfassung

| Ziel | Empfehlung |
|------|------------|
| Schnell und ohne Anmeldung testen | Netlify Drag & Drop |
| Mit Git arbeiten und automatisch deployen | Netlify oder Vercel mit GitHub |
| Alles kostenlos und mit GitHub | GitHub Pages (evtl. Pfade anpassen) |
| Eigene Domain / volle Kontrolle | Eigenes Hosting mit HTTPS |

Sobald die App unter einer **HTTPS-URL** erreichbar ist, können andere den Link öffnen, die App im Browser nutzen und – je nach Gerät – als App zum Startbildschirm hinzufügen. Jeder Nutzer hat seine eigenen Daten (lokal im Browser).
