# OpenWork - Freelancing Platform Backend

A complete, production-ready Express.js + Supabase backend for a modern freelancing marketplace. Connect freelancers with clients, manage projects, handle payments, and scale effortlessly.

## Features

### 🎯 Core Functionality

- **User Management**: JWT authentication with role-based access (freelancer/client/admin)
- **Job Marketplace**: Clients post jobs, freelancers submit proposals
- **Gig System**: Freelancers create fixed-price services (open offers)
- **Real-time Messaging**: Direct communication between users
- **Rating & Reviews**: Client feedback and freelancer reputation
- **Payment Processing**: Order and payment management
- **Dispute Resolution**: Admin-managed dispute handling
- **AI Features**: Skill testing and intelligent matching

### 👥 Platform Roles

**Freelancers**
- Create gigs (fixed-price services)
- Browse and apply to jobs with proposals
- Build reputation with ratings and reviews
- Take AI skill tests
- Direct messaging with clients

**Clients**
- Post jobs and specify requirements
- Browse freelancer profiles and gigs
- Review job applications
- Manage orders and payments
- Leave reviews
- Get AI-powered recommendations

**Admins**
- Manage users and roles
- Monitor activity logs
- Resolve disputes
- Manage payments
- System oversight

### 📊 Complete Feature Set

| Feature | Status | Details |
|---------|--------|---------|
| Authentication | ✅ | JWT, bcrypt, role guards |
| User Profiles | ✅ | Freelancer & client profiles |
| Job Posting | ✅ | Full CRUD with status tracking |
| Job Applications | ✅ | Proposals with cover letter & budget |
| Open Offers/Gigs | ✅ | Fixed-price services by freelancers |
| Messaging | ✅ | Real-time chat conversations |
| Reviews & Ratings | ✅ | Client feedback on freelancers |
| Orders | ✅ | Contract management |
| Payments | ✅ | Payment processing & tracking |
| Disputes | ✅ | Admin dispute resolution |
| Notifications | ✅ | User notifications |
| AI Skill Tests | ✅ | Freelancer skill assessment |
| AI Recommendations | ✅ | Intelligent matching |
| Activity Logs | ✅ | System activity tracking |
| Admin Panel Endpoints | ✅ | Full admin controls |

## Tech Stack

### Backend
- **Framework**: Express.js 5.2.1 (ES6+ modules)
- **Runtime**: Node.js 16+
- **Database**: Supabase (PostgreSQL)
- **Authentication**: JWT + bcrypt
- **Validation**: Zod
- **Security**: CORS, Rate Limiting, Role Guards

### Database Tables (16 total)
1. users
2. freelancers
3. clients
4. jobs
5. job_applications
6. open_offers
7. reviews
8. messages
9. orders
10. payments
11. disputes
12. notifications
13. ai_skill_tests
14. ai_recommendations
15. activity_logs
16. admins

## Project Structure

```
backend_openwork/
├── src/
│   ├── index.js                 # Express app entry point
│   ├── config/
│   │   └── supabase.js         # Supabase client
│   ├── routes/                  # API handlers (19 files)
│   │   ├── auth.js             # Register, login, logout
│   │   ├── users.js            # User management
│   │   ├── freelancers.js      # Freelancer profiles
│   │   ├── clients.js          # Client profiles
│   │   ├── jobs.js             # Job posting (clients)
│   │   ├── jobApplications.js  # Job proposals (freelancers)
│   │   ├── openOffers.js       # Gigs (freelancers)
│   │   ├── reviews.js          # Ratings & feedback
│   │   ├── messages.js         # Messaging
│   │   ├── orders.js           # Contracts
│   │   ├── payments.js         # Payment processing
│   │   ├── disputes.js         # Dispute resolution
│   │   ├── notifications.js    # User notifications
│   │   ├── aiSkillTests.js    # AI skill testing
│   │   ├── aiRecommendations.js # AI matching
│   │   ├── admins.js           # Admin management
│   │   └── activityLog.js      # Activity tracking
│   ├── middleware/              # Request processing
│   │   ├── auth.js             # JWT verification
│   │   └── errorHandler.js     # Error handling
│   └── utils/
│       ├── helpers.js          # Utility functions
│       ├── errors.js           # Custom errors
│       └── schemas.js          # Zod validation
├── schema.sql                   # Database schema
├── package.json                # Dependencies
├── .env.example               # Example env vars
├── API_DOCS.md                # Complete API docs
├── QUICKSTART.md              # Getting started
└── README.md                  # This file
```

## Quick Start

### Prerequisites
- Node.js 16+
- Supabase account
- Git

### Installation

```bash
# Clone & install
git clone <repo-url>
cd backend_openwork
npm install

# Setup environment
cp .env.example .env
# Edit .env with your Supabase credentials

# Create database tables
# 1. Go to Supabase Dashboard
# 2. Open SQL Editor
# 3. Paste & run schema.sql

# Start development server
npm run dev
```

Server runs at `http://localhost:3000`

