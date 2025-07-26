import { sql } from 'drizzle-orm';
import {
  index,
  jsonb,
  pgTable,
  timestamp,
  varchar,
  text,
  decimal,
  boolean,
  integer,
} from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";
import { relations } from "drizzle-orm";

// Session storage table (required for Replit Auth)
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table (required for Replit Auth)
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  role: varchar("role").notNull().default("customer"), // customer, employee, admin
  stripeCustomerId: varchar("stripe_customer_id"),
  stripeSubscriptionId: varchar("stripe_subscription_id"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Customer-specific information
export const customers = pgTable("customers", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  phone: varchar("phone"),
  streetAddress: text("street_address"),
  city: varchar("city"),
  state: varchar("state"),
  zipCode: varchar("zip_code"),
  subscriptionPlan: varchar("subscription_plan").notNull(), // auto-pay, manual-pay
  subscriptionStatus: varchar("subscription_status").notNull().default("active"), // active, paused, cancelled
  pickupDay: varchar("pickup_day"),
  pickupInstructions: text("pickup_instructions"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Employee-specific information
export const employees = pgTable("employees", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  phone: varchar("phone"),
  streetAddress: text("street_address"),
  city: varchar("city"),
  state: varchar("state"),
  zipCode: varchar("zip_code"),
  dateOfBirth: timestamp("date_of_birth"),
  ssn: varchar("ssn"), // encrypted
  w9Status: varchar("w9_status").notNull().default("pending"), // pending, submitted, approved
  bankingStatus: varchar("banking_status").notNull().default("pending"), // pending, setup, verified
  bankAccountNumber: varchar("bank_account_number"), // encrypted
  bankRoutingNumber: varchar("bank_routing_number"), // encrypted
  bankName: varchar("bank_name"),
  totalEarnings: decimal("total_earnings", { precision: 10, scale: 2 }).default("0.00"),
  routesCompleted: integer("routes_completed").default(0),
  rating: decimal("rating", { precision: 3, scale: 2 }).default("5.00"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Routes for pickup assignments
export const routes = pgTable("routes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: varchar("name").notNull(),
  employeeId: varchar("employee_id").references(() => employees.id),
  scheduledDate: timestamp("scheduled_date").notNull(),
  status: varchar("status").notNull().default("pending"), // pending, in-progress, completed, cancelled
  totalAddresses: integer("total_addresses").default(0),
  estimatedDuration: integer("estimated_duration"), // minutes
  earnings: decimal("earnings", { precision: 8, scale: 2 }).default("20.00"),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

// Route assignments (many-to-many between routes and customers)
export const routeAssignments = pgTable("route_assignments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  routeId: varchar("route_id").notNull().references(() => routes.id),
  customerId: varchar("customer_id").notNull().references(() => customers.id),
  pickupCompleted: boolean("pickup_completed").default(false),
  completedAt: timestamp("completed_at"),
  notes: text("notes"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Payment history
export const payments = pgTable("payments", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  customerId: varchar("customer_id").notNull().references(() => customers.id),
  stripePaymentIntentId: varchar("stripe_payment_intent_id"),
  amount: decimal("amount", { precision: 8, scale: 2 }).notNull(),
  tax: decimal("tax", { precision: 8, scale: 2 }).default("0.00"),
  status: varchar("status").notNull(), // pending, succeeded, failed, cancelled
  description: text("description"),
  paymentMethod: varchar("payment_method"),
  createdAt: timestamp("created_at").defaultNow(),
});

// W-9 forms
export const w9Forms = pgTable("w9_forms", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  employeeId: varchar("employee_id").notNull().references(() => employees.id),
  businessName: varchar("business_name"),
  businessType: varchar("business_type"), // individual, corporation, partnership, etc.
  taxClassification: varchar("tax_classification"),
  exemptPayeeCode: varchar("exempt_payee_code"),
  exemptFromFatca: boolean("exempt_from_fatca").default(false),
  addressLine1: text("address_line1"),
  addressLine2: text("address_line2"),
  city: varchar("city"),
  state: varchar("state"),
  zipCode: varchar("zip_code"),
  listAccountNumbers: text("list_account_numbers"),
  requestorName: varchar("requestor_name"),
  requestorAddress: text("requestor_address"),
  signature: text("signature"), // base64 encoded signature
  signedDate: timestamp("signed_date"),
  submittedAt: timestamp("submitted_at"),
  approvedAt: timestamp("approved_at"),
  createdAt: timestamp("created_at").defaultNow(),
});

// Relations
export const usersRelations = relations(users, ({ one }) => ({
  customer: one(customers, { fields: [users.id], references: [customers.userId] }),
  employee: one(employees, { fields: [users.id], references: [employees.userId] }),
}));

export const customersRelations = relations(customers, ({ one, many }) => ({
  user: one(users, { fields: [customers.userId], references: [users.id] }),
  payments: many(payments),
  routeAssignments: many(routeAssignments),
}));

export const employeesRelations = relations(employees, ({ one, many }) => ({
  user: one(users, { fields: [employees.userId], references: [users.id] }),
  routes: many(routes),
  w9Forms: many(w9Forms),
}));

export const routesRelations = relations(routes, ({ one, many }) => ({
  employee: one(employees, { fields: [routes.employeeId], references: [employees.id] }),
  assignments: many(routeAssignments),
}));

export const routeAssignmentsRelations = relations(routeAssignments, ({ one }) => ({
  route: one(routes, { fields: [routeAssignments.routeId], references: [routes.id] }),
  customer: one(customers, { fields: [routeAssignments.customerId], references: [customers.id] }),
}));

export const paymentsRelations = relations(payments, ({ one }) => ({
  customer: one(customers, { fields: [payments.customerId], references: [customers.id] }),
}));

export const w9FormsRelations = relations(w9Forms, ({ one }) => ({
  employee: one(employees, { fields: [w9Forms.employeeId], references: [employees.id] }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertCustomerSchema = createInsertSchema(customers).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertEmployeeSchema = createInsertSchema(employees).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRouteSchema = createInsertSchema(routes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export const insertRouteAssignmentSchema = createInsertSchema(routeAssignments).omit({
  id: true,
  createdAt: true,
});

export const insertPaymentSchema = createInsertSchema(payments).omit({
  id: true,
  createdAt: true,
});

export const insertW9FormSchema = createInsertSchema(w9Forms).omit({
  id: true,
  createdAt: true,
});

// Types
export type UpsertUser = typeof users.$inferInsert;
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = z.infer<typeof insertCustomerSchema>;

export type Employee = typeof employees.$inferSelect;
export type InsertEmployee = z.infer<typeof insertEmployeeSchema>;

export type Route = typeof routes.$inferSelect;
export type InsertRoute = z.infer<typeof insertRouteSchema>;

export type RouteAssignment = typeof routeAssignments.$inferSelect;
export type InsertRouteAssignment = z.infer<typeof insertRouteAssignmentSchema>;

export type Payment = typeof payments.$inferSelect;
export type InsertPayment = z.infer<typeof insertPaymentSchema>;

export type W9Form = typeof w9Forms.$inferSelect;
export type InsertW9Form = z.infer<typeof insertW9FormSchema>;
