# Info.plist – HealthKit Nutzungshinweise

Diese Keys musst du in der iOS-App unter **Info.plist** eintragen (in Xcode: Target „App“ → Info → Custom iOS Target Properties).

Falls du die plist-Datei direkt bearbeitest (z. B. `ios/App/App/Info.plist` nach `npx cap add ios`):

```xml
<key>NSHealthShareUsageDescription</key>
<string>Diese App liest keine Health-Daten.</string>
<key>NSHealthUpdateUsageDescription</key>
<string>Erledigte Aktivitäten mit Dauer werden als aktive Energie in Apple Health übernommen.</string>
```

Ohne diese Einträge lehnt Apple den HealthKit-Zugriff ab.
