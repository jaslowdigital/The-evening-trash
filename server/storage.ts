import {
  users,
  customers,
  employees,
  routes,
  routeAssignments,
  payments,
  w9Forms,
  type User,
  type UpsertUser,
  type Customer,
  type InsertCustomer,
  type Employee,
  type InsertEmployee,
  type Route,
  type InsertRoute,
  type RouteAssignment,
  type InsertRouteAssignment,
  type Payment,
  type InsertPayment,
  type W9Form,
  type InsertW9Form,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, count, sum } from "drizzle-orm";

export interface IStorage {
  // User operations (required for Replit Auth)
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User>;

  // Customer operations
  getCustomer(userId: string): Promise<Customer | undefined>;
  getCustomerById(id: string): Promise<Customer | undefined>;
  createCustomer(customer: InsertCustomer): Promise<Customer>;
  updateCustomer(id: string, updates: Partial<InsertCustomer>): Promise<Customer>;
  getCustomers(limit?: number): Promise<Customer[]>;

  // Employee operations
  getEmployee(userId: string): Promise<Employee | undefined>;
  getEmployeeById(id: string): Promise<Employee | undefined>;
  createEmployee(employee: InsertEmployee): Promise<Employee>;
  updateEmployee(id: string, updates: Partial<InsertEmployee>): Promise<Employee>;
  getEmployees(limit?: number): Promise<Employee[]>;

  // Route operations
  getRoute(id: string): Promise<Route | undefined>;
  createRoute(route: InsertRoute): Promise<Route>;
  updateRoute(id: string, updates: Partial<InsertRoute>): Promise<Route>;
  getRoutesByEmployee(employeeId: string): Promise<Route[]>;
  getRoutesByDate(date: Date): Promise<Route[]>;
  getTodaysRoutes(): Promise<Route[]>;

  // Route assignment operations
  createRouteAssignment(assignment: InsertRouteAssignment): Promise<RouteAssignment>;
  getRouteAssignments(routeId: string): Promise<RouteAssignment[]>;
  updateRouteAssignment(id: string, updates: Partial<InsertRouteAssignment>): Promise<RouteAssignment>;

  // Payment operations
  createPayment(payment: InsertPayment): Promise<Payment>;
  getCustomerPayments(customerId: string, limit?: number): Promise<Payment[]>;
  getPaymentStats(): Promise<{ totalRevenue: number; monthlyRevenue: number }>;

  // W-9 Form operations
  createW9Form(form: InsertW9Form): Promise<W9Form>;
  getEmployeeW9Form(employeeId: string): Promise<W9Form | undefined>;
  updateW9Form(id: string, updates: Partial<InsertW9Form>): Promise<W9Form>;

  // Analytics
  getSystemStats(): Promise<{
    totalCustomers: number;
    activeCustomers: number;
    totalEmployees: number;
    totalPickups: number;
    monthlyRevenue: number;
  }>;
}