Test it:
```bash
curl http://localhost:3000/health
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - User login
- `GET /api/auth/me` - Get current user
- `POST /api/auth/logout` - Logout

### Jobs & Marketplace
- `POST /api/jobs` - Post job (clients)
- `GET /api/jobs` - Browse jobs
- `PUT /api/jobs/:jobId` - Update job (clients)
- `DELETE /api/jobs/:jobId` - Delete job (clients)

### Job Applications (Proposals)
- `POST /api/job-applications` - Submit proposal (freelancers)
- `GET /api/job-applications/job/:jobId` - View applications (clients)
- `GET /api/job-applications/freelancer/my-applications` - My proposals (freelancers)
- `PATCH /api/job-applications/:id/accept` - Accept proposal (clients)
- `PATCH /api/job-applications/:id/reject` - Reject proposal (clients)

### Open Offers (Gigs)
- `POST /api/open-offers` - Create gig (freelancers)
- `GET /api/open-offers` - Browse gigs
- `PUT /api/open-offers/:offerId` - Update gig (freelancers)
- `DELETE /api/open-offers/:offerId` - Delete gig (freelancers)

### Freelancers
- `GET /api/freelancers` - Browse freelancers
- `GET /api/freelancers/:id` - Freelancer details
- `GET /api/freelancers/top-rated` - Top freelancers
- `GET /api/freelancers/search/skills?skill=React` - Search by skill
- `PUT /api/freelancers/profile` - Update profile (freelancers)

### Clients
- `GET /api/clients` - Browse clients
- `GET /api/clients/:id` - Client details
- `PUT /api/clients/profile` - Update profile (clients)

### Reviews
- `POST /api/reviews` - Leave review (clients)
- `GET /api/reviews/freelancer/:id` - Freelancer reviews

### Messages
- `POST /api/messages` - Send message
- `GET /api/messages/inbox` - Get inbox
- `GET /api/messages/conversation/:userId` - Get conversation

### Transactions
- `POST /api/orders` - Create order
- `PATCH /api/orders/:id/complete` - Complete order (clients)
- `POST /api/payments` - Process payment
- `GET /api/payments` - View payments

### Admin
- `GET /api/admins` - List admins
- `GET /api/activity-logs` - Activity logs
- `GET /api/disputes` - Disputes
- `PATCH /api/disputes/:id/resolve` - Resolve dispute

**Complete API Documentation**: See [API_DOCS.md](API_DOCS.md)

## Workflow Examples

### Job Marketplace Flow
```
1. Client posts job → POST /api/jobs
2. Freelancer browses → GET /api/jobs
3. Freelancer applies → POST /api/job-applications
4. Client reviews → GET /api/job-applications/job/:jobId
5. Client accepts → PATCH /api/job-applications/:id/accept
6. Order created → POST /api/orders
7. Payment → POST /api/payments
8. Complete → PATCH /api/orders/:id/complete
9. Review → POST /api/reviews
```

### Gig Purchase Flow
```
1. Freelancer creates gig → POST /api/open-offers
2. Client browses → GET /api/open-offers
3. Client buys → POST /api/orders
4. Payment → POST /api/payments
5. Delivery → PATCH /api/orders/:id/complete
6. Review → POST /api/reviews
```

## Environment Variables

```env
# Supabase
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key

# Security
JWT_SECRET=your-secret-key-at-least-32-chars

# Server
NODE_ENV=development|production
PORT=3000
CORS_ORIGIN=* or https://yourfrontend.com
```

## Authentication

All protected endpoints require JWT token:
```bash
Authorization: Bearer <token>
```

Get token by logging in:
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

## Role-Based Access Control

- **Public**: Browse jobs, freelancers, gigs, reviews
- **Users**: Messaging, notifications, view profiles
- **Freelancers**: Apply to jobs, create gigs, take skill tests
- **Clients**: Post jobs, accept proposals, purchase gigs
- **Admins**: Manage users, resolve disputes, view logs

## Rate Limiting

- **300 requests per minute** per IP address
- Returns `429 Too Many Requests` when exceeded

## Error Handling

Standard HTTP status codes:
- `400` - Bad Request (validation error)
- `401` - Unauthorized (missing/invalid token)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `429` - Too Many Requests (rate limit)
- `500` - Server Error

## Deployment

### Vercel
```bash
vercel
```

### Railway
```bash
railway up
```

### Self-hosted
```bash
npm install -g pm2
pm2 start src/index.js --name "openwork"
```

## Scripts

```bash
npm run dev       # Development with auto-reload
npm start        # Production
npm test         # Run tests
```

## Security Features

✅ JWT token authentication
✅ bcrypt password hashing
✅ Role-based access control
✅ Rate limiting (300 req/min)
✅ CORS configuration
✅ SQL injection prevention
✅ Input validation (Zod)
✅ Error handling

## Testing

### cURL Examples

**Register:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "pass123",
    "full_name": "John Doe",
    "role": "freelancer"
  }'
```

**Login & Get Token:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "pass123"
  }'
```

### Postman
Import [Postman Collection](openwork_api.postman_collection.json) for pre-built requests.

## Documentation Files

- **[API_DOCS.md](API_DOCS.md)** - Detailed endpoint documentation
- **[QUICKSTART.md](QUICKSTART.md)** - Getting started guide
- **[schema.sql](schema.sql)** - Database schema

## Performance

- Efficient database queries
- Connection pooling via Supabase
- Indexed database fields
- Rate limiting
- Optimized data fetching

## Developer Experience

✅ Clear project structure
✅ Comprehensive documentation
✅ Example requests in docs
✅ Environment-based config
✅ Auto-reload during development
✅ Detailed error messages

## Roadmap

- [ ] Real-time notifications (WebSocket)
- [ ] Time-tracking for hourly work
- [ ] Escrow payment system
- [ ] File uploads to storage
- [ ] Email notifications
- [ ] Advanced analytics
- [ ] Bulk operations API

## License

MIT License - Free to use in your projects

## Support

- 📚 **API Docs**: [API_DOCS.md](API_DOCS.md)
- 🚀 **Quick Start**: [QUICKSTART.md](QUICKSTART.md)
- 💬 **Issues**: GitHub Issues
- 📧 **Email**: support@openwork.com

## Author

Built for freelance platform developers ❤️

---

**Ready to launch your freelancing platform?** Start with this backend today! 🚀

[View Complete API Documentation](API_DOCS.md) | [Quick Start Guide](QUICKSTART.md)
