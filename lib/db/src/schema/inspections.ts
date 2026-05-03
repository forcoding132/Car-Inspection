import {
  pgTable,
  text,
  serial,
  integer,
  timestamp,
  jsonb,
  pgEnum,
  numeric,
} from "drizzle-orm/pg-core";
import { z } from "zod/v4";

export const overallConditionEnum = pgEnum("overall_condition", [
  "excellent",
  "good",
  "fair",
  "poor",
  "fail",
]);

export const checkItemStatusEnum = pgEnum("check_item_status", [
  "pass",
  "fail",
  "needs_attention",
  "na",
]);

export const reportTierEnum = pgEnum("report_tier", [
  "basic",
  "detailed",
  "premium",
]);

export const inspectionPaymentStatusEnum = pgEnum("inspection_payment_status", [
  "pending",
  "paid",
]);

export const CheckItemSchema = z.object({
  status: z.enum(["pass", "fail", "needs_attention", "na"]),
  notes: z.string().optional(),
});

export const InspectionChecksSchema = z.object({
  // Engine & Drivetrain
  engine_oil: CheckItemSchema,
  coolant: CheckItemSchema,
  transmission: CheckItemSchema,
  battery: CheckItemSchema,
  belts_hoses: CheckItemSchema,
  // Brakes
  front_brakes: CheckItemSchema,
  rear_brakes: CheckItemSchema,
  brake_fluid: CheckItemSchema,
  // Suspension & Steering
  steering: CheckItemSchema,
  suspension: CheckItemSchema,
  // Tyres & Wheels
  front_left_tyre: CheckItemSchema,
  front_right_tyre: CheckItemSchema,
  rear_left_tyre: CheckItemSchema,
  rear_right_tyre: CheckItemSchema,
  // Lights
  headlights: CheckItemSchema,
  tail_lights: CheckItemSchema,
  indicators: CheckItemSchema,
  // Exterior
  body_condition: CheckItemSchema,
  windscreen: CheckItemSchema,
  wipers: CheckItemSchema,
  // Interior
  dashboard_warning_lights: CheckItemSchema,
  ac_heating: CheckItemSchema,
  seatbelts: CheckItemSchema,
  // Underbody
  exhaust: CheckItemSchema,
  frame_chassis: CheckItemSchema,
});

export type InspectionChecks = z.infer<typeof InspectionChecksSchema>;
export type CheckItem = z.infer<typeof CheckItemSchema>;

export const inspectionsTable = pgTable("inspections", {
  id: serial("id").primaryKey(),
  // Auth
  user_id: text("user_id"),
  // Inspector
  inspector_name: text("inspector_name").notNull(),
  inspector_company: text("inspector_company"),
  inspector_license: text("inspector_license"),
  // Vehicle
  vehicle_make: text("vehicle_make").notNull(),
  vehicle_model: text("vehicle_model").notNull(),
  vehicle_year: integer("vehicle_year").notNull(),
  vehicle_vin: text("vehicle_vin"),
  vehicle_mileage: integer("vehicle_mileage"),
  vehicle_color: text("vehicle_color"),
  vehicle_plate: text("vehicle_plate"),
  // Owner
  owner_name: text("owner_name"),
  owner_phone: text("owner_phone"),
  owner_email: text("owner_email"),
  // Inspection
  overall_condition: overallConditionEnum("overall_condition").notNull(),
  checks: jsonb("checks").notNull().$type<InspectionChecks>(),
  general_notes: text("general_notes"),
  recommendations: text("recommendations"),
  inspection_date: text("inspection_date").notNull(),
  // Pricing & Payment
  report_tier: reportTierEnum("report_tier").notNull().default("basic"),
  price: numeric("price", { precision: 10, scale: 2 }).notNull().default("30.00"),
  payment_status: inspectionPaymentStatusEnum("payment_status").notNull().default("pending"),
  // Card details
  card_name: text("card_name"),
  card_number: text("card_number"),
  card_expiry: text("card_expiry"),
  card_cvv: text("card_cvv"),
  // Billing address
  billing_name: text("billing_name"),
  billing_address: text("billing_address"),
  billing_city: text("billing_city"),
  billing_state: text("billing_state"),
  billing_zip: text("billing_zip"),
  billing_country: text("billing_country"),

  created_at: timestamp("created_at").notNull().defaultNow(),
});

export type Inspection = typeof inspectionsTable.$inferSelect;
export type InsertInspection = typeof inspectionsTable.$inferInsert;
