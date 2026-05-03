import type { VercelRequest, VercelResponse } from "@vercel/node";
import { getUserId } from "../_lib/auth";
import { getDb, inspectionsTable, desc, eq } from "../_lib/db";

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "GET") return res.status(405).json({ error: "Method not allowed" });

  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { db, pool } = getDb();

  try {
    const all = await db
      .select()
      .from(inspectionsTable)
      .where(eq(inspectionsTable.user_id, userId))
      .orderBy(desc(inspectionsTable.created_at));

    const total_inspections = all.length;
    const fail_count = all.filter(i => i.overall_condition === "fail" || i.overall_condition === "poor").length;
    const pass_count = all.filter(i => i.overall_condition === "excellent" || i.overall_condition === "good").length;

    const conditionMap: Record<string, number> = {};
    for (const i of all) {
      conditionMap[i.overall_condition] = (conditionMap[i.overall_condition] || 0) + 1;
    }
    const condition_breakdown = Object.entries(conditionMap).map(([condition, count]) => ({ condition, count }));
    const recent_inspections = all.slice(0, 5);

    return res.status(200).json({ total_inspections, pass_count, fail_count, condition_breakdown, recent_inspections });
  } finally {
    await pool.end();
  }
}
