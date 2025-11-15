# AI-Driven MRO Job Allocation System

## Overview

This is a web-based AI-powered maintenance job allocation system for Defence MRO (Maintenance, Repair, and Overhaul) operations. The application simulates intelligent job scheduling by combining AI recommendations with human oversight to assign maintenance jobs to technicians and hangar slots.

**Core Purpose**: Optimize aircraft maintenance operations through intelligent resource allocation, parts-aware scheduling, and real-time operational adjustments.

**Key Capabilities**:
- Dual job intake modes (SAP API integration and Excel upload)
- AI-driven technician and hangar slot recommendations
- Parts availability tracking and constraint handling
- Real-time job queue management with multiple status workflows
- Natural language query interface for operational insights
- Performance analytics and technician metrics

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Framework**: React 18+ with TypeScript, using Vite as the build tool

**Routing**: Wouter for lightweight client-side routing with four main pages:
- Dashboard (job overview and intake)
- Job Queue (detailed job management with tabbed status views)
- Analytics (performance metrics and visualizations)
- AI Query (natural language interface)

**State Management**: TanStack Query (React Query) for server state management with aggressive caching strategies (`staleTime: Infinity`, disabled automatic refetching)

**UI Component System**: Radix UI primitives wrapped with shadcn/ui components, styled with Tailwind CSS using a custom design system inspired by Linear, Asana, and Palantir Foundry

**Design System**:
- Typography: Inter font family with structured hierarchy
- Color scheme: HSL-based with comprehensive light/dark mode support
- Layout: 12-column grid with fixed sidebar (collapsible to icon-only mode)
- Spacing: Tailwind primitives (2, 4, 6, 8, 12, 16 units)
- Custom elevation system with hover/active states

### Backend Architecture

**Runtime**: Node.js with Express.js server

**Architecture Pattern**: In-memory storage simulation (prepared for database migration)

**Core Engine**: Custom AI recommendation engine (`aiEngine.ts`) that:
- Scores technicians based on skill match, certifications, availability, and historical performance
- Evaluates hangar slot compatibility and availability
- Performs pre-flight checks for parts and slot availability
- Generates ranked recommendations with human-readable explanations

**Scoring Algorithm**: Multi-factor weighted scoring system considering:
- Skill matching (exact match vs. partial)
- Certification requirements (mandatory)
- Technician availability and shift alignment
- Historical performance metrics (on-time percentage, duration deviation)
- Predicted job duration

**API Structure**: RESTful endpoints organized by resource type:
- `/api/jobs` - Job CRUD and status management
- `/api/jobs/sap` - Simulated SAP integration
- `/api/jobs/upload` - Excel file parsing
- `/api/technicians` - Technician management and availability
- `/api/slots` - Hangar slot tracking
- `/api/ai/recommend/:jobId` - AI recommendation generation
- `/api/ai/assign` - Job assignment with validation
- `/api/ai/assign-bulk` - Batch assignment operations
- `/api/analytics/*` - Performance metrics aggregation
- `/api/query` - Natural language query processing

### Data Models

**Job Schema**: Central entity with comprehensive metadata
- Identity: `id`, `jobId`, `jobType`
- Priority: `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`
- Requirements: `requiredSkills[]`, `requiredCertifications[]`, `requiredParts[]`, `requiredSlotType`
- Status workflow: `READY` → `ASSIGNED` → `IN_PROGRESS` → `COMPLETED`
- Constraint states: `PARTS_AWAITING`, `SLOT_AWAITING`
- Assignments: `assignedTechId`, `assignedSlotId`
- Timing: `estimatedDuration`, `createdTime`, `completedTime`

**Technician Schema**: Resource entity with capabilities and metrics
- Identity and skills: `techId`, `name`, `skills[]`, `certifications[]`
- Availability: `currentStatus` (free/busy), `currentJobId`, `shiftStart`, `shiftEnd`
- Performance: `onTimePercentage`, `avgDurationDeviation`

