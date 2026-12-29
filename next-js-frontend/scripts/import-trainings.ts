/**
 * Import training dates from an Excel plan into Payload via its REST API.
 *
 * Needs an admin login in PAYLOAD_EMAIL and PAYLOAD_PASSWORD, also for the dry run.
 *
 * Dry run (default, read-only):  pnpm import:trainings <file.xlsx>
 * Write:                         pnpm import:trainings <file.xlsx> --apply
 *
 * Options:
 *   --url <base>          Target site (default: https://munichtriathlonclub.de)
 *   --ferien <policy>     Rows with comment "Ferien": disabled (default) | skip | active
 *   --open <policy>       Rows with comment "open":   active (default) | disabled | skip
 *   --allow-missing       With --apply: import the rest although some locations are missing
 *
 * First sheet columns: Date ("January 5th 2027, 08:30 PM", Munich local time),
 * Discipline, Location, and optionally Weekday, Comment, Month, Day, Year.
 * Idempotent: a training with the same date and location is never created twice.
 * Existing trainings are never changed or deleted.
 */

import { parseArgs } from "node:util";
import readExcelFile from "read-excel-file/node";

type Policy = "skip" | "disabled" | "active";
interface Row {
  line: number;
  date: string;
  local: string;
  discipline: string;
  location: string;
  comment: string;
}
interface LocationDoc { id: number; name: string; slug: string }
interface TrainingDoc { id: number; date: string; location: number }

/** Older Payload names for locations in the plan, used if the plan's name does not exist (yet). */
const LOCATION_ALIASES: Record<string, string> = {
  "Moosach - Templestraße": "Moosach",
};
const DISCIPLINES = ["Schwimmen", "Laufen"];
const SLUG_SUFFIX: Record<string, string> = { Schwimmen: "-swim", Laufen: "-run" };
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAYS = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];

const { values: opts, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    url: { type: "string", default: "https://munichtriathlonclub.de" },
    ferien: { type: "string", default: "disabled" },
    open: { type: "string", default: "active" },
    apply: { type: "boolean", default: false },
    "allow-missing": { type: "boolean", default: false },
  },
});

function fail(message: string): never {
  console.error(`Error: ${message}`);
  process.exit(1);
}

function policy(name: string, value: string): Policy {
  if (value === "skip" || value === "disabled" || value === "active") return value;
  fail(`--${name} must be skip, disabled or active`);
}

/** Munich wall-clock time to a UTC ISO string, respecting summer time. */
function berlinToUtc(y: number, m: number, d: number, h: number, min: number): string {
  const wall = Date.UTC(y, m - 1, d, h, min);
  const offsetMs = (instant: number) => {
    const name = new Intl.DateTimeFormat("en-US", {
      timeZone: "Europe/Berlin",
      timeZoneName: "longOffset",
    }).formatToParts(new Date(instant)).find((p) => p.type === "timeZoneName")?.value;
    const hours = Number(name?.match(/GMT([+-]\d{2})/)?.[1]);
    if (!Number.isFinite(hours)) throw new Error(`no Berlin offset for ${y}-${m}-${d}`);
    return hours * 3_600_000;
  };
  // The second pass corrects times close to a summer/winter time switch.
  return new Date(wall - offsetMs(wall - offsetMs(wall))).toISOString();
}

function parseSheet(data: unknown[][]): { rows: Row[]; errors: string[] } {
  const header = (data[0] ?? []).map((c) => String(c ?? "").trim());
  const missing = ["Date", "Discipline", "Location"].filter((c) => !header.includes(c));
  if (missing.length) fail(`missing column(s): ${missing.join(", ")}`);

  const rows: Row[] = [];
  const errors: string[] = [];
  const seen = new Map<string, number>();

  data.slice(1).forEach((cells, i) => {
    const line = i + 2;
    const get = (col: string) => {
      const index = header.indexOf(col);
      return index < 0 ? "" : String(cells[index] ?? "").trim();
    };
    if (cells.every((c) => c === null || c === "")) return;

    const raw = get("Date");
    const match = raw.match(/^([A-Za-z]+) (\d{1,2})(?:st|nd|rd|th)? (\d{4}), (\d{1,2}):(\d{2}) (AM|PM)$/);
    const month = match ? MONTHS.indexOf(match[1]!) + 1 : 0;
    if (!match || !month) return void errors.push(`row ${line}: cannot read date "${raw}"`);
    const day = Number(match[2]);
    const year = Number(match[3]);
    const hour = (Number(match[4]) % 12) + (match[6] === "PM" ? 12 : 0);
    const minute = Number(match[5]);

    const check = new Date(Date.UTC(year, month - 1, day));
    if (check.getUTCDate() !== day) return void errors.push(`row ${line}: "${raw}" does not exist`);
    const weekday = WEEKDAYS[check.getUTCDay()]!;
    if (get("Weekday") && get("Weekday") !== weekday)
      return void errors.push(`row ${line}: ${raw} is a ${weekday}, plan says ${get("Weekday")}`);
    for (const [col, value] of [["Month", month], ["Day", day], ["Year", year]] as const)
      if (get(col) && Number(get(col)) !== value)
        return void errors.push(`row ${line}: column ${col} (${get(col)}) does not match "${raw}"`);

    const discipline = get("Discipline");
    if (!DISCIPLINES.includes(discipline))
      return void errors.push(`row ${line}: unknown discipline "${discipline}"`);
    const comment = get("Comment");
    if (!["", "Ferien", "open"].includes(comment))
      return void errors.push(`row ${line}: unknown comment "${comment}"`);

    const date = berlinToUtc(year, month, day, hour, minute);
    const location = get("Location");
    const key = `${date}|${location}`;
    if (seen.has(key)) return void errors.push(`row ${line}: duplicate of row ${seen.get(key)}`);
    seen.set(key, line);

    const pad = (n: number) => String(n).padStart(2, "0");
    rows.push({
      line, date, discipline, location, comment,
      local: `${weekday.slice(0, 2)} ${pad(day)}.${pad(month)}.${year} ${pad(hour)}:${pad(minute)}`,
    });
  });
  return { rows, errors };
}

