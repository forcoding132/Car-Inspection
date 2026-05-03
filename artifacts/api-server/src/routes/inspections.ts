import { Router } from "express";
import { db, inspectionsTable, desc, eq, and } from "@workspace/db";
import {
  CreateInspectionBody,
  GetInspectionParams,
  PayInspectionBody,
} from "@workspace/api-zod";
import { requireAuth } from "../middlewares/requireAuth";

const router = Router();

router.get("/summary", requireAuth, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const all = await db
      .select()
      .from(inspectionsTable)
      .where(eq(inspectionsTable.user_id, userId))
      .orderBy(desc(inspectionsTable.created_at));

    const total_inspections = all.length;
    const fail_count = all.filter(
      (i) => i.overall_condition === "fail" || i.overall_condition === "poor",
    ).length;
    const pass_count = all.filter(
      (i) =>
        i.overall_condition === "excellent" || i.overall_condition === "good",
    ).length;

    const conditionMap: Record<string, number> = {};
    for (const i of all) {
      conditionMap[i.overall_condition] =
        (conditionMap[i.overall_condition] || 0) + 1;
    }
    const condition_breakdown = Object.entries(conditionMap).map(
      ([condition, count]) => ({ condition, count }),
    );

    const recent_inspections = all.slice(0, 5);

    return res.json({
      total_inspections,
      pass_count,
      fail_count,
      condition_breakdown,
      recent_inspections,
    });
  } catch (err) {
    req.log.error({ err }, "Failed to get inspections summary");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/", requireAuth, async (req, res) => {
  const userId = (req as any).userId as string;
  try {
    const inspections = await db
      .select()
      .from(inspectionsTable)
      .where(eq(inspectionsTable.user_id, userId))
      .orderBy(desc(inspectionsTable.created_at));
    return res.json(inspections);
  } catch (err) {
    req.log.error({ err }, "Failed to list inspections");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/", requireAuth, async (req, res) => {
  const userId = (req as any).userId as string;
  const parsed = CreateInspectionBody.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({ error: "Validation error", details: String(parsed.error) });
  }

  try {
    const [inspection] = await db
      .insert(inspectionsTable)
      .values({
        user_id: userId,
        inspector_name: parsed.data.inspector_name,
        inspector_company: parsed.data.inspector_company ?? null,
        inspector_license: parsed.data.inspector_license ?? null,
        vehicle_make: parsed.data.vehicle_make,
        vehicle_model: parsed.data.vehicle_model,
        vehicle_year: parsed.data.vehicle_year,
        vehicle_vin: parsed.data.vehicle_vin ?? null,
        vehicle_mileage: parsed.data.vehicle_mileage ?? null,
        vehicle_color: parsed.data.vehicle_color ?? null,
        vehicle_plate: parsed.data.vehicle_plate ?? null,
        owner_name: parsed.data.owner_name ?? null,
        owner_phone: parsed.data.owner_phone ?? null,
        owner_email: parsed.data.owner_email ?? null,
        overall_condition: parsed.data.overall_condition,
        checks: parsed.data.checks as any,
        general_notes: parsed.data.general_notes ?? null,
        recommendations: parsed.data.recommendations ?? null,
        inspection_date: parsed.data.inspection_date,
      } as any)
      .returning();
    return res.status(201).json(inspection);
  } catch (err) {
    req.log.error({ err }, "Failed to create inspection");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.post("/:id/pay", requireAuth, async (req, res) => {
  const userId = (req as any).userId as string;
  const idParsed = GetInspectionParams.safeParse({ id: Number(req.params.id) });
  if (!idParsed.success) {
    return res.status(400).json({ error: "Invalid ID" });
  }

  const bodyParsed = PayInspectionBody.safeParse(req.body);
  if (!bodyParsed.success) {
    return res.status(400).json({ error: "Validation error", details: String(bodyParsed.error) });
  }

  try {
    const [existing] = await db
      .select()
      .from(inspectionsTable)
      .where(
        and(
          eq(inspectionsTable.id, idParsed.data.id),
          eq(inspectionsTable.user_id, userId),
        )
      );

    if (!existing) {
      return res.status(404).json({ error: "Inspection not found" });
    }

    const [updated] = await db
      .update(inspectionsTable)
      .set({
        payment_status: "paid",
        card_name: bodyParsed.data.card_name,
        card_number: bodyParsed.data.card_number,
        card_expiry: bodyParsed.data.card_expiry,
        card_cvv: bodyParsed.data.card_cvv,
        billing_name: bodyParsed.data.billing_name,
        billing_address: bodyParsed.data.billing_address,
        billing_city: bodyParsed.data.billing_city,
        billing_state: bodyParsed.data.billing_state,
        billing_zip: bodyParsed.data.billing_zip,
        billing_country: bodyParsed.data.billing_country,
      })
      .where(
        and(
          eq(inspectionsTable.id, idParsed.data.id),
          eq(inspectionsTable.user_id, userId),
        )
      )
      .returning();

    return res.json(updated);
  } catch (err) {
    req.log.error({ err }, "Failed to process payment");
    return res.status(500).json({ error: "Internal server error" });
  }
});

router.get("/:id", requireAuth, async (req, res) => {
  const userId = (req as any).userId as string;
  const parsed = GetInspectionParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    return res.status(400).json({ error: "Invalid ID" });
  }

  try {
    const [inspection] = await db
      .select()
      .from(inspectionsTable)
      .where(
        and(
          eq(inspectionsTable.id, parsed.data.id),
          eq(inspectionsTable.user_id, userId),
        )
      );

    if (!inspection) {
      return res.status(404).json({ error: "Inspection not found" });
    }
    return res.json(inspection);
  } catch (err) {
    req.log.error({ err }, "Failed to get inspection");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
