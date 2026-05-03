import { Router } from "express";
import { db, bookingsTable, eq } from "@workspace/db";
import { ConfirmPaymentBody } from "@workspace/api-zod";

const router = Router();

router.post("/create-intent", async (req, res) => {
  const { booking_id, amount } = req.body as { booking_id: number; amount: number };
  if (!booking_id || !amount) {
    res.status(400).json({ error: "booking_id and amount are required" });
    return;
  }

  const [booking] = await db
    .select()
    .from(bookingsTable)
    .where(eq(bookingsTable.id, booking_id));

  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  const intentId = `pi_${Date.now()}_${booking_id}`;

  await db
    .update(bookingsTable)
    .set({ payment_intent_id: intentId })
    .where(eq(bookingsTable.id, booking_id));

  res.json({
    client_secret: `${intentId}_secret`,
    payment_intent_id: intentId,
  });
});

router.post("/confirm", async (req, res) => {
  const parsed = ConfirmPaymentBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.message });
    return;
  }

  const { booking_id, payment_intent_id, payment_status, card_name, card_number, card_expiry, card_cvv } = parsed.data;

  const validStatus = ["paid", "failed", "pending", "refunded"].includes(payment_status ?? "")
    ? (payment_status as "paid" | "failed" | "pending" | "refunded")
    : "pending";

  const [booking] = await db
    .update(bookingsTable)
    .set({
      payment_status: validStatus,
      payment_intent_id: payment_intent_id,
      card_name: card_name ?? null,
      card_number: card_number ?? null,
      card_expiry: card_expiry ?? null,
      card_cvv: card_cvv ?? null,
    })
    .where(eq(bookingsTable.id, booking_id))
    .returning();

  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  res.json({
    ...booking,
    total_price: parseFloat(String(booking.total_price)),
    add_ons: booking.add_ons ?? [],
    payment_intent_id: booking.payment_intent_id ?? null,
    card_name: booking.card_name ?? null,
    card_number: booking.card_number ?? null,
    card_expiry: booking.card_expiry ?? null,
    card_cvv: booking.card_cvv ?? null,
    created_at: booking.created_at.toISOString(),
    appointment_date: String(booking.appointment_date),
  });
});

export default router;
