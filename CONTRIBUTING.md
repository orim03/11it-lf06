# Mitmachen ohne Anmeldung

Öffne die [Aufgabenmappe](https://orim03.github.io/11it-lf06/?v=5) im Browser. Es ist kein Konto erforderlich.

- **Aufgabe ergänzen** – Titel eingeben, den Auftrag beschreiben oder eine Datei anhängen. Nenne möglichst Datum und Quelle.
- **Lösung teilen** – Bei der passenden Aufgabe Text schreiben oder eine Datei auswählen und auf „Veröffentlichen“ tippen.
- **Lösungen ansehen** – Auf die Zahl der Lösungen tippen. „Mit Lösung“ filtert die Liste. Anhänge sind ungeprüft. Öffne nur Dateien, denen du vertraust.
- **Kommentieren** – Aufgabe öffnen und unter den Lösungen eine Frage oder Ergänzung senden.
- **Bearbeiten** – Titel, Beschreibung oder Teilaufgabe auswählen. Korrigiere den Text und veröffentliche ihn. Der letzte Beitrag zu diesem Feld gilt. Bei der Quelle findest du die früheren Texte.
- **Aktualisieren** – Lädt Einträge anderer Geräte. „Letzte Beiträge“ führt direkt zur passenden Aufgabe. Deine Häkchen bleiben auf diesem Gerät.

**Alles wird sofort öffentlich.** Prüfe vor dem Hochladen Dateiname, Inhalt und Metadaten. Keine Namen, privaten Links, Portalbilder, Zugangsdaten, Noten oder Abgabe-ZIPs. Erlaubt sind PDF, JPG, PNG, TXT, DOCX, XLSX und PPTX bis 8 MB je Beitrag. Deine persönliche Abgabe sendest du separat an die Lehrkraft.

## Für die Repo-Pflege

Die Kursfassung bleibt in `docs/aufgaben.json`. Öffentliche Beiträge sind getrennt in D1 und Anhänge in R2 beim Sites-Projekt „11 IT · Beiträge für Lernfeld 06“ gespeichert. Die öffentliche Oberfläche gewährt keine Schreibrechte an GitHub und erlaubt kein Löschen. Ältere GitHub-Beiträge bleiben verknüpft.

Um Beiträge auszublenden, übernimmt der Repo-Inhaber die Nummern aus „Letzte Beiträge“ als Zahlen in [moderation.json](moderation.json), zum Beispiel `[12, 27]`. Nach der Übernahme in main und Aktualisierung des GitHub-Caches kann die Liste mit folgendem Aufruf angewandt werden.

```powershell
Invoke-RestMethod -Method Post -Uri 'https://lf06-11it-beitraege.mysticstork64.chatgpt.site/api/board/moderate'
```

Der Dienst verwendet nur die Liste aus dem Hauptzweig. Das Ausblenden sperrt auch den jeweiligen Download. Eine ausgeblendete Aufgabe verbirgt zugehörige Beiträge. Die Daten bleiben gespeichert. Das Entfernen der Nummer aus der Liste allein macht den Schritt nicht rückgängig. Bei veröffentlichten persönlichen Daten muss die Betreiberin oder der Betreiber auch die gespeicherten Inhalte entfernen.

Für dauerhafte Ergänzungen in der Kursfassung gelten die [Hinweise für KI-Agenten](AGENTS.md).
