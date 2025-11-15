# Design Guidelines: AI-Driven MRO Job Allocation System

## Design Approach

**Reference-Based Approach**: Drawing inspiration from modern operational tools like **Linear, Asana, and Notion** combined with enterprise systems like **Palantir Foundry** for data-heavy interfaces. This approach prioritizes:
- Clarity and efficiency for complex operational workflows
- Clean information hierarchy for data-dense displays
- Purposeful use of space without clutter
- Modern, professional aesthetic suitable for defence/enterprise context

## Core Design Elements

### A. Typography

**Font Family**: Inter (Google Fonts) for its excellent readability at all sizes and professional appearance

**Hierarchy**:
- Page Titles: text-2xl, font-semibold (Dashboard, Job Queue, Analytics)
- Section Headers: text-lg, font-semibold (Queue sections, Panel titles)
- Card Titles/Job IDs: text-base, font-medium
- Body Text: text-sm, font-normal (job descriptions, metadata)
- Labels/Meta: text-xs, font-medium, uppercase tracking-wide (status badges, timestamps)
- Data/Numbers: text-sm, font-mono (job IDs, durations, scores)

### B. Layout System

**Spacing Primitives**: Use Tailwind units of **2, 4, 6, 8, 12, 16** (e.g., p-4, gap-6, space-y-8)

**Grid Structure**:
- Main application: Fixed sidebar (64px icons-only or 240px expanded) + fluid content area
- Dashboard: 12-column grid with card-based layout
- Job queues: Full-width table/list views with consistent row heights (h-16 to h-20)
- Analytics: Responsive grid (grid-cols-1 md:grid-cols-2 lg:grid-cols-3) for chart cards

**Container Widths**:
- Main content: max-w-7xl with px-6 to px-8
- Modals/Panels: max-w-2xl to max-w-4xl depending on complexity
- Forms: max-w-lg for focused input areas

### C. Component Library

#### Navigation
- **Sidebar**: Vertical navigation with icon-first design, collapsible to icon-only mode
- **Top Bar**: Breadcrumb navigation + user profile + notification bell + action buttons
- **Tabs**: Underline style with active indicator for Queue/Analytics sections

#### Data Display

**Job Cards/Rows**:
- Compact list view with key metadata visible (Job ID, Type, Priority, Status)
- Expandable accordion for full details
- Right-aligned action buttons (View AI Recommendation, Assign, etc.)
- Status badges with pill shape (rounded-full, px-3, py-1, text-xs)

**Tables**:
- Sticky header rows
- Alternating row treatment for readability
- Sortable column headers with hover states
- Row height: h-16 with py-4 for comfortable click targets

**Queue Panels**:
- Three-column layout for different queues (Ready, Parts-Awaiting, Slot-Awaiting)
- Drag-and-drop visual affordance (subtle border treatment on hover)
- Count badges on queue headers

#### AI Recommendation Panel

**Modal/Slide-over**: Full-height slide-over panel from right (w-96 to max-w-2xl)

**Structure**:
- Header: Job details summary with close button
- Top 3 Technician Cards: Ranked list with clear visual hierarchy
  - Tech name + photo placeholder (rounded-full, w-12, h-12)
  - Suitability score (large, prominent percentage with text-2xl, font-bold)
  - Skill match indicators (chip/badge list with gap-2)
  - Explainability reasons (bulleted list, text-sm, space-y-1)
- Hangar Slot Recommendation: Similar card treatment
- Action Buttons: Sticky footer with Approve (primary), Override, Reject, Recompute options

#### Real-Time Event Popups

**Toast/Alert System**: 
- Bottom-right corner positioning
- Slide-in animation
- Event icon + title + AI suggestion summary
- Quick action buttons (Approve/Dismiss)
- Auto-dismiss after 10s unless interacted with

#### Analytics & Charts

**Chart Cards**:
- Consistent card wrapper with shadow-sm, rounded-lg, p-6
- Chart title + time period selector in card header
- Chart area with appropriate padding
- Use Recharts library for visualizations (bar, line, area, pie)

**Heatmap**: 
- Grid layout for slot utilization over time
- Cell-based design with consistent sizing (w-12, h-12)

**Natural Language Query**:
- Prominent search bar (h-12) with command-palette styling
- Search icon + placeholder text "Ask anything about your jobs..."
- Results displayed in structured cards below

#### Forms & Inputs

**File Upload**:
- Drag-and-drop zone with dashed border
- Upload icon + "Drop Excel file or click to browse"
- File preview after selection with remove option

**Action Buttons**:
- Primary: Solid treatment for main actions (Approve, Assign, Fetch Jobs)
- Secondary: Outlined treatment for alternative actions
- Danger: For reject/cancel actions
- Height: h-10 to h-12 with px-4 to px-6

**Form Fields**:
- Label above input (text-sm, font-medium, mb-2)
- Input height: h-10 with px-3
- Helper text below (text-xs)
- Error states with inline messaging

#### Status Indicators

**Priority Levels**: Badge treatment with distinct visual weight
- Critical: Solid badge
- High: Outlined badge with bold border
- Medium: Outlined badge
- Low: Subtle outlined badge

**Job Status**: Pill badges with icons
- Ready: Checkmark icon
- Parts-Awaiting: Clock icon
- Assigned: User icon
- Completed: Success checkmark

### D. Animations

**Minimal, purposeful animations only**:
- Modal/panel enter: Slide-in from right (duration-300)
- Toast notifications: Slide-up from bottom (duration-200)
- Accordion expand: Smooth height transition (duration-200)
- No decorative animations, page transitions, or scroll effects

## Images

**No hero images** - This is an operational dashboard application.

**User/Technician Photos**: Small circular avatars (w-10, h-10 to w-12, h-12) in:
- AI recommendation panels
- Assigned jobs list
- Technician performance rankings

**Icons Only**: All other visual elements use icon libraries (Heroicons recommended) for:
- Navigation menu items
- Job status indicators  
- Action buttons
- Alert/notification types

## Key Design Principles

1. **Information Density**: Make efficient use of space to display critical operational data without overwhelming users
2. **Scanability**: Clear visual hierarchy allows supervisors to quickly assess queues and make decisions
3. **Action-Oriented**: Primary actions always visible and accessible within 1-2 clicks
4. **Contextual Clarity**: AI explanations are always visible alongside recommendations
5. **Consistent Patterns**: Repeated interaction patterns across all queues and panels reduce cognitive load