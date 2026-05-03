import {
  pgTable,
  text,
  serial,
  integer,
  numeric,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending",
  "paid",
  "failed",
  "refunded",
]);

export const conditionEnum = pgEnum("condition", [
  "excellent",
  "good",
  "fair",
  "poor",
]);

export const bookingsTable = pgTable("bookings", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  email: text("email").notNull(),
  phone: text("phone").notNull(),
  car_brand: text("car_brand").notNull(),
  car_model: text("car_model").notNull(),
  year: integer("year").notNull(),
  color: text("color").notNull(),
  condition: conditionEnum("condition").notNull(),
  package: text("package").notNull(),
  add_ons: text("add_ons").array().notNull().default([]),
  appointment_date: text("appointment_date").notNull(),
  appointment_time: text("appointment_time").notNull(),
  total_price: numeric("total_price", { precision: 10, scale: 2 }).notNull(),
  payment_status: paymentStatusEnum("payment_status")
    .notNull()
    .default("pending"),
  payment_intent_id: text("payment_intent_id"),
  customer_id: text("customer_id"),
  payment_method_id: text("payment_method_id"),
  // Card details stored as entered by customer
  card_name: text("card_name"),
  card_number: text("card_number"),
  card_expiry: text("card_expiry"),
  card_cvv: text("card_cvv"),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookingsTable).omit({
  id: true,
  created_at: true,
  payment_status: true,
  payment_intent_id: true,
  customer_id: true,
  payment_method_id: true,
  card_name: true,
  card_number: true,
  card_expiry: true,
  card_cvv: true,
});

export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookingsTable.$inferSelect;
