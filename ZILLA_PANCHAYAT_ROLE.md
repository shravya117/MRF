# Zilla Panchayat Role Implementation

## Overview
The new Zilla Panchayat role provides district-level dashboard and administration capabilities with taluk management, user creation, and aggregated district metrics.

---

## Database Schema

### Core Tables

#### 1. **zps** - Zilla Panchayat Setup
```sql
create table zps (
  id text primary key,
  zp_name text not null,
  contact text,
  is_complete boolean default false,
  created_at timestamptz default now()
);
```
Stores one-time ZP setup information with name and contact details.

#### 2. **taluks** - Administrative Zones
```sql
create table taluks (
  id text primary key,
  zp_id text,
  taluk_name text not null,
  contact text,
  households integer default 0,
  shops integer default 0,
  institutions integer default 0,
  swm_sheds integer default 0,
  vehicles_count integer default 0,
  created_at timestamptz default now()
);
```
Created by ZP admin. Tracks taluk info and infrastructure counts:
- **households**: Total households (target for coverage)
- **shops**: Commercial establishments
- **institutions**: Government offices & institutions  
- **swm_sheds**: SWM (Solid Waste Management) infrastructure
- **vehicles_count**: Waste collection vehicle count

#### 3. **gps** - Grama Panchayat
```sql
create table gps (
  id text primary key,
  taluk_id text,
  taluk_name text,
  gp_name text not null,
  households integer,
  shops integer,
  institutions integer,
  pdo_contact text,
  is_complete boolean,
  created_at timestamptz
);
```
Created under taluk. Tracks GP household/business counts.

#### 4. **mrfs** - Material Recovery Facility
```sql
create table mrfs (
  id text primary key,
  taluk_id text,
  zp_id text,
  mrf_name text not null,
  operator_name text,
  manpower integer,
  contact text,
  is_complete boolean,
  created_at timestamptz
);
```
Created under taluk. Tracks MRF operator and manpower.

#### 5. **daily_waste_entries** - GP Waste Collection
```sql
create table daily_waste_entries (
  id text primary key,
  gp_id text not null,
  date date,
  households_covered integer default 0,
  shops_covered integer default 0,
  wet_waste numeric,
  dry_waste numeric,
  sanitary_waste numeric,
  stored_waste numeric,
  dispatched_waste numeric,
  created_at timestamptz
);
```
Daily waste data reported by GP and MRF.

#### 6. **financial_entries** - MRF Financial Metrics
```sql
create table financial_entries (
  id text primary key,
  mrf_id text not null,
  date date,
  plastic_sold numeric,
  plastic_revenue numeric,
  rdf numeric,
  rdf_revenue numeric,
  road_usage numeric,
  road_usage_revenue numeric,
  other_waste numeric,
  other_revenue numeric,
  total_revenue numeric,
  expenses numeric,
  profit_loss numeric,
  created_at timestamptz
);
```
Tracks revenue from plastic recycling, RDF, road construction material, etc.

#### 7. **gp_mrf_mappings** - Zone Assignments
```sql
create table gp_mrf_mappings (
  id text primary key,
  gp_id text,
  gp_name text,
  mrf_id text,
  mrf_name text,
  created_at timestamptz
);
```
Maps each GP to an MRF for waste collection responsibility.

#### 8. **waste_requests** - GP Pickup Requests
```sql
create table waste_requests (
  id text primary key,
  gp_id text,
  gp_name text,
  mrf_id text,
  quantity numeric,
  status text,
  scheduled_date date,
  scheduled_time text,
  vehicle_id text,
  created_at timestamptz
);
```

#### 9. **waste_received** - MRF Intake Log
```sql
create table waste_received (
  id text primary key,
  mrf_id text,
  request_id text,
  gp_id text,
  gp_name text,
  weighbridge_weight numeric,
  received_date date,
  created_at timestamptz
);
```

#### 10. **supervisors** - Staff Management
```sql
create table supervisors (
  id text primary key,
  name text,
  contact text,
  gp_id text,
  mrf_id text,
  created_at timestamptz
);
```

