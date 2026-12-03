# Skizzenblock

Eine kleine Zeichen-App: Du schreibst, was du sehen willst, und ein Bleistift zeichnet es Strich für Strich aufs Papier. Das Ergebnis soll wie eine normale Bleistiftskizze aussehen: ruhige Linien, etwas Schraffur, nichts Übertriebenes.

## Benutzen

- **`index.html`** im Browser öffnen. Ohne Server und ohne Installation.
- Oben eintippen, was gezeichnet werden soll, oder eines der Schnell-Motive antippen.
- **Stift:** HB (normal), 2B (weicher, dunkler) oder Buntstifte (malt die Flächen aus).
- **Tempo:** Ruhig, Normal oder Flott. Mit *Sofort fertig* erscheint die Zeichnung sofort.
- **Neue Version** zeichnet dasselbe Motiv noch einmal anders. **Als Bild speichern** lädt ein PNG mit 2000 × 1500 Pixeln herunter.
- Deine letzten 12 Zeichnungen stehen unter *Deine Skizzen* (sie werden nur im Browser gespeichert).

## Was sie zeichnen kann

- **Mit Claude** (wenn die Seite als Claude-Artifact läuft): Claude zeichnet alles, was du eintippst, etwa „ein Fuchs im Schnee“ oder „Fahrrad vor einer Bäckerei“. Claude plant die Striche, und die App zeichnet sie mit Bleistift-Optik.
- **Ohne Claude** (die `index.html` direkt im Browser): Die App kennt 17 Motive und kann sie kombinieren: Haus, Baum, Sonne, Wolke, Blume, Katze, Hund, Auto, Berge, Vogel, Fisch, Herz, Boot, Mond, Apfel, Tasse und Stern. Beispiele: „zwei Katzen“, „Haus mit Baum und Sonne“, „Boot“, „Mond und Sterne“.

## So entsteht der Bleistift-Look

Jeder Strich wird geglättet, zittert ganz leicht wie von Hand, wird am Anfang und Ende dünner (Druck) und bekommt eine Graphit-Körnung wie auf echtem Papier. Geschlossene Formen überlappen am Ende ein wenig. Schatten sind Schraffuren und keine Farbverläufe.

## Dateien

- `skizzenblock.html` – die App (Quelle; so wird sie auch als Claude-Artifact veröffentlicht)
- `index.html` – eigenständige Seite, wird mit `./build.sh` aus `skizzenblock.html` erzeugt
