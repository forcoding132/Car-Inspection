import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getDb, inspectionsTable, desc } from "../_lib/db";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const { db, pool } = getDb();
  try {
    const inspections = await db
      .select()
      .from(inspectionsTable)
      .orderBy(desc(inspectionsTable.created_at));
    return res.status(200).json(inspections);
  } finally {
    await pool.end();
  }
}
