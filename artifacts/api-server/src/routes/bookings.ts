import { Router } from "express";
import { db, bookingsTable, eq, sql } from "@workspace/db";
import { CreateBookingBody, GetBookingParams } from "@workspace/api-zod";

const router = Router();

router.post("/", async (req, res) => {
  const parsed = CreateBookingBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed", details: parsed.error.message });
    return;
  }

  const data = parsed.data;
  const [booking] = await db
    .insert(bookingsTable)
    .values({
      name: data.name,
      email: data.email,
      phone: data.phone,
      car_brand: data.car_brand,
      car_model: data.car_model,
      year: data.year,
      color: data.color,
      condition: data.condition,
      package: data.package,
      add_ons: data.add_ons ?? [],
      appointment_date: data.appointment_date instanceof Date
        ? data.appointment_date.toISOString().split("T")[0]
        : String(data.appointment_date),
      appointment_time: data.appointment_time,
      total_price: String(data.total_price),
      payment_status: "pending",
    })
    .returning();

  res.status(201).json(formatBooking(booking));
});

router.get("/summary", async (req, res) => {
  const bookings = await db.select().from(bookingsTable);

  const totalBookings = bookings.length;
  const totalRevenue = bookings
    .filter((b) => b.payment_status === "paid")
    .reduce((sum, b) => sum + parseFloat(String(b.total_price)), 0);
  const pendingBookings = bookings.filter((b) => b.payment_status === "pending").length;
  const paidBookings = bookings.filter((b) => b.payment_status === "paid").length;

  const packageMap: Record<string, { count: number; revenue: number }> = {};
  for (const b of bookings) {
    if (!packageMap[b.package]) {
      packageMap[b.package] = { count: 0, revenue: 0 };
    }
    packageMap[b.package].count += 1;
    if (b.payment_status === "paid") {
      packageMap[b.package].revenue += parseFloat(String(b.total_price));
    }
  }

  const packagesBreakdown = Object.entries(packageMap).map(([pkg, data]) => ({
    package: pkg,
    count: data.count,
    revenue: data.revenue,
  }));

  res.json({
    total_bookings: totalBookings,
    total_revenue: totalRevenue,
    pending_bookings: pendingBookings,
    paid_bookings: paidBookings,
    packages_breakdown: packagesBreakdown,
  });
});

router.get("/", async (req, res) => {
  const bookings = await db.select().from(bookingsTable).orderBy(sql`${bookingsTable.created_at} DESC`);
  res.json(bookings.map(formatBooking));
});

router.get("/:id", async (req, res) => {
  const parsed = GetBookingParams.safeParse({ id: Number(req.params.id) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid booking ID" });
    return;
  }

  const [booking] = await db
    .select()
    .from(bookingsTable)
    .where(eq(bookingsTable.id, parsed.data.id));

  if (!booking) {
    res.status(404).json({ error: "Booking not found" });
    return;
  }

  res.json(formatBooking(booking));
});

function formatBooking(booking: typeof bookingsTable.$inferSelect) {
  return {
    ...booking,
    total_price: parseFloat(String(booking.total_price)),
    add_ons: booking.add_ons ?? [],
    payment_intent_id: booking.payment_intent_id ?? null,
    created_at: booking.created_at.toISOString(),
    appointment_date: String(booking.appointment_date),
  };
}

export default router;