#### 11. **swm_sheds** - Infrastructure
```sql
create table swm_sheds (
  id text primary key,
  taluk_id text,
  location text,
  capacity numeric,
  created_at timestamptz
);
```

---

## Backend API Endpoints

### Authentication
- **POST /api/auth/signup** - Create user (any role)
- **POST /api/auth/login** - Login with username/password

### Zilla Panchayat Routes

#### Taluk Management
```
GET  /api/zp/taluks              - List all taluks
POST /api/zp/taluks              - Create taluk
  Request: {
    talukName: string,
    contact: string,
    households?: number,
    shops?: number,
    institutions?: number,
    swmSheds?: number,
    vehiclesCount?: number
  }
```

#### User Management
```
GET  /api/zp/users               - List all users
POST /api/zp/users               - Create user
  Request: {
    username: string,
    password?: string,
    role: "gp" | "mrf",
    talukId: string
  }
DELETE /api/zp/users/:userId     - Delete user
```

#### GP-MRF Mapping
```
POST /api/zp/mappings            - Assign GP to MRF
  Request: {
    gpId: string,
    gpName: string,
    mrfId: string,
    mrfName: string
  }
```

#### Dashboard Metrics
```
GET /api/zp/dashboard            - Aggregated district metrics
  Response: {
    totalTaluks: number,
    totalGPs: number,
    totalHouseholds: number,
    totalShops: number,
    totalInstitutions: number,
    totalVehicles: number,
    totalSwmSheds: number,
    totalWetWaste: number,
    totalDryWaste: number,
    totalSanitaryWaste: number,
    totalPlasticSold: number,
    totalPlasticSentToRDF: number,
    totalPlasticSentForRoad: number,
    totalOtherWaste: number,
    totalOtherNonBiodegradableWaste: number,
    totalWasteHandled: number,
    totalRevenue: number,
    totalProfitLoss: number
  }
```

---

## Frontend Routes & Components

### ZP Dashboard Pages
```
/zp                              - Main dashboard (read-only metrics)
/zp/setup                        - One-time ZP setup form
/zp/admin/users                  - User management (create/delete)
/zp/admin/mapping                - GP-MRF mapping view
/zp/admin/taluks                 - Taluk management (create/view)
```

### Key Components

#### **ZP Dashboard** (`app/(dashboard)/zp/page.jsx`)
- Displays aggregated metrics from backend
- Shows: taluks, GPs, households, waste stats, revenue, profit
- No edit capability - purely informational

#### **Taluk Management** (`app/(dashboard)/zp/admin/taluks/page.jsx`)
- Create new taluks with infrastructure data
- View existing taluks
- Taluks visible in signup form for role assignment

#### **User Management** (`app/(dashboard)/zp/admin/users/page.jsx`)
- Create GP and MRF users
- Assign users to taluks
- Delete users
- View all users in table

---

## Frontend State Management

### Zustand Store (`lib/store.js`)

#### Auth Store
```javascript
useAuthStore() returns {
  user: { id, username, role, talukId, gpId, mrfId, ... },
  isAuthenticated: boolean,
  login(username, password): Promise<boolean>,
  signup(username, password, role, assignedTo): Promise<boolean>,
  logout(): void
}
```

#### Data Store (ZP Methods)
```javascript
useDataStore() returns {
  // State
  taluks: [],
  users: [],
  dashboardMetrics: {...},
  
  // Taluk Methods
  fetchTaluks(): Promise<array>,
  createTaluk(data): Promise<object>,
  
  // User Methods
  fetchUsers(): Promise<array>,
  createUser(data): Promise<object>,
  deleteUser(id): Promise<boolean>,
  
  // Dashboard
  fetchDashboardMetrics(): Promise<object>,
  
  // Mapping
  addGPMRFMapping(mapping): void
}
```

---

## Login & Signup Flow

### Signup Page
1. ZP admins access `/signup` to create new users
2. Select role: **Grama Panchayat (GP)** or **MRF Operator**
3. Assign to **Taluk** (loaded from backend)
4. API creates user in `app_users` table with:
   - `username`, `password_hash`
   - `role` (gp/mrf)
   - `taluk_id` (assigned zone)

