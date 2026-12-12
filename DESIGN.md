# B2B Sales Workbench (业务员专属工作台) - Design Specification

## Overview
A desktop-first, highly efficient B2B sales workbench designed specifically for sales reps managing high-value, long-cycle business opportunities. It combines customer records (Name, Company, Phone, Email, Products, Tier, Stage), action-oriented follow-up timelines, task/to-do scheduling, overdue/dormant client alerts (>7 days), quick sales toolkit, and one-click Excel data export.

## Target User & Core Workflows
- **User**: B2B Sales Representatives & Account Managers.
- **Key Needs**:
  1. Know who to contact today and what to pitch immediately upon login.
  2. Deep relationship & opportunity tracking (Name, Company, Contact, Product Needs, Tier A/B/C/S, Stage).
  3. Actionable todo list linked directly with customer accounts.
  4. Auto-warning for clients without contact for over 7 days to prevent lost deals.
  5. One-click Excel export for weekly reports and offline data backup.
  6. Quick sales scripts copy and calculation tools.

## Visual Design & Architecture
- **Palette**: Calm, high-contrast B2B desktop enterprise style (Slate / Navy Blue primary, Emerald for closed deals, Amber for follow-ups, Rose for urgent/dormant warnings).
- **Layout**:
  - Top Navigation: Quick search, key metrics badge (Today's tasks, Follow-up queue, Dormant alert), New Client button, Export Excel button.
  - Main Body: Tabbed / Multi-column view for Dashboard Overview, Client Master List, Task Board, Dormant Alert Center, and Sales Toolkit.
  - Interaction: Modal for adding/editing clients and tasks; Drawer for customer details and timeline logging.
