import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getUserId } from "../_lib/auth";
import { getDb, inspectionsTable, eq, and } from "../_lib/db";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const id = Number(req.query.id);
  if (!id || isNaN(id)) return res.status(400).json({ error: "Invalid ID" });

  const { db, pool } = getDb();

  try {
    const [inspection] = await db
      .select()
      .from(inspectionsTable)
      .where(and(eq(inspectionsTable.id, id), eq(inspectionsTable.user_id, userId)));

    if (!inspection) return res.status(404).json({ error: "Inspection not found" });
    return res.status(200).json(inspection);
  } finally {
    await pool.end();
  }
}
