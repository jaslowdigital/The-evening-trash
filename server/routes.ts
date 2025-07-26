import type { Express } from "express";
import { createServer, type Server } from "http";
import Stripe from "stripe";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertCustomerSchema, insertEmployeeSchema, insertW9FormSchema } from "@shared/schema";
import { z } from "zod";

// Make Stripe optional until keys are provided
let stripe: Stripe | null = null;
if (process.env.STRIPE_SECRET_KEY) {
  stripe = new Stripe(process.env.STRIPE_SECRET_KEY, {
    apiVersion: "2024-06-20",
  });
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Auth middleware
  await setupAuth(app);

  // Auth routes
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get role-specific data
      let roleData = null;
      if (user.role === 'customer') {
        roleData = await storage.getCustomer(userId);
      } else if (user.role === 'employee') {
        roleData = await storage.getEmployee(userId);
      }

      res.json({ ...user, roleData });
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // Customer registration
  app.post('/api/customers/register', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const customerData = insertCustomerSchema.parse({ ...req.body, userId });

      // Update user role
      await storage.upsertUser({
        id: userId,
        email: req.user.claims.email,
        firstName: req.user.claims.first_name,
        lastName: req.user.claims.last_name,
        profileImageUrl: req.user.claims.profile_image_url,
        role: 'customer',
      });

      const customer = await storage.createCustomer(customerData);
      res.json(customer);
    } catch (error: any) {
      console.error("Error creating customer:", error);
      res.status(400).json({ message: error.message });
    }
  });

  // Employee registration
  app.post('/api/employees/register', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const employeeData = insertEmployeeSchema.parse({ ...req.body, userId });

      // Update user role
      await storage.upsertUser({
        id: userId,
        email: req.user.claims.email,
        firstName: req.user.claims.first_name,
        lastName: req.user.claims.last_name,
        profileImageUrl: req.user.claims.profile_image_url,
        role: 'employee',
      });

      const employee = await storage.createEmployee(employeeData);
      res.json(employee);
    } catch (error: any) {
      console.error("Error creating employee:", error);
      res.status(400).json({ message: error.message });
    }
  });

  // Subscription creation
  app.post('/api/subscriptions/create', isAuthenticated, async (req: any, res) => {
    try {
      if (!stripe) {
        return res.status(503).json({ 
          message: "Payment processing is not available. Stripe configuration is missing." 
        });
      }

      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const customer = await storage.getCustomer(userId);

      if (!user || !customer) {
        return res.status(404).json({ message: "Customer not found" });
      }

      if (user.stripeSubscriptionId) {
        const subscription = await stripe.subscriptions.retrieve(user.stripeSubscriptionId);
        const latestInvoice = subscription.latest_invoice;
        const clientSecret = typeof latestInvoice === 'object' && latestInvoice?.payment_intent 
          ? (typeof latestInvoice.payment_intent === 'object' ? latestInvoice.payment_intent.client_secret : null)
          : null;
        
        return res.json({
          subscriptionId: subscription.id,
          clientSecret,
        });
      }

      if (!user.email) {
        return res.status(400).json({ message: 'No user email on file' });
      }

      // Create Stripe customer
      let stripeCustomer;
      if (user.stripeCustomerId) {
        stripeCustomer = await stripe.customers.retrieve(user.stripeCustomerId);
      } else {
        stripeCustomer = await stripe.customers.create({
          email: user.email,
          name: `${user.firstName} ${user.lastName}`,
        });
        await storage.updateUserStripeInfo(userId, stripeCustomer.id);
      }

      // Determine price based on subscription plan
      const amount = customer.subscriptionPlan === 'auto-pay' ? 2000 : 2500; // $20 or $25 in cents
      
      // Create subscription
      const subscription = await stripe.subscriptions.create({
        customer: stripeCustomer.id,
        items: [{
          price_data: {
            currency: 'usd',
            product: {
              name: 'The Evening Trash - Door-to-Dumpster Service',
            },
            unit_amount: amount,
            recurring: {
              interval: 'month',
            },
          },
        }],
        payment_behavior: 'default_incomplete',
        expand: ['latest_invoice.payment_intent'],
      });

      await storage.updateUserStripeInfo(userId, stripeCustomer.id, subscription.id);

      const latestInvoice = subscription.latest_invoice;
      const clientSecret = typeof latestInvoice === 'object' && latestInvoice?.payment_intent 
        ? (typeof latestInvoice.payment_intent === 'object' ? latestInvoice.payment_intent.client_secret : null)
        : null;

      res.json({
        subscriptionId: subscription.id,
        clientSecret,
      });
    } catch (error: any) {
      console.error("Error creating subscription:", error);
      res.status(500).json({ message: error.message });
    }
  });

  // Get customer dashboard data
  app.get('/api/customers/dashboard', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const customer = await storage.getCustomer(userId);
      
      if (!customer) {
        return res.status(404).json({ message: "Customer not found" });
      }

      const payments = await storage.getCustomerPayments(customer.id);
      
      res.json({
        customer,
        payments,
        recentActivity: [], // Can be expanded later
      });
    } catch (error) {
      console.error("Error fetching customer dashboard:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  // Employee routes
  app.get('/api/employees/dashboard', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const employee = await storage.getEmployee(userId);
      
      if (!employee) {
        return res.status(404).json({ message: "Employee not found" });
      }

      const routes = await storage.getRoutesByEmployee(employee.id);
      const todaysRoutes = routes.filter(route => {
        const today = new Date();
        const routeDate = new Date(route.scheduledDate);
        return routeDate.toDateString() === today.toDateString();
      });

      res.json({
        employee,
        todaysRoutes,
        allRoutes: routes,
      });
    } catch (error) {
      console.error("Error fetching employee dashboard:", error);
      res.status(500).json({ message: "Failed to fetch dashboard data" });
    }
  });

  // W-9 form submission
  app.post('/api/employees/w9', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const employee = await storage.getEmployee(userId);
      
      if (!employee) {
        return res.status(404).json({ message: "Employee not found" });
      }

      const w9Data = insertW9FormSchema.parse({ ...req.body, employeeId: employee.id });
      const w9Form = await storage.createW9Form(w9Data);

      // Update employee W-9 status
      await storage.updateEmployee(employee.id, { w9Status: 'submitted' });

      res.json(w9Form);
    } catch (error: any) {
      console.error("Error submitting W-9:", error);
      res.status(400).json({ message: error.message });
    }
  });

  // Banking information update
  app.post('/api/employees/banking', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const employee = await storage.getEmployee(userId);
      
      if (!employee) {
        return res.status(404).json({ message: "Employee not found" });
      }

      const { bankName, bankAccountNumber, bankRoutingNumber } = req.body;
      
      await storage.updateEmployee(employee.id, {
        bankName,
        bankAccountNumber, // In production, encrypt this
        bankRoutingNumber, // In production, encrypt this
        bankingStatus: 'setup',
      });

      res.json({ message: "Banking information updated successfully" });
    } catch (error) {
      console.error("Error updating banking info:", error);
      res.status(500).json({ message: "Failed to update banking information" });
    }
  });

  // Admin routes
  app.get('/api/admin/stats', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const stats = await storage.getSystemStats();
      res.json(stats);
    } catch (error) {
      console.error("Error fetching admin stats:", error);
      res.status(500).json({ message: "Failed to fetch statistics" });
    }
  });

  app.get('/api/admin/customers', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const customers = await storage.getCustomers();
      res.json(customers);
    } catch (error) {
      console.error("Error fetching customers:", error);
      res.status(500).json({ message: "Failed to fetch customers" });
    }
  });

  app.get('/api/admin/employees', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const employees = await storage.getEmployees();
      res.json(employees);
    } catch (error) {
      console.error("Error fetching employees:", error);
      res.status(500).json({ message: "Failed to fetch employees" });
    }
  });

  app.get('/api/admin/routes', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const routes = await storage.getTodaysRoutes();
      res.json(routes);
    } catch (error) {
      console.error("Error fetching routes:", error);
      res.status(500).json({ message: "Failed to fetch routes" });
    }
  });

  // Create route (admin only)
  app.post('/api/admin/routes', isAuthenticated, async (req: any, res) => {
    try {
      const user = await storage.getUser(req.user.claims.sub);
      if (user?.role !== 'admin') {
        return res.status(403).json({ message: "Access denied" });
      }

      const { name, employeeId, scheduledDate, customerIds } = req.body;
      
      const route = await storage.createRoute({
        name,
        employeeId,
        scheduledDate: new Date(scheduledDate),
        totalAddresses: customerIds.length,
        estimatedDuration: customerIds.length * 5, // 5 minutes per address
      });

      // Create route assignments
      for (const customerId of customerIds) {
        await storage.createRouteAssignment({
          routeId: route.id,
          customerId,
        });
      }

      res.json(route);
    } catch (error: any) {
      console.error("Error creating route:", error);
      res.status(400).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
