# Mitmachen in der 11 IT

## Eine Lücke melden

Suche in den [Issues](https://github.com/orim03/11it-lf06/issues) nach dem Thema oder der Kennung. Kommentiere einen passenden Eintrag. Alternativ kannst du [eine fehlende Aufgabe melden](https://github.com/orim03/11it-lf06/issues/new?template=aufgabe.yml) oder [eine Korrektur vorschlagen](https://github.com/orim03/11it-lf06/issues/new?template=hinweis.yml). Auch eine unsichere Erinnerung hilft, wenn du sie als solche kennzeichnest.

## Dateien ohne Git-Kenntnisse hochladen

1. Melde dich auf GitHub an und erstelle über **Fork → Create fork** eine eigene Kopie des Repos. Hast du schon eine Kopie, aktualisiere sie zuerst über **Sync fork**.
2. Öffne in deiner Kopie den passenden Ordner unter `aufgaben/`. Die Kennung steht in der [Übersicht](README.md).
3. Wähle **Add file → Upload files**. Lade Aufgabenbeschreibung, Notizen, Rechnung, Code oder Lösung jeweils einzeln hoch. Prüfe vor dem Upload die Hinweise unten.
4. Gib eine kurze Beschreibung ein und speichere über **Commit changes**. Wähle anschließend **Contribute → Open pull request**. Als Ziel sollte `orim03/11it-lf06` mit Branch `main` stehen.
5. Prüfe unter **Files changed** deine Dateien und erstelle den Pull Request. Nach der Prüfung kann er in die gemeinsame Sammlung übernommen werden.

Wenn der Ordner fehlt, eröffne zuerst ein Issue. Beim Ergänzen einer bestehenden Aufgabe reicht eine Datei im richtigen Ordner. Eigene Varianten bleiben nebeneinander erhalten, etwa `rechnung-handelskalkulation-02.xlsx` oder `loesung-netzplan-variante-b.pdf`. Verwende keine Personennamen im Dateinamen.

## Vor dem Veröffentlichen

- Prüfe, ob du den Inhalt öffentlich teilen darfst. Beschreibe fremde Aufgaben in eigenen Worten. Teile Originalmaterial nur mit Freigabe zur öffentlichen Weitergabe.
- Entferne Namen, Noten, E-Mail-Adressen, persönliche Daten, Portalbilder, Zugangsdaten und private Links. Prüfe bei Office-Dateien und PDFs auch Autor, Kommentare, Änderungsverlauf, ausgeblendete Tabellen und eingebettete Dateien. Verwende keine Dateien mit Makros.
- Dein GitHub-Profil und deine Commit-Angaben sind sichtbar. Nutze bei Bedarf die private GitHub-Noreply-Adresse. Schon ein Fork, ein Issue oder ein Pull Request kann öffentlich sein.
- Kennzeichne Quellen, KI-Hilfe und ungesicherte Annahmen. Prüfe Rechnungen und erkläre, was die Datei enthält.
- ZIP-Archive für die persönliche Abgabe bleiben lokal. Am Mittwoch sendet jede Person ihre eigene ZIP per E-Mail an die Lehrkraft.

## Für die Pflege der Liste

Die Website liest [docs/aufgaben.json](docs/aufgaben.json). Neue Einträge benötigen eine neue, dauerhafte Kennung und einen Ordner mit README. Ergänze die Tabelle auf der Startseite des Repos und prüfe die Änderungen gemäß [AGENTS.md](AGENTS.md).
