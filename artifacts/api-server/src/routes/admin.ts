import { Router } from "express";
import { db, inspectionsTable, desc } from "@workspace/db";

const router = Router();

// Admin endpoint — returns all inspections (no user filter)
router.get("/inspections", async (req, res) => {
  try {
    const inspections = await db
      .select()
      .from(inspectionsTable)
      .orderBy(desc(inspectionsTable.created_at));
    return res.json(inspections);
  } catch (err) {
    req.log.error({ err }, "Failed to list all inspections for admin");
    return res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
