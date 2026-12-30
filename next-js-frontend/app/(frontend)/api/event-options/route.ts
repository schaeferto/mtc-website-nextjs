import { getPayload } from "payload";
import config from "@payload-config";
import { getFullTrainingIds } from "@/lib/registrations";
import type { Training } from "@/payload-types";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const payload = await getPayload({ config });
    const start = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();
    const fullIds = new Set(await getFullTrainingIds(payload, start));

    // Returns the next `bookable` free trainings plus the full ones in between,
    // so full dates stay visible without using up the slots of free ones.
    const findOptions = async (discipline: Training["discipline"], bookable: number) => {
      const { docs } = await payload.find({
        collection: "trainings",
        where: {
          discipline: { equals: discipline },
          isDisabled: { not_equals: true },
          date: { greater_than_equal: start },
        },
        sort: "date",
        depth: 2,
        overrideAccess: false, // public response: must not include email templates
        limit: bookable + fullIds.size,
      });

      const options = [];
      let free = 0;
      for (const doc of docs) {
        if (free === bookable) break;
        const isFull = fullIds.has(doc.id);
        if (!isFull) free++;
        options.push({ ...doc, isFull });
      }
      return options;
    };

    const [swimming, running] = await Promise.all([
      findOptions("Schwimmen", 6),
      findOptions("Laufen", 3),
    ]);

    const docs = [...swimming, ...running].sort(
      (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime(),
    );

    return Response.json(docs);
  } catch (err) {
    console.error("event-options error:", err);
    return Response.json({ error: "Failed to fetch events" }, { status: 500 });
  }
}