export class DatabaseStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async updateUserStripeInfo(userId: string, stripeCustomerId: string, stripeSubscriptionId?: string): Promise<User> {
    const [user] = await db
      .update(users)
      .set({
        stripeCustomerId,
        stripeSubscriptionId,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId))
      .returning();
    return user;
  }

  // Customer operations
  async getCustomer(userId: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.userId, userId));
    return customer;
  }

  async getCustomerById(id: string): Promise<Customer | undefined> {
    const [customer] = await db.select().from(customers).where(eq(customers.id, id));
    return customer;
  }

  async createCustomer(customer: InsertCustomer): Promise<Customer> {
    const [newCustomer] = await db.insert(customers).values(customer).returning();
    return newCustomer;
  }

  async updateCustomer(id: string, updates: Partial<InsertCustomer>): Promise<Customer> {
    const [customer] = await db
      .update(customers)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(customers.id, id))
      .returning();
    return customer;
  }

  async getCustomers(limit = 50): Promise<Customer[]> {
    return await db
      .select()
      .from(customers)
      .orderBy(desc(customers.createdAt))
      .limit(limit);
  }

  // Employee operations
  async getEmployee(userId: string): Promise<Employee | undefined> {
    const [employee] = await db.select().from(employees).where(eq(employees.userId, userId));
    return employee;
  }

  async getEmployeeById(id: string): Promise<Employee | undefined> {
    const [employee] = await db.select().from(employees).where(eq(employees.id, id));
    return employee;
  }

  async createEmployee(employee: InsertEmployee): Promise<Employee> {
    const [newEmployee] = await db.insert(employees).values(employee).returning();
    return newEmployee;
  }

  async updateEmployee(id: string, updates: Partial<InsertEmployee>): Promise<Employee> {
    const [employee] = await db
      .update(employees)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(employees.id, id))
      .returning();
    return employee;
  }

  async getEmployees(limit = 50): Promise<Employee[]> {
    return await db
      .select()
      .from(employees)
      .orderBy(desc(employees.createdAt))
      .limit(limit);
  }

  // Route operations
  async getRoute(id: string): Promise<Route | undefined> {
    const [route] = await db.select().from(routes).where(eq(routes.id, id));
    return route;
  }

  async createRoute(route: InsertRoute): Promise<Route> {
    const [newRoute] = await db.insert(routes).values(route).returning();
    return newRoute;
  }

  async updateRoute(id: string, updates: Partial<InsertRoute>): Promise<Route> {
    const [route] = await db
      .update(routes)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(routes.id, id))
      .returning();
    return route;
  }

  async getRoutesByEmployee(employeeId: string): Promise<Route[]> {
    return await db
      .select()
      .from(routes)
      .where(eq(routes.employeeId, employeeId))
      .orderBy(desc(routes.scheduledDate));
  }

  async getRoutesByDate(date: Date): Promise<Route[]> {
    const startOfDay = new Date(date);
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(date);
    endOfDay.setHours(23, 59, 59, 999);

    return await db
      .select()
      .from(routes)
      .where(
        and(
          eq(routes.scheduledDate, startOfDay),
        )
      )
      .orderBy(routes.createdAt);
  }

  async getTodaysRoutes(): Promise<Route[]> {
    return await this.getRoutesByDate(new Date());
  }

  // Route assignment operations
  async createRouteAssignment(assignment: InsertRouteAssignment): Promise<RouteAssignment> {
    const [newAssignment] = await db.insert(routeAssignments).values(assignment).returning();
    return newAssignment;
  }

  async getRouteAssignments(routeId: string): Promise<RouteAssignment[]> {
    return await db
      .select()
      .from(routeAssignments)
      .where(eq(routeAssignments.routeId, routeId))
      .orderBy(routeAssignments.createdAt);
  }

  async updateRouteAssignment(id: string, updates: Partial<InsertRouteAssignment>): Promise<RouteAssignment> {
    const [assignment] = await db
      .update(routeAssignments)
      .set(updates)
      .where(eq(routeAssignments.id, id))
      .returning();
    return assignment;
  }

  // Payment operations
  async createPayment(payment: InsertPayment): Promise<Payment> {
    const [newPayment] = await db.insert(payments).values(payment).returning();
    return newPayment;
  }

  async getCustomerPayments(customerId: string, limit = 10): Promise<Payment[]> {
    return await db
      .select()
      .from(payments)
      .where(eq(payments.customerId, customerId))
      .orderBy(desc(payments.createdAt))
      .limit(limit);
  }

  async getPaymentStats(): Promise<{ totalRevenue: number; monthlyRevenue: number }> {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [totalResult] = await db
      .select({ total: sum(payments.amount) })
      .from(payments)
      .where(eq(payments.status, "succeeded"));

    const [monthlyResult] = await db
      .select({ total: sum(payments.amount) })
      .from(payments)
      .where(
        and(
          eq(payments.status, "succeeded"),
        )
      );

    return {
      totalRevenue: Number(totalResult?.total || 0),
      monthlyRevenue: Number(monthlyResult?.total || 0),
    };
  }

  // W-9 Form operations
  async createW9Form(form: InsertW9Form): Promise<W9Form> {
    const [newForm] = await db.insert(w9Forms).values(form).returning();
    return newForm;
  }

  async getEmployeeW9Form(employeeId: string): Promise<W9Form | undefined> {
    const [form] = await db
      .select()
      .from(w9Forms)
      .where(eq(w9Forms.employeeId, employeeId))
      .orderBy(desc(w9Forms.createdAt));
    return form;
  }

  async updateW9Form(id: string, updates: Partial<InsertW9Form>): Promise<W9Form> {
    const [form] = await db
      .update(w9Forms)
      .set(updates)
      .where(eq(w9Forms.id, id))
      .returning();
    return form;
  }

  // Analytics
  async getSystemStats(): Promise<{
    totalCustomers: number;
    activeCustomers: number;
    totalEmployees: number;
    totalPickups: number;
    monthlyRevenue: number;
  }> {
    const [customerCount] = await db.select({ count: count() }).from(customers);
    const [activeCustomerCount] = await db
      .select({ count: count() })
      .from(customers)
      .where(eq(customers.subscriptionStatus, "active"));
    const [employeeCount] = await db.select({ count: count() }).from(employees);
    const [pickupCount] = await db.select({ count: count() }).from(routeAssignments);
    const paymentStats = await this.getPaymentStats();

    return {
      totalCustomers: customerCount.count,
      activeCustomers: activeCustomerCount.count,
      totalEmployees: employeeCount.count,
      totalPickups: pickupCount.count,
      monthlyRevenue: paymentStats.monthlyRevenue,
    };
  }
}

export const storage = new DatabaseStorage();
