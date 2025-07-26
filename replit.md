# The Evening Trash - Service Management Application

## Overview

This is a full-stack web application for "The Evening Trash," a trash collection service that manages customers, employees, routes, and payments. The application is built with a modern React frontend and Express.js backend, featuring role-based authentication through Replit Auth, Stripe payment integration, and comprehensive business management tools.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite for fast development and optimized production builds
- **UI Library**: Shadcn/ui components built on Radix UI primitives
- **Styling**: Tailwind CSS with custom design tokens and dark mode support
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for client-side routing
- **Forms**: React Hook Form with Zod validation

### Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ESM modules
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **Authentication**: Replit Auth with OpenID Connect for secure user authentication
- **Session Management**: Express sessions with PostgreSQL session store
- **Payment Processing**: Stripe integration for subscription management

### Database Design
The application uses a multi-table PostgreSQL schema designed around role-based access:
- **Users**: Core user information with role-based permissions (customer, employee, admin)
- **Customers**: Extended customer data including addresses and subscription preferences
- **Employees**: Employee-specific information including tax details and banking information
- **Routes**: Delivery route management with assignments
- **Payments**: Transaction tracking and payment history
- **W9 Forms**: Tax form management for contractors
- **Sessions**: Secure session storage for authentication

## Key Components

### Authentication System
The application implements Replit's OpenID Connect authentication with role-based access control. Users are automatically redirected based on their role (customer, employee, admin) to appropriate dashboards with tailored functionality.

### Role-Based Dashboards
- **Customer Dashboard**: Subscription management, payment history, pickup scheduling
- **Employee Dashboard**: Route assignments, earnings tracking, tax document management
- **Admin Dashboard**: System overview, user management, route optimization, financial reporting

### Payment Integration
Stripe handles all payment processing including:
- Subscription creation and management
- Payment method storage
- Automatic billing cycles
- Payment history tracking
- Invoice generation

### Form Management
Comprehensive form system using React Hook Form and Zod validation for:
- Customer registration with address validation
- Employee onboarding with tax information
- W9 form collection for contractors
- Banking information for payroll

## Data Flow

### Authentication Flow
1. User accesses the application
2. Replit Auth handles OAuth flow
3. User session is created and stored in PostgreSQL
4. Role-based routing directs users to appropriate dashboards
5. API requests include session authentication

### Subscription Flow
1. Customer registers through signup form
2. Stripe customer is created
3. Payment method is collected
4. Subscription is activated
5. Customer gains access to service dashboard

### Service Delivery Flow
1. Admin creates and assigns routes
2. Employees receive route assignments
3. Customers can track pickup status
4. Payments are processed automatically
5. Reports are generated for all stakeholders

## External Dependencies

### Payment Processing
- **Stripe**: Handles all payment processing, subscription management, and customer billing
- **Stripe Elements**: Provides secure payment form components

### Database and Hosting
- **Neon Database**: PostgreSQL hosting with connection pooling
- **Replit**: Development environment and authentication provider

### UI and Styling
- **Radix UI**: Accessible component primitives
- **Tailwind CSS**: Utility-first styling framework
- **Lucide React**: Icon library for consistent iconography

### Development Tools
- **Vite**: Fast build tool with hot module replacement
- **TypeScript**: Type safety across the entire application
- **Drizzle Kit**: Database migration and schema management

## Deployment Strategy

### Development Environment
- **Replit Integration**: Seamless development with Replit's cloud IDE
- **Hot Reloading**: Vite provides instant feedback during development
- **Type Checking**: Continuous TypeScript validation

### Production Build
- **Frontend**: Vite builds optimized static assets served from Express
- **Backend**: ESBuild bundles the Node.js server for production deployment
- **Database Migrations**: Drizzle Kit manages schema changes automatically

### Environment Configuration
The application requires several environment variables:
- `DATABASE_URL`: PostgreSQL connection string
- `STRIPE_SECRET_KEY`: Stripe API key for payment processing
- `VITE_STRIPE_PUBLIC_KEY`: Stripe publishable key for frontend
- `SESSION_SECRET`: Secure session encryption key
- `REPL_ID`: Replit authentication identifier
- `ISSUER_URL`: OpenID Connect issuer URL

### Scalability Considerations
- Database connection pooling for efficient resource usage
- Session storage in PostgreSQL for horizontal scaling
- Stateless server design allows for load balancing
- CDN-ready static asset serving