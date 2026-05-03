import { drizzle } from "drizzle-orm/node-postgres";
import pg from "pg";
import { pgTable, text, serial, integer, timestamp, jsonb, pgEnum, numeric } from "drizzle-orm/pg-core";
import { eq, and, desc } from "drizzle-orm";

const { Pool } = pg;

export const overallConditionEnum = pgEnum("overall_condition", ["excellent", "good", "fair", "poor", "fail"]);
export const reportTierEnum = pgEnum("report_tier", ["basic", "detailed", "premium"]);
export const inspectionPaymentStatusEnum = pgEnum("inspection_payment_status", ["pending", "paid"]);

export const inspectionsTable = pgTable("inspections", {
  id: serial("id").primaryKey(),
  user_id: text("user_id"),
  inspector_name: text("inspector_name").notNull(),
  inspector_company: text("inspector_company"),
  inspector_license: text("inspector_license"),
  vehicle_make: text("vehicle_make").notNull(),
  vehicle_model: text("vehicle_model").notNull(),
  vehicle_year: integer("vehicle_year").notNull(),
  vehicle_vin: text("vehicle_vin"),
  vehicle_mileage: integer("vehicle_mileage"),
  vehicle_color: text("vehicle_color"),
  vehicle_plate: text("vehicle_plate"),
  owner_name: text("owner_name"),
  owner_phone: text("owner_phone"),
  owner_email: text("owner_email"),
  overall_condition: overallConditionEnum("overall_condition").notNull(),
  checks: jsonb("checks").notNull(),
  general_notes: text("general_notes"),
  recommendations: text("recommendations"),
  inspection_date: text("inspection_date").notNull(),
  report_tier: reportTierEnum("report_tier").notNull().default("basic"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull().default("30.00"),
  payment_status: inspectionPaymentStatusEnum("payment_status").notNull().default("pending"),
  card_name: text("card_name"),
  card_number: text("card_number"),
  card_expiry: text("card_expiry"),
  card_cvv: text("card_cvv"),
  billing_name: text("billing_name"),
  billing_address: text("billing_address"),
  billing_city: text("billing_city"),
  billing_state: text("billing_state"),
  billing_zip: text("billing_zip"),
  billing_country: text("billing_country"),
  created_at: timestamp("created_at").notNull().defaultNow(),
});

export function getDb() {
  const pool = new Pool({ connectionString: process.env.DATABASE_URL });
  const db = drizzle(pool);
  return { db, pool };
}

export { eq, and, desc };
