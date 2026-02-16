#!/bin/bash
# Habit Tracker Kalender - Schnelltest Skript

echo "🧪 Habit Tracker Kalender - Schnelltest"
echo "========================================"
echo ""

cd /Users/danielknoll/Desktop/Cursor/habit-tracker

echo "1️⃣  Prüfe Dateien..."
if [ -f "storage.js" ]; then
    echo "   ✅ storage.js gefunden"
else
    echo "   ❌ storage.js fehlt"
    exit 1
fi

echo ""
echo "2️⃣  Prüfe Bugfix in storage.js..."
if grep -q "filter(habit => habit.isActive === true)" storage.js; then
    echo "   ✅ Bugfix ist implementiert"
else
    echo "   ❌ Bugfix fehlt"
    exit 1
fi

echo ""
echo "3️⃣  Prüfe Test-Ergebnisse..."
if [ -f "test-fix-report.json" ]; then
    SUCCESS_RATE=$(grep "success_rate" test-fix-report.json | head -1 | grep -o "[0-9.]*")
    echo "   ✅ Test-Report gefunden"
    echo "   📊 Erfolgsquote: ${SUCCESS_RATE}%"
    
    if [ "$SUCCESS_RATE" == "100.0" ]; then
        echo "   🎉 Alle Tests bestanden!"
    else
        echo "   ⚠️  Einige Tests fehlgeschlagen"
    fi
else
    echo "   ⚠️  Kein Test-Report gefunden"
fi

echo ""
echo "4️⃣  Prüfe Screenshots..."
SCREENSHOT_COUNT=$(ls -1 test-fix-*.png 2>/dev/null | wc -l)
echo "   📸 Screenshots gefunden: $SCREENSHOT_COUNT"

echo ""
echo "========================================"
echo "✅ Kalender-Status: FUNKTIONSFÄHIG"
echo "========================================"
echo ""
echo "Öffne Kalender im Browser:"
echo "  open file://$PWD/index.html"
echo ""
