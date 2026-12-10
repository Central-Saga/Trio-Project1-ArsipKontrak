# SAGA Arsip Kontrak - Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Client Browser                           │
│                    (Next.js React Frontend)                     │
└────────────────────────┬────────────────────────────────────────┘
                         │ HTTPS + CSP Headers
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                    Backend-for-Frontend (BFF)                   │
│                   Next.js API Routes (/api/*)                   │
│        • Session Management (saga_session cookie)               │
│        • CSRF Protection (X-XSRF-TOKEN header)                  │
│        • Request Validation & Sanitization                      │
│        • Error Boundary & Stack Trace Hiding                    │
└────────────────────────┬────────────────────────────────────────┘
                         │ Internal API Calls
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                    Laravel Backend API                          │
│                  (/api/v1/* endpoints)                          │
│                                                                  │
│  Layers:                                                         │
│  • Controllers: Handle requests, delegate to services          │
│  • Services: Business logic, coordinates repositories          │
│  • Repositories: Data access layer (Eloquent models)           │
│  • Models: Database entities with relationships                │
│  • Middleware: Auth, CSRF, Rate limiting                       │
└────────────────────────┬────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                    Data Layer                                    │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  PostgreSQL Database                                     │  │
│  │  • Users, Documents, Contracts, Versions                │  │
│  │  • ActivityLog, Notifications                           │  │
│  │  • Soft deletes for data retention                      │  │
│  └──────────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Redis Cache                                             │  │
│  │  • Session cache (httpOnly cookies)                     │  │
│  │  • Query result cache with TTL                          │  │
│  │  • Job queue (failed jobs, retries)                    │  │
│  └──────────────────────────────────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────┘

## Key Design Patterns

### Authentication Flow
1. User submits credentials → Frontend POST /api/session
2. BFF validates via backend /api/v1/login
3. Backend returns JWT (or session token)
4. BFF stores in httpOnly cookie (saga_session)
5. Subsequent requests include cookie automatically
6. 401 response triggers token refresh or redirect to /login

### Data Access
- Repository pattern with interfaces for each domain entity
- Eager loading to prevent N+1 queries
- Soft deletes for audit trail retention
- Query caching with auto-invalidation on mutations

### Security Layers
- CSP headers (no unsafe-inline scripts)
- HSTS/secure cookie flags
- CSRF token on all mutations
- Rate limiting on sensitive endpoints
- Input validation & SQL injection prevention
- Error boundary prevents stack trace leakage

### Caching Strategy
- Redis cache with 5-minute TTL (default)
- Cache invalidation on POST/PUT/DELETE
- Query cache for frequently accessed data
- Backoff strategy for cache stampede prevention

## Deployment Architecture

```
┌─────────────────┐      ┌──────────────────┐      ┌──────────────┐
│  Load Balancer  │─────▶│  App Instances   │─────▶│  PostgreSQL  │
│  (nginx/HAProxy)│      │  (Laravel + BFF) │      │  Database    │
└─────────────────┘      └──────────────────┘      └──────────────┘
                                │
                                │ 
                         ┌──────▼──────────┐
                         │  Redis Cluster  │
                         │  (Cache/Queue)  │
                         └─────────────────┘
```

## Technology Stack

**Frontend:**
- Next.js 14+ (React)
- TypeScript (strict mode)
- Tailwind CSS
- Axios (API client with interceptors)

**Backend:**
- Laravel 11+ (PHP 8.4)
- Eloquent ORM
- Repository pattern
- Event-driven observers

**Infrastructure:**
- PostgreSQL 16
- Redis 7+
- Docker Compose (local)
- GitHub Actions (CI/CD)

## Database Schema (Key Entities)

```
users
├── id, email, name, role, password
├── created_at, updated_at, deleted_at

documents
├── id, title, status, project_id
├── created_by, updated_by
├── created_at, updated_at, deleted_at

contracts
├── id, contract_number, title, status
├── counterpart_name, start_date, end_date
├── created_at, updated_at, deleted_at

activity_logs
├── id, user_id, action, description
├── ip_address, created_at

notifications
├── id, user_id, type, read_at
├── created_at, deleted_at
```

## Performance Considerations

- **Bundle Size:** <200KB gzip (frontend)
- **API Response Time:** <500ms (p95)
- **Cache Hit Ratio:** Target ≥80%
- **Database Queries:** Eager load relations, avoid N+1
- **Pagination:** Cursor-based for large datasets (optional)

## Monitoring & Observability

- Request correlation IDs (logs)
- Activity logging for audit trail
- Error tracking (via Sentry or similar)
- Database slow query logging
- Redis cache statistics

---

**Last Updated:** 2026-12-10
**Maintainers:** Development Team