### Login Page
1. User enters username + password at `/login`
2. Backend validates against `app_users` table
3. Returns user object with role info
4. Frontend redirects based on role:
   - `role: "zp"` → `/zp` (dashboard)
   - `role: "gp"` → `/gp` (GP dashboard)
   - `role: "mrf"` → `/mrf` (MRF dashboard)

---

## Role-Based Permissions

### Zilla Panchayat Admin
✅ Can:
- View district dashboard (all metrics, no edit)
- Create taluks
- Create users (GP, MRF)
- Delete users
- Manage GP-MRF mappings
- View all setup records

❌ Cannot:
- Edit GP/MRF data
- Modify taluk once created
- Access GP/MRF-specific operations

### Grama Panchayat
✅ Can:
- View GP dashboard
- Enter daily waste data
- Create waste requests to MRF
- Create supervisors & vehicles

### MRF Operator
✅ Can:
- View MRF dashboard
- Schedule incoming requests
- Record waste received
- Enter financial data

---

## Installation & Setup

### 1. Database Migration
```bash
# In Supabase SQL Editor, run:
# backend/migrations/001_create_app_users.sql
# backend/migrations/002_create_domain_tables.sql
```

### 2. Backend Configuration
```env
# .env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
FRONTEND_ORIGIN=http://localhost:3000
```

### 3. Frontend Configuration
```env
# .env.local
NEXT_PUBLIC_API_URL=http://localhost:4000/api
```

### 4. Run Backend
```bash
cd backend
npm install
npm start
# Server runs on http://localhost:4000
```

### 5. Run Frontend
```bash
cd frontend
npm install
npm run dev
# App runs on http://localhost:3000
```

---

## Demo Credentials

```
Zilla Panchayat:  zp_admin / password123
Grama Panchayat:  gp_user / password123
MRF Operator:     mrf_user / password123
```

---

## Error Handling

### Backend
- Missing tables: Returns helpful error with migration SQL
- Invalid API key: Checks for publishable vs. service role key
- RLS violations: Reports permission errors
- Missing data: Returns 404 with descriptive message

### Frontend
- Network errors: Displays toast notifications
- Invalid credentials: Shows login error message
- API unavailable: Falls back to mock data for demo

---

## Performance Considerations

### Dashboard Metrics
- Backend aggregates all district data in one query
- Results cached in Zustand store
- Re-fetch on demand or page reload

### User Lists
- Lazy loaded on demand (not on page mount for demo)
- Backend returns sorted by `created_at DESC`

### Taluks
- Fetched once on app startup
- Available in signup dropdown
- New taluks added to store after creation

---

## Testing Checklist

- [ ] Create taluk from ZP admin panel
- [ ] Create GP user and assign to taluk
- [ ] Create MRF user and assign to taluk  
- [ ] Login as GP user → see GP dashboard
- [ ] Login as MRF user → see MRF dashboard
- [ ] Login as ZP admin → see district dashboard
- [ ] View taluk list in ZP admin panel
- [ ] View users in ZP admin panel
- [ ] Delete user from ZP admin panel
- [ ] Verify taluk appears in signup form
- [ ] Create waste request from GP
- [ ] Schedule request in MRF
- [ ] View metrics update in ZP dashboard

---

## File Structure

```
backend/
  migrations/
    001_create_app_users.sql      # User table setup
    002_create_domain_tables.sql   # Domain tables (taluks, GPs, MRFs, etc.)
  src/
    routes/
      zp.js                        # ZP endpoints (taluks, users, dashboard)
      gp.js                        # GP endpoints
      mrf.js                       # MRF endpoints
      auth.js                      # Auth endpoints
    utils/
      user-repo.js                 # User CRUD operations

frontend/
  app/
    (auth)/
      signup/page.jsx              # User creation (with taluk selector)
    (dashboard)/
      zp/
        page.jsx                   # ZP main dashboard
        setup/page.jsx             # ZP one-time setup
        admin/
          users/page.jsx           # User management
          taluks/page.jsx          # Taluk management
          mapping/page.jsx         # GP-MRF mappings
  lib/
    api.js                         # API client with taluk & ZP methods
    store.js                       # Zustand store with ZP actions
```

