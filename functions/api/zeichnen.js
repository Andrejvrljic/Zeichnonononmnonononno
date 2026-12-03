// Cloudflare Pages Function: /api/zeichnen
//
// GET  -> {"aktiv": true|false}  (ist ein Anthropic-API-Schlüssel hinterlegt?)
// POST {"motiv": "...", "bunt": false, "stufe": "leicht"|"mittel"|"schwer"} -> streamt die Zeichnung als NDJSON-Text
//
// Der Schlüssel kommt aus der Cloudflare-Umgebungsvariable ANTHROPIC_API_KEY
// (als Secret anlegen). Ohne Schlüssel zeichnet die Website nur ihre eingebauten Motive.
import Anthropic from "@anthropic-ai/sdk";

const MAX_PRO_STUNDE = 20; // Zeichnungen pro Besucher (IP) und Stunde, je Server-Instanz
const treffer = new Map();

function zuViele(ip) {
  const jetzt = Date.now(), stunde = 3600_000;
  const liste = (treffer.get(ip) || []).filter((t) => jetzt - t < stunde);
  if (liste.length >= MAX_PRO_STUNDE) { treffer.set(ip, liste); return true; }
  liste.push(jetzt); treffer.set(ip, liste);
  if (treffer.size > 5000) treffer.clear();
  return false;
}

const json = (obj, status = 200) =>
  new Response(JSON.stringify(obj), { status, headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store" } });

// Gleicher Text wie buildPrompt() in skizzenblock.html – bei Änderungen beide anpassen.
const STUFEN = {
  leicht: { style: 'the way a beginner would in a quick, simple sketch: only the essential outlines and simple shapes, no small details and no shading. It may look plain, but it must be clearly recognisable', strokes: '8-30', areas: 0 },
  mittel: { style: 'the way an ordinary person who draws reasonably well would: clear simple outlines, believable proportions, a few telling details and a little shading', strokes: '20-90', areas: 8 },
  schwer: { style: 'the way an experienced hobby artist would in a careful sketch: accurate proportions, more details and surface textures (fur, bark, bricks, wood grain, folds) drawn with short light strokes, and considered shading that gives the subject volume', strokes: '70-200', areas: 16 },
};
function buildPrompt(text, color, level) {
  const L = STUFEN[level] || STUFEN.mittel;
  return `You are the hand of a drawing app. Sketch the subject below on paper with a pencil, ${L.style}. Keep it calm and natural: no cartoon exaggeration (no huge eyes or heads), no ornaments, no dramatic effects, not photorealistic, no text or letters, no frame.

Subject (the user's words, usually German): ${JSON.stringify(text)}

Canvas: x from 0 (left) to 1000 (right), y from 0 (top) to 750 (bottom). Keep everything inside x 70-930 and y 50-700 and use most of that space. Things that stand on the ground get one simple ground line. Lines must not run through objects that are in front of them.

Reply in NDJSON: one JSON object per line and nothing else (no prose, no code fences, no surrounding array). Integers only.

Line 1: {"title":"<short German title, at most 5 words>"}

Then the pencil strokes, in the order a person would draw them (big shapes first, details after):
{"s":[[x,y],[x,y],...]}
- The app smooths the points into a curve. A turn sharper than about 55 degrees between neighbouring segments stays a corner; gentler turns become smooth curves. So give round shapes enough points (a circle 12-16) and straight edges only their corners.
- 2-30 points per stroke, about 8-40 units apart. A closed shape repeats its first point at the end.
- Optional "w": line weight from 0.6 (fine detail) to 1.4 (strong outline); default 1.
- Use ${L.strokes} strokes.
${L.areas ? `
Then up to ${L.areas} shaded areas, only for real shadows or dark parts:
{"h":[[x,y],...],"a":45,"d":0.4}
- "h" is the outline polygon of the area, "a" the hatching direction in degrees (0 horizontal, 45 rising to the right, 90 vertical, 135 falling to the right), "d" the darkness from 0.2 (light) to 1 (dark).
` : `
No grey pencil shading: outlines only.
`}${color ? `
This is a coloured-pencil drawing. Outlines stay pencil grey. After the outlines, colour in the areas with coloured pencils, one line per area:
{"h":[[x,y],...],"a":30,"d":0.7,"c":"#rrggbb"}
${L.areas ? '' : `- "h" is the outline polygon of the area, "a" the hatching direction in degrees (0 horizontal, 45 rising to the right, 90 vertical, 135 falling to the right), "d" how strongly it is coloured, from 0.2 to 1.
`}- Natural, slightly muted colours, like real coloured pencils. Each area gets its own polygon that follows the outlines you drew. Leave white things uncoloured.
` : ''}
Every line must be one complete, valid JSON object.`;
}

export function onRequestGet({ env }) {
  return json({ aktiv: !!env.ANTHROPIC_API_KEY });
}

export async function onRequestPost({ request, env, waitUntil }) {
  if (!env.ANTHROPIC_API_KEY) return json({ code: "sampling_disabled" }, 503);

  let body;
  try { body = await request.json(); } catch { return json({ code: "invalid_request" }, 400); }
  const motiv = typeof body?.motiv === "string" ? body.motiv.trim().slice(0, 200) : "";
  if (!motiv) return json({ code: "invalid_request" }, 400);
  const stufe = Object.hasOwn(STUFEN, body.stufe) ? body.stufe : "mittel";
  if (zuViele(request.headers.get("CF-Connecting-IP") || "unbekannt")) return json({ code: "rate_limited" }, 429);

  const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL || undefined });
  const stream = client.beta.messages.stream({
    model: "claude-opus-5-5",
    max_tokens: stufe === "schwer" ? 64000 : 32000,
    output_config: { effort: "medium" },
    // Lehnt das Modell ab, springt die API automatisch auf ein passendes anderes Modell um.
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    messages: [{ role: "user", content: buildPrompt(motiv, body.bunt === true, stufe) }],
  });

  const enc = new TextEncoder();
  const { readable, writable } = new TransformStream();
  const writer = writable.getWriter();
  const fehler = (code) => writer.write(enc.encode(`\n{"fehler":"${code}"}\n`)).catch(() => {});

  const arbeit = (async () => {
    try {
      for await (const ev of stream) {
        if (ev.type === "content_block_delta" && ev.delta.type === "text_delta") {
          await writer.write(enc.encode(ev.delta.text));
        }
      }
      const msg = await stream.finalMessage();
      if (msg.stop_reason === "refusal") await fehler("refused");
    } catch (e) {
      if (e instanceof Anthropic.RateLimitError) await fehler("rate_limited");
      else if (e instanceof Anthropic.AuthenticationError) await fehler("sampling_disabled");
      else if (e instanceof Anthropic.APIError) await fehler("upstream_error");
      else stream.abort(); // Besucher hat abgebrochen oder die Verbindung ist weg
    } finally {
      await writer.close().catch(() => {});
    }
  })();
  waitUntil(arbeit);

  return new Response(readable, { headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store" } });
}
