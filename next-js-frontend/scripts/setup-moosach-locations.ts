/**
 * One-off setup for the second Moosach pool, via the Payload REST API:
 *   1. rename location "Moosach" to "Moosach - Templestraße"
 *   2. create the confirmation e-mail template for Gerastraße
 *   3. create location "Moosach - Gerastraße" (image is added later in the admin)
 *   4. rename both Moosach e-mail templates and add the street to the Templestraße subject
 *
 * Needs an admin login in PAYLOAD_EMAIL and PAYLOAD_PASSWORD, also for the dry run.
 *
 * Dry run (default):  pnpm setup:moosach
 * Write:              pnpm setup:moosach --apply
 * Other target:       --url <base>
 *
 * Safe to run again: steps that are already done are skipped, existing mail bodies are not touched.
 */

import { parseArgs } from "node:util";

const { values: opts } = parseArgs({
  options: {
    url: { type: "string", default: "https://munichtriathlonclub.de" },
    apply: { type: "boolean", default: false },
  },
});
const base = opts.url.replace(/\/$/, "");

const RENAME = { slug: "moosach-swim", from: "Moosach", to: "Moosach - Templestraße" };

const TEMPLATE = {
  name: "swimming_moosach_gerastrasse_trial_registration_confirmation",
  type: "applicant_confirmation",
  subject: "Probetraining zum Schwimmen in Moosach (Gerastraße)",
  html: `<h1>Hi {{name}},</h1>
<p>schön, dass du auf uns aufmerksam geworden bist.
Hiermit bestätige ich deine Anmeldung zum Probetraining fürs <strong>{{event}}</strong> am <strong>{{date}}</strong>!</p>
<p>Wir schwimmen im Schulschwimmbad in der Gerastraße 6, 80993 München-Moosach. Wir treffen uns um 19:45 Uhr alle vor dem Tor am Seiteneingang der Schule (am Ende der Straße) und gehen dann gemeinsam rein.</p>
<p>Bitte bring Pull Boye und Paddles mit, falls du hast.</p>
<p>Voraussetzung ist, dass du 400m in 10 Minuten am Stück kraulen kannst.</p>
<p>Falls das nicht der Fall ist oder du doch nicht am Probetraining teilnehmen kannst, gib uns zur Stornierung deiner Anmeldung bitte per Mail an munichtriathlonclub@gmail.com Bescheid. Bei weiteren Fragen kannst du dich auch gerne melden.</p>
<p>Wir freuen uns auf dich!</p>
<p>Viele Grüße,<br/>dein MTC Team</p>`,
};

/** Existing templates to patch. Locations reference templates by id, so a rename keeps every link. */
const TEMPLATE_PATCHES: { from: string; to: string; subject?: string }[] = [
  { from: "swimming_moosachgerastrasse_trial_registration_confirmation", to: TEMPLATE.name },
  {
    from: "swimming_moosach_trial_registration_confirmation",
    to: "swimming_moosach_templestrasse_trial_registration_confirmation",
    subject: "Probetraining zum Schwimmen in Moosach (Templestraße)",
  },
];

const LOCATION = {
  name: "Moosach - Gerastraße",
  slug: "moosach-gerastrasse-swim",
  address: "Gerastraße 6, 80993 München-Moosach",
};

interface Doc { id: number; name: string; slug?: string; subject?: string }
let token = "";

async function api<T>(method: string, path: string, body?: unknown): Promise<T> {
  const res = await fetch(`${base}/api${path}`, {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `JWT ${token}` } : {}),
    },
    ...(body ? { body: JSON.stringify(body) } : {}),
  });
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${(await res.text()).slice(0, 200)}`);
  return (await res.json()) as T;
}
const list = async (collection: string) =>
  (await api<{ docs: Doc[] }>("GET", `/${collection}?depth=0&limit=200`)).docs;

console.log(`${opts.apply ? "APPLY" : "DRY RUN (nothing is written)"} → ${base}\n`);
// Log in before reading: mail templates may be hidden from anonymous requests.
const { PAYLOAD_EMAIL: email, PAYLOAD_PASSWORD: password } = process.env;
if (!email || !password) {
  console.error("Error: PAYLOAD_EMAIL and PAYLOAD_PASSWORD are required, also for a dry run");
  process.exit(1);
}
token = (await api<{ token: string }>("POST", "/users/login", { email, password })).token;
if (!token) {
  console.error("Error: login returned no token");
  process.exit(1);
}

const locations = await list("locations");
const templates = await list("email-templates");

const old = locations.find((l) => l.slug === RENAME.slug);
if (!old || ![RENAME.from, RENAME.to].includes(old.name)) {
  console.error(`Error: location ${RENAME.slug} not found or has an unexpected name (${old?.name})`);
  process.exit(1);
}
const patches = TEMPLATE_PATCHES.map((patch) => {
  const found = templates.filter((t) => t.name === patch.from || t.name === patch.to);
  if (found.length > 1) {
    console.error(`Error: both "${patch.from}" and "${patch.to}" exist, please remove one in the admin`);
    process.exit(1);
  }
  const doc = found[0];
  const data: { name?: string; subject?: string } = {};
  if (doc && doc.name !== patch.to) data.name = patch.to;
  if (doc && patch.subject && doc.subject !== patch.subject) data.subject = patch.subject;
  return { ...patch, doc, data };
});
const template = patches.find((p) => p.to === TEMPLATE.name)?.doc;
const location = locations.find((l) => l.name === LOCATION.name);

const step = (done: boolean, text: string) => console.log(`${done ? "✓ already done:" : "+"} ${text}`);
step(old.name === RENAME.to, `rename location ${old.id} "${RENAME.from}" to "${RENAME.to}"`);
step(!!template, `create e-mail template "${TEMPLATE.name}"`);
if (!template) console.log(`\n  Subject: ${TEMPLATE.subject}\n${TEMPLATE.html.replace(/^/gm, "  ")}\n`);
step(!!location, `create location "${LOCATION.name}", ${LOCATION.address} (without image)`);
for (const { doc, data, from, to } of patches) {
  if (!doc) {
    if (to !== TEMPLATE.name) console.log(`⚠ e-mail template "${from}" not found, nothing to rename`);
    continue;
  }
  step(!data.name, `rename e-mail template ${doc.id} to "${to}"`);
  if (data.subject) console.log(`+ change its subject "${doc.subject}" to "${data.subject}"`);
}

if (opts.apply) {
  if (old.name !== RENAME.to) await api("PATCH", `/locations/${old.id}`, { name: RENAME.to });
  for (const { doc, data } of patches)
    if (doc && Object.keys(data).length) await api("PATCH", `/email-templates/${doc.id}`, data);
  const templateId =
    template?.id ?? (await api<{ doc: Doc }>("POST", "/email-templates", TEMPLATE)).doc.id;
  if (!location) await api("POST", "/locations", { ...LOCATION, confirmationTemplate: templateId });
  console.log("\nDone.");
}
