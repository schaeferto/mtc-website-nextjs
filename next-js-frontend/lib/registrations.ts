import { sql } from "@payloadcms/db-postgres";
import type { Payload } from "payload";

/** Applies to every training without its own `capacity`. */
export const DEFAULT_CAPACITY = 3;

/**
 * Takes one spot. Check and increment are a single UPDATE, so simultaneous
 * sign-ups can never exceed the capacity. Returns false if the training is full.
 */
export async function reserveSpot(payload: Payload, trainingId: number): Promise<boolean> {
  const result = await payload.db.drizzle.execute(sql`
    UPDATE "trainings"
    SET "registration_count" = COALESCE("registration_count", 0) + 1
    WHERE "id" = ${trainingId}
      AND COALESCE("registration_count", 0) < COALESCE("capacity", ${DEFAULT_CAPACITY})
    RETURNING "id"`);
  return result.rows.length > 0;
}

/** Gives a reserved spot back, e.g. when the confirmation email failed. */
export async function releaseSpot(payload: Payload, trainingId: number): Promise<void> {
  await payload.db.drizzle.execute(sql`
    UPDATE "trainings"
    SET "registration_count" = GREATEST(COALESCE("registration_count", 0) - 1, 0)
    WHERE "id" = ${trainingId}`);
}

/** IDs of all fully booked trainings from `start` (ISO date) on. */
export async function getFullTrainingIds(payload: Payload, start: string): Promise<number[]> {
  const result = await payload.db.drizzle.execute(sql`
    SELECT "id" FROM "trainings"
    WHERE "date" >= ${start}
      AND COALESCE("registration_count", 0) >= COALESCE("capacity", ${DEFAULT_CAPACITY})`);
  return result.rows.map((row) => Number(row.id));
}
