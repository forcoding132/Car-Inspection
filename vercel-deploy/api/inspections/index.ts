import type { VercelRequest, VercelResponse } from "@vercel/node";
import { z } from "zod";
import { getUserId } from "../_lib/auth";
import { getDb, inspectionsTable, desc, eq } from "../_lib/db";

const checkItemSchema = z.object({
  status: z.enum(["pass", "fail", "needs_attention", "na"]),
  notes: z.string().optional().nullable(),
});

const CreateInspectionBody = z.object({
  inspector_name: z.string().min(1),
  inspector_company: z.string().optional().nullable(),
  inspector_license: z.string().optional().nullable(),
  vehicle_make: z.string().min(1),
  vehicle_model: z.string().min(1),
  vehicle_year: z.number().int(),
  vehicle_vin: z.string().optional().nullable(),
  vehicle_mileage: z.number().optional().nullable(),
  vehicle_color: z.string().optional().nullable(),
  vehicle_plate: z.string().optional().nullable(),
  owner_name: z.string().optional().nullable(),
  owner_phone: z.string().optional().nullable(),
  owner_email: z.string().optional().nullable(),
  overall_condition: z.enum(["excellent", "good", "fair", "poor", "fail"]),
  checks: z.record(z.string(), checkItemSchema),
  general_notes: z.string().optional().nullable(),
  recommendations: z.string().optional().nullable(),
  inspection_date: z.string().min(1),
  report_tier: z.enum(["basic", "detailed", "premium"]),
});

function getPriceForTier(tier: string): string {
  if (tier === "detailed") return "65.00";
  if (tier === "premium") return "100.00";
  return "30.00";
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const userId = await getUserId(req);
  if (!userId) return res.status(401).json({ error: "Unauthorized" });

  const { db, pool } = getDb();

  try {
    if (req.method === "GET") {
      const inspections = await db
        .select()
        .from(inspectionsTable)
        .where(eq(inspectionsTable.user_id, userId))
        .orderBy(desc(inspectionsTable.created_at));
      return res.status(200).json(inspections);
    }

    if (req.method === "POST") {
      const parsed = CreateInspectionBody.safeParse(req.body);
      if (!parsed.success) {
        return res.status(400).json({ error: "Validation error", details: String(parsed.error) });
      }
      const data = parsed.data;
      const price = getPriceForTier(data.report_tier);
      const [inspection] = await db
        .insert(inspectionsTable)
        .values({
          user_id: userId,
          inspector_name: data.inspector_name,
          inspector_company: data.inspector_company ?? null,
          inspector_license: data.inspector_license ?? null,
          vehicle_make: data.vehicle_make,
          vehicle_model: data.vehicle_model,
          vehicle_year: data.vehicle_year,
          vehicle_vin: data.vehicle_vin ?? null,
          vehicle_mileage: data.vehicle_mileage ?? null,
          vehicle_color: data.vehicle_color ?? null,
          vehicle_plate: data.vehicle_plate ?? null,
          owner_name: data.owner_name ?? null,
          owner_phone: data.owner_phone ?? null,
          owner_email: data.owner_email ?? null,
          overall_condition: data.overall_condition,
          checks: data.checks,
          general_notes: data.general_notes ?? null,
          recommendations: data.recommendations ?? null,
          inspection_date: data.inspection_date,
          report_tier: data.report_tier,
          price,
        })
        .returning();
      return res.status(201).json(inspection);
    }

    return res.status(405).json({ error: "Method not allowed" });
  } finally {
    await pool.end();
  }
}
