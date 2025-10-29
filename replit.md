# ExecutiveAI Pro - Replit Project Documentation

## Overview
ExecutiveAI Pro is a full-stack SaaS platform designed for comprehensive business management, offering AI-powered features. It includes an executive dashboard, Google Calendar integration, a Notion-style workspace, billing integration, and biometric authentication. The platform is production-ready and optimized for Replit deployment, aiming to provide a robust, all-in-one business management solution with significant market potential.

## User Preferences
- I prefer simple language
- I like functional programming
- I want iterative development
- Ask before making major changes
- I prefer detailed explanations
- Do not make changes to the folder Z
- Do not make changes to the file Y

## System Architecture
The application is built with a modern tech stack, featuring a React 18, TypeScript, Vite, Tailwind CSS, Radix UI, React Query, and Wouter frontend with PWA support. The backend is an Express.js and TypeScript API, utilizing PostgreSQL with Drizzle ORM, JWT authentication, multi-tenancy, background job queues, and robust security middleware. The system supports a unified multi-channel notification service (Push, Email, WhatsApp) with intelligent channel selection. UI/UX emphasizes a premium theme with glassmorphism, golden accents, and a customizable color scheme selector. The project structure separates frontend, backend, and shared code for modularity.

**Core Features:**
- Executive Dashboard for real-time business metrics.
- Client Management (CRM).
- Google Calendar synchronization with manual event creation.
- Notion-style Workspace with pages and databases.
- **Formulário Platform** - Complete form builder with WhatsApp integration.
- Billing with Pluggy.ai integration.
- JWT and optional biometric authentication.
- PWA with offline capabilities and Web Push notifications.
- Unified multi-channel notification system.
- Customizable color scheme selector.

**Technical Implementations:**
- Background job queues for async processing (emails, analytics, notifications, data-processing).
- Rate limiting on API endpoints.
- Multi-tenant architecture.
- Automatic monitoring and limit tracking.
- Redis caching (with in-memory fallback).
- Standardized desktop page headers.
- Modular platform architecture with dedicated modules in `src/modules/`.

**UI/UX Decisions:**
- Premium theme with glassmorphism and golden accents.
- Customizable color scheme selector for personalization.
- Consistent desktop page headers.

**Platform Modules:**
- **Executive Dashboard** (`src/platforms/`) - Main business intelligence platform.
- **Formulário Platform** (`src/modules/formulario/`) - Complete form builder, integrated via `/formulario` route, using React Router for main routing and Wouter internally.
- **WhatsApp Platform** (October 2025) - Independent WhatsApp management platform:
  - Migrated from `/formulario/whatsapp` to `/whatsapp` as standalone feature
  - Independent navigation button in main header (MessageCircle icon)
  - Routes: `/whatsapp` (conversations dashboard), `/whatsapp/settings` (Evolution API configuration)
  - Preserves 100% of WhatsApp functionality and UI
  - Uses `WhatsAppContainer` component with `SupabaseConfigProvider` wrapper
  - Code located in `src/modules/formulario/whatsapp/` (shared with Formulário module)

## External Dependencies
- **Pluggy.ai:** Open Banking integration.
- **Supabase:** Workspace storage.
- **Google Calendar API:** Calendar integration.
- **Evolution API:** WhatsApp Business integration.
- **N8N:** Automation workflows.
- **Sentry:** Error monitoring.
- **Resend:** Email service.
- **PostgreSQL:** Primary database.