const base = opts.url.replace(/\/$/, "");
let token = "";

async function api<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${base}/api${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `JWT ${token}` } : {}),
    },
  });
  if (!res.ok) throw new Error(`${init?.method ?? "GET"} ${path}: ${res.status} ${(await res.text()).slice(0, 200)}`);
  return (await res.json()) as T;
}

async function fetchAll<T>(collection: string): Promise<T[]> {
  const docs: T[] = [];
  for (let page = 1; ; page++) {
    const res = await api<{ docs: T[]; hasNextPage: boolean }>(
      `/${collection}?depth=0&limit=200&sort=id&page=${page}`,
    );
    docs.push(...res.docs);
    if (!res.hasNextPage) return docs;
  }
}

const file = positionals[0];
if (!file) fail("usage: pnpm import:trainings <file.xlsx> [--apply]");
const policies: Record<string, Policy> = {
  "": "active",
  Ferien: policy("ferien", opts.ferien),
  open: policy("open", opts.open),
};

const sheets = await readExcelFile(file);
if (!sheets[0]) fail("the file has no sheet");
const { rows, errors } = parseSheet(sheets[0].data as unknown[][]);

console.log(`${opts.apply ? "APPLY" : "DRY RUN (nothing is written)"} → ${base}`);
console.log(`Sheet "${sheets[0].sheet}": ${rows.length} valid rows, ${errors.length} errors`);
errors.forEach((e) => console.log(`  ✗ ${e}`));

// Log in before reading: disabled trainings and mail templates may be hidden from anonymous requests,
// and a training we cannot see would be created a second time.
const { PAYLOAD_EMAIL: email, PAYLOAD_PASSWORD: password } = process.env;
if (!email || !password) fail("PAYLOAD_EMAIL and PAYLOAD_PASSWORD are required, also for a dry run");
token = (await api<{ token: string }>("/users/login", {
  method: "POST",
  body: JSON.stringify({ email, password }),
})).token;
if (!token) fail("login returned no token");

const locations = await fetchAll<LocationDoc>("locations");
const trainings = await fetchAll<TrainingDoc>("trainings");
const existing = new Set(trainings.map((t) => `${new Date(t.date).toISOString()}|${t.location}`));
const berlinDay = (iso: string) =>
  new Date(iso).toLocaleDateString("sv-SE", { timeZone: "Europe/Berlin" });
const existingDays = new Set(trainings.map((t) => `${berlinDay(t.date)}|${t.location}`));

const create: (Row & { locationId: number; isDisabled: boolean })[] = [];
const missing = new Map<string, Row[]>();
let skipped = 0;
let present = 0;

for (const row of rows) {
  const action = policies[row.comment]!;
  if (action === "skip") { skipped++; continue; }
  const byName = (name?: string) =>
    locations.find((l) => l.name === name && l.slug.endsWith(SLUG_SUFFIX[row.discipline]!));
  const loc = byName(row.location) ?? byName(LOCATION_ALIASES[row.location]);
  if (!loc) { missing.set(row.location, [...(missing.get(row.location) ?? []), row]); continue; }
  if (existing.has(`${row.date}|${loc.id}`)) { present++; continue; }
  create.push({ ...row, locationId: loc.id, isDisabled: action === "disabled" });
}
create.sort((a, b) => a.date.localeCompare(b.date));

console.log(`\nTo create: ${create.length} (${create.filter((r) => r.isDisabled).length} disabled)`);
for (const r of create)
  console.log(`  + ${r.local}  ${r.date}  ${r.discipline.padEnd(9)} ${r.location} → location ${r.locationId}${r.isDisabled ? "  [disabled]" : ""}`);
console.log(`Skipped by comment: ${skipped}`);
console.log(`Already in Payload: ${present}`);
for (const r of create)
  if (existingDays.has(`${berlinDay(r.date)}|${r.locationId}`))
    console.log(`⚠ ${r.local} ${r.location}: Payload already has a training that day at another time`);
for (const [name, list] of missing)
  console.log(`⚠ Location "${name}" does not exist in Payload: ${list.length} rows cannot be imported`);

if (!opts.apply) process.exit(errors.length ? 1 : 0);
if (errors.length) fail("fix the row errors first, nothing was written");
if (missing.size && !opts["allow-missing"])
  fail("create the missing location(s) first or pass --allow-missing, nothing was written");

let created = 0;
try {
  for (const r of create) {
    await api("/trainings", {
      method: "POST",
      body: JSON.stringify({
        date: r.date, discipline: r.discipline, location: r.locationId, isDisabled: r.isDisabled,
      }),
    });
    created++;
  }
} catch (err) {
  console.error(err instanceof Error ? err.message : err);
  fail(`stopped after ${created} of ${create.length} trainings; run the same command again to add the rest`);
}
console.log(`\nCreated ${created} trainings.`);
