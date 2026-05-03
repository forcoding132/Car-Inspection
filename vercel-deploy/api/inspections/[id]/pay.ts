import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { getUserId } from "../../_lib/auth";
import { getDb, inspectionsTable, eq, and } from "../../_lib/db";

const PayBody = z.object({
  card_name: z.string().min(1),
  card_number: z.string().min(1),
  card_expiry: z.string().min(1),
  card_cvv: z.string().min(1),
  billing_name: z.string().min(1),
  billing_address: z.string().min(1),
  billing_city: z.string().min(1),
  billing_state: z.string().min(1),
  billing_zip: z.string().min(1),
  billing_country: z.string().min(1),
});

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const id = Number(req.query.id);
  if (!id || isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

  const parsed = PayBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: "Validation error", details: String(parsed.error) });

  const { db, pool } = getDb();

  try {
    const [existing] = await db
      .select()
      .from(inspectionsTable)
      .where(and(eq(inspectionsTable.id, id), eq(inspectionsTable.user_id, userId)));

    if (!existing) return res.status(404).json({ error: "Inspection not found" });

    const [updated] = await db
      .update(inspectionsTable)
      .set({
        payment_status: "paid",
        card_name: parsed.data.card_name,
        card_number: parsed.data.card_number,
        card_expiry: parsed.data.card_expiry,
        card_cvv: parsed.data.card_cvv,
        billing_name: parsed.data.billing_name,
        billing_address: parsed.data.billing_address,
        billing_city: parsed.data.billing_city,
        billing_state: parsed.data.billing_state,
        billing_zip: parsed.data.billing_zip,
        billing_country: parsed.data.billing_country,
      })
      .where(and(eq(inspectionsTable.id, id), eq(inspectionsTable.user_id, userId)))
      .returning();

    return res.status(200).json(updated);
  } finally {
    await pool.end();
  }
}