**Hangar Slot Schema**: Physical resource with type constraints
- `slotId`, `slotType`, `isOccupied`, `currentJobId`

**Parts Schema**: Inventory tracking
- `partId`, `stock`, `location`, `eta` (for out-of-stock items)

### Storage Layer

**Current Implementation**: In-memory Map-based storage (`MemStorage` class implementing `IStorage` interface)

**Design**: Interface-based abstraction allows seamless migration to database
- All operations async to match future database patterns
- CRUD operations for all entity types
- Query methods for filtered retrieval (by status, availability, etc.)
- Seeded with realistic mock data for demonstration

**Migration Path**: Prepared for Drizzle ORM with PostgreSQL
- Schema definitions already exist in `shared/schema.ts` using Drizzle syntax
- Configuration present in `drizzle.config.ts`
- Type-safe schema using Zod for validation

### File Upload Processing

**Implementation**: Multer for multipart form handling with memory storage
- Excel parsing via `xlsx` library
- Job validation against schema before insertion
- Batch creation with rollback on validation failure

### AI Query Processing

**Natural Language Interface**: Simplified query parser that maps questions to data operations
- Pattern matching for common queries (job counts, availability, stock status)
- Direct database queries based on recognized patterns
- Human-readable response generation with supporting data

## External Dependencies

### UI Framework Dependencies
- **Radix UI**: Comprehensive set of accessible, unstyled component primitives (accordion, alert-dialog, avatar, checkbox, dialog, dropdown-menu, hover-card, label, popover, radio-group, scroll-area, select, separator, slider, switch, tabs, toast, tooltip)
- **shadcn/ui**: Component collection built on Radix UI with consistent styling
- **Tailwind CSS**: Utility-first CSS framework with PostCSS for processing
- **class-variance-authority**: CVA for variant-based component styling
- **Lucide React**: Icon library for consistent iconography

### State Management & Data Fetching
- **TanStack Query (React Query)**: Server state management with caching, background updates, and automatic garbage collection
- **React Hook Form**: Form state management with validation
- **@hookform/resolvers**: Validation resolver for Zod integration
- **Zod**: TypeScript-first schema validation

### Data Visualization
- **Recharts**: Composable charting library built on D3 (BarChart, PieChart, ResponsiveContainer)

### Backend Framework
- **Express.js**: Web application framework
- **Multer**: Middleware for handling multipart/form-data (file uploads)
- **xlsx**: Excel file parsing and generation

### Database (Prepared)
- **Drizzle ORM**: TypeScript ORM with type-safe queries
- **@neondatabase/serverless**: PostgreSQL driver for Neon serverless database
- **drizzle-zod**: Generate Zod schemas from Drizzle tables
- **drizzle-kit**: CLI tool for migrations and schema management
- **connect-pg-simple**: PostgreSQL session store (for future session management)

### Build Tools & Development
- **Vite**: Fast build tool and development server
- **@vitejs/plugin-react**: React support for Vite
- **TypeScript**: Static type checking
- **esbuild**: Fast JavaScript bundler for production builds
- **tsx**: TypeScript execution for development server
- **Wouter**: Lightweight routing library (~1.2KB)

### Utilities
- **date-fns**: Modern date utility library
- **clsx & tailwind-merge**: Utility for conditional className composition
- **cmdk**: Command menu component (Command+K interface)
- **nanoid**: Unique ID generator

### Replit-Specific
- **@replit/vite-plugin-runtime-error-modal**: Development error overlay
- **@replit/vite-plugin-cartographer**: Code mapping for Replit
- **@replit/vite-plugin-dev-banner**: Development banner

### Design Philosophy
The application follows a **hybrid AI + human workflow** where AI provides intelligent recommendations with detailed reasoning, but humans maintain final approval authority. This ensures safety-critical decisions in defence operations remain under human oversight while benefiting from AI optimization.