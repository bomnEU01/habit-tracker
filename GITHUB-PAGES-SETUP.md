# Habit Tracker mit GitHub Pages verbinden

So bringst du die App mit deinem GitHub-Account online. Am Ende erreichst du sie unter:

**`https://DEIN-GITHUB-USERNAME.github.io/habit-tracker/`**

---

## Schritt 1: Neues Repository auf GitHub anlegen

1. Gehe zu [github.com/new](https://github.com/new).
2. **Repository name:** `habit-tracker` (genau so – die URL hängt davon ab).
3. **Public** auswählen.
4. **Nicht** „Add a README“ oder .gitignore hinzufügen – Repository leer lassen.
5. Auf **Create repository** klicken.

---

## Schritt 2: Projekt als eigenes Git-Repo vorbereiten und mit GitHub verbinden

Im Terminal (Cursor-Terminal oder macOS Terminal) nacheinander ausführen:

```bash
# In den habit-tracker Ordner wechseln
cd /Users/danielknoll/Desktop/Cursor/habit-tracker

# Eigenes Git-Repo nur für die App anlegen
git init

# Alle App-Dateien hinzufügen
git add .

# Ersten Commit erstellen
git commit -m "Habit Tracker – Initial commit für GitHub Pages"

# Hauptbranch auf main stellen (GitHub-Standard)
git branch -M main

# Mit deinem GitHub-Repo verbinden (USERNAME durch deinen GitHub-Namen ersetzen!)
git remote add origin https://github.com/USERNAME/habit-tracker.git

# Hochladen
git push -u origin main
```

**Wichtig:** Ersetze `USERNAME` durch deinen echten GitHub-Benutzernamen.  
Beispiel: `git remote add origin https://github.com/danielknoll/habit-tracker.git`

Falls Git nach Passwort fragt: GitHub nutzt dafür **Personal Access Tokens**. Unter [github.com/settings/tokens](https://github.com/settings/tokens) ein Token mit Recht „repo“ anlegen und dieses statt des Passworts verwenden.

---

## Schritt 3: GitHub Pages aktivieren

1. Auf GitHub das Repository **habit-tracker** öffnen.
2. **Settings** (Einstellungen) → links **Pages**.
3. Unter **Source**: **Deploy from a branch** wählen.
4. Bei **Branch**: `main` und Ordner **/ (root)** wählen.
5. **Save** klicken.

Nach ein paar Minuten steht die App unter:

**`https://USERNAME.github.io/habit-tracker/`**

(Diese URL zeigt GitHub oben auf der Pages-Einstellungsseite an.)

---

## Später: Änderungen hochladen

Wenn du etwas an der App änderst und es wieder online bringen willst:

```bash
cd /Users/danielknoll/Desktop/Cursor/habit-tracker
git add .
git commit -m "Kurze Beschreibung der Änderung"
git push
```

GitHub baut die Seite automatisch neu; nach kurzer Zeit sind die Änderungen live.

---

## Hinweis: Übergeordnetes Cursor-Repo

Der Ordner **habit-tracker** hat jetzt ein eigenes Git-Repo (`.git`). Das übergeordnete Projekt (Cursor) bleibt unverändert. Für Updates der **App** immer die Befehle oben **im Ordner habit-tracker** ausführen.

Wenn du Icons für die PWA brauchst und noch keinen `assets/icons/` Ordner hast, kannst du zuerst `python3 generate-icons.py` im habit-tracker Ordner ausführen (falls vorhanden), dann `git add .` und erneut committen und pushen.
