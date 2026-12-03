# Skizzenblock

Eine kleine Zeichen-App: Du schreibst, was du sehen willst, und ein Bleistift zeichnet es Strich für Strich aufs Papier. Das Ergebnis soll wie eine normale Bleistiftskizze aussehen: ruhige Linien, etwas Schraffur, nichts Übertriebenes.

## Die Website

| Wo | Adresse | Was geht |
|---|---|---|
| GitHub Pages | https://andrejvrljic.github.io/zeichnonononmnonononno/ | 17 eingebaute Motive |
| Cloudflare Pages | `https://skizzenblock.pages.dev` (nach der Einrichtung unten) | eingebaute Motive, mit API-Schlüssel auch **alles**, was man eintippt |

Jeder Push auf GitHub aktualisiert beide Seiten automatisch.

## GitHub Pages einschalten (einmalig, 1 Minute)

1. Im Repo auf GitHub: **Settings** → **Pages**.
2. **Source:** *Deploy from a branch*.
3. **Branch:** `claude/magical-hawking-w5cu7p`, Ordner **/docs** → **Save**.
4. Nach 1–2 Minuten ist die Seite unter https://andrejvrljic.github.io/zeichnonononmnonononno/ erreichbar.

## Cloudflare Pages einrichten (einmalig, ca. 5 Minuten)

1. Bei https://dash.cloudflare.com anmelden (kostenloses Konto reicht).
2. **Workers & Pages** → **Create** → Reiter **Pages** → **Connect to Git** (Import an existing Git repository).
3. GitHub verbinden und das Repo **zeichnonononmnonononno** auswählen.
4. Einstellungen:
   - **Project name:** `skizzenblock`
   - **Production branch:** `claude/magical-hawking-w5cu7p`
   - **Framework preset:** None
   - **Build command:** `npm ci`
   - **Build output directory:** `docs`
5. **Save and Deploy**. Danach ist die Seite unter `https://skizzenblock.pages.dev` erreichbar.

### Damit die Website alles zeichnen kann (optional)

Ohne Schlüssel zeichnet die Cloudflare-Seite die 17 eingebauten Motive. Mit einem Anthropic-API-Schlüssel zeichnet Claude jedes Motiv:

1. Auf https://platform.claude.com einen API-Schlüssel erstellen und dort am besten ein **monatliches Ausgabenlimit** setzen.
2. In Cloudflare: Projekt **skizzenblock** → **Settings** → **Variables and Secrets** → **Add** → Typ **Secret**, Name `ANTHROPIC_API_KEY`, Wert = dein Schlüssel.
3. Unter **Deployments** das letzte Deployment neu starten (**Retry deployment**), damit der Schlüssel aktiv wird.

**Kosten:** Jede Zeichnung ist eine Anfrage an Claude Opus 5.5 und kostet ungefähr 10–20 Cent, mit Buntstiften etwas mehr. Bezahlt wird das über deinen API-Schlüssel, auch wenn jemand anderes die Seite benutzt. Pro Besucher sind höchstens 20 Zeichnungen pro Stunde erlaubt (Einstellung `MAX_PRO_STUNDE` in `functions/api/zeichnen.js`). Das Limit ist einfach gehalten: Es gilt je Cloudflare-Server, und Cloudflare kann mehrere davon gleichzeitig laufen lassen. Darum ist das Ausgabenlimit bei Anthropic der eigentliche Schutz.

## Benutzen

- Oben eintippen, was gezeichnet werden soll, oder ein Schnell-Motiv antippen.
- **Stufe:** *Leicht* (nur die wichtigsten Formen, keine Schatten), *Mittel* (wie bisher) oder *Schwer* (mehr Details, Strukturen wie Fell, Rinde oder Ziegel, mehr Schatten, ruhigere Hand). Gilt für die eingebauten Motive und für Claude.
- **Stift:** HB (normal), 2B (weicher, dunkler) oder Buntstifte (malt die Flächen aus).
- **Tempo:** Ruhig, Normal oder Flott. Mit *Sofort fertig* erscheint die Zeichnung sofort.
- **Neue Version** zeichnet dasselbe Motiv noch einmal anders. **Als Bild speichern** lädt ein PNG mit 2000 × 1500 Pixeln herunter.
- Die letzten 12 Zeichnungen stehen unter *Deine Skizzen* (nur im eigenen Browser gespeichert).

Ohne Claude kennt die App: Haus, Baum, Sonne, Wolke, Blume, Katze, Hund, Auto, Berge, Vogel, Fisch, Herz, Boot, Mond, Apfel, Tasse, Stern, auch kombiniert („zwei Katzen“, „Haus mit Baum und Sonne“).

## So entsteht der Bleistift-Look

Jeder Strich wird geglättet, zittert ganz leicht wie von Hand, wird am Anfang und Ende dünner (Druck) und bekommt eine Graphit-Körnung wie auf echtem Papier. Geschlossene Formen überlappen am Ende ein wenig. Schatten sind Schraffuren und keine Farbverläufe.

## Dateien

- `skizzenblock.html` – die App (Quelle; so wird sie auch als Claude-Artifact veröffentlicht)
- `docs/` – die fertige Website (`index.html` wird mit `./build.sh` aus `skizzenblock.html` erzeugt)
- `functions/api/zeichnen.js` – Serverfunktion für Cloudflare, fragt Claude nach der Zeichnung
- `wrangler.toml` – Cloudflare-Einstellungen

Lokal testen: `npm install`, dann in `.dev.vars` die Zeile `ANTHROPIC_API_KEY=...` eintragen und `npm run dev` starten.
