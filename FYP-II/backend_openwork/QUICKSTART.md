# OpenWork API - Quick Start Guide

Get up and running with the OpenWork freelancing platform API in minutes!

## Prerequisites

- Node.js 16+ installed
- Supabase account (free tier works)
- Git installed
- npm or yarn

## Installation

### 1. Clone & Install

```bash
git clone <repository-url>
cd backend_openwork
npm install
```

### 2. Setup Environment

```bash
cp .env.example .env
```

Edit `.env` with your Supabase credentials:

```env
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
JWT_SECRET=your_jwt_secret_key
NODE_ENV=development
PORT=3000
CORS_ORIGIN=*
```

### 3. Create Database Tables

1. Go to Supabase Dashboard
2. Open SQL Editor
3. Copy & run the entire [schema.sql](schema.sql)

### 4. Start Server

```bash
npm run dev
```

Server runs at `http://localhost:3000`

Test it:
```bash
curl http://localhost:3000/health
```

## API Workflow Examples

### 1. Register & Login

**Register:**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123",
    "full_name": "John Doe",
    "role": "freelancer"
  }'
```

**Login:**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "user@example.com",
    "password": "password123"
  }'
```

Save the token for future requests:
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### 2. Freelancer: Create Profile & Find Jobs

**Setup freelancer profile:**
```bash
curl -X PUT http://localhost:3000/api/freelancers/profile \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "bio": "Full-stack developer with 5 years experience",
    "hourly_rate": 75,
    "skills": ["React", "Node.js", "PostgreSQL"],
    "experience_level": "expert"
  }'
```

**Browse available jobs:**
```bash
curl http://localhost:3000/api/jobs
```

**Apply to a job (proposal):**
```bash
curl -X POST http://localhost:3000/api/job-applications \
  -H "Authorization: Bearer <freelancer_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "job_id": 1,
    "cover_letter": "I have all the required skills and can start immediately",
    "proposed_budget": 1800
  }'
```

**Check my applications:**
```bash
curl http://localhost:3000/api/job-applications/freelancer/my-applications \
  -H "Authorization: Bearer <freelancer_token>"
```

### 3. Freelancer: Create Gigs (Open Offers)

**Create a gig:**
```bash
curl -X POST http://localhost:3000/api/open-offers \
  -H "Authorization: Bearer <freelancer_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "React Component Development",
    "description": "I will build high-quality reusable React components",
    "category": "Web Development",
    "skills": ["React", "TypeScript"],
    "price": 500,
    "delivery_time_days": 5
  }'
```

**Update gig:**
```bash
curl -X PUT http://localhost:3000/api/open-offers/1 \
  -H "Authorization: Bearer <freelancer_token>" \
  -H "Content-Type: application/json" \
  -d '{"price": 750}'
```

**Get my gigs:**
```bash
curl http://localhost:3000/api/open-offers/freelancer/my-offers \
  -H "Authorization: Bearer <freelancer_token>"
```

### 4. Client: Post Jobs

**Setup client profile:**
```bash
curl -X PUT http://localhost:3000/api/clients/profile \
  -H "Authorization: Bearer <client_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "company_name": "Tech Company Inc",
    "company_size": "10-50",
    "industry": "Technology",
    "website": "https://company.com"
  }'
```

**Post a job:**
```bash
curl -X POST http://localhost:3000/api/jobs \
  -H "Authorization: Bearer <client_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Build React Dashboard",
    "description": "Need a dashboard with real-time charts",
    "category": "Web Development",
    "budget": 2000,
    "duration_days": 14,
    "skills": ["React", "Node.js", "PostgreSQL"]
  }'
```

**Update job:**
```bash
curl -X PUT http://localhost:3000/api/jobs/1 \
  -H "Authorization: Bearer <client_token>" \
  -H "Content-Type: application/json" \
  -d '{"budget": 2500}'
```

**View applications:**
```bash
curl http://localhost:3000/api/job-applications/job/1 \
  -H "Authorization: Bearer <client_token>"
```

**Accept application:**
```bash
curl -X PATCH http://localhost:3000/api/job-applications/1/accept \
  -H "Authorization: Bearer <client_token>"
```

### 5. Client: Browse & Purchase Gigs

**Browse freelancer gigs:**
```bash
curl http://localhost:3000/api/open-offers
```

**View gig details:**
```bash
curl http://localhost:3000/api/open-offers/1
```

**Find top freelancers:**
```bash
curl http://localhost:3000/api/freelancers/top-rated
```

**Search by skill:**
```bash
curl "http://localhost:3000/api/freelancers/search/skills?skill=React&minRating=4.5"
```

### 6. Orders & Payments

**Create order (after accepting proposal or buying gig):**
```bash
curl -X POST http://localhost:3000/api/orders \
  -H "Authorization: Bearer <client_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "client_id": "uuid",
    "freelancer_id": "uuid",
    "job_id": 1,
    "delivery_date": "2025-03-05",
    "total_amount": 2000
  }'
```

**Process payment:**
```bash
curl -X POST http://localhost:3000/api/payments \
  -H "Authorization: Bearer <client_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "order_id": 1,
    "client_id": "uuid",
    "freelancer_id": "uuid",
    "amount": 2000,
    "method": "stripe"
  }'
```

**Complete order:**
```bash
curl -X PATCH http://localhost:3000/api/orders/1/complete \
  -H "Authorization: Bearer <client_token>"
```

### 7. Reviews

**Leave review (client only):**
```bash
curl -X POST http://localhost:3000/api/reviews \
  -H "Authorization: Bearer <client_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "freelancer_id": "uuid",
    "rating": 5,
    "comment": "Excellent work! Very professional.",
    "project_id": 1
  }'
```

**View freelancer reviews:**
```bash
curl http://localhost:3000/api/reviews/freelancer/uuid
```

### 8. Messaging

**Send message:**
```bash
curl -X POST http://localhost:3000/api/messages \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "recipient_id": "uuid",
    "content": "Are you interested in this project?"
  }'
```

**Get inbox:**
```bash
curl http://localhost:3000/api/messages/inbox \
  -H "Authorization: Bearer <token>"
```

**View conversation:**
```bash
curl http://localhost:3000/api/messages/conversation/user_uuid \
  -H "Authorization: Bearer <token>"
```

### 9. Notifications

**Get notifications:**
```bash
curl http://localhost:3000/api/notifications \
  -H "Authorization: Bearer <token>"
```

**Mark as read:**
```bash
curl -X PATCH http://localhost:3000/api/notifications/1/read \
  -H "Authorization: Bearer <token>"
```

### 10. AI Skills

**Submit skill test (freelancer):**
```bash
curl -X POST http://localhost:3000/api/ai-skill-tests \
  -H "Authorization: Bearer <freelancer_token>" \
  -H "Content-Type: application/json" \
  -d '{
    "test_name": "React.js Advanced",
    "ai_score": 92
  }'
```

**Get my tests:**
```bash
curl http://localhost:3000/api/ai-skill-tests/my-tests \
  -H "Authorization: Bearer <freelancer_token>"
```

## API Structure

**Key Routes:**
- `/api/auth` - Authentication
- `/api/users` - User management
- `/api/freelancers` - Freelancer profiles
- `/api/clients` - Client profiles
- `/api/jobs` - Job postings (by clients)
- `/api/job-applications` - Job proposals (by freelancers)
- `/api/open-offers` - Fixed-price gigs (by freelancers)
- `/api/reviews` - Ratings & feedback
- `/api/messages` - Direct messaging
- `/api/orders` - Contracts & agreements
- `/api/payments` - Payment processing
- `/api/notifications` - User notifications
- `/api/ai-skill-tests` - Skill testing
- `/api/ai-recommendations` - AI matching
- `/api/admins` - Admin management
- `/api/disputes` - Dispute resolution

## Testing with Postman

Import the [Postman Collection](openwork_api.postman_collection.json):
1. Open Postman
2. Import Collection
3. Set base URL: `http://localhost:3000/api`
4. Use pre-built requests to test all endpoints

## Common Issues

**1. Database Connection Error**
- Verify SUPABASE_URL and keys in `.env`
- Ensure database tables are created from schema.sql
- Check Supabase project is active

**2. Invalid Token**
- Token may be expired (get new one by logging in)
- Check format: `Authorization: Bearer <token>`
- Verify token is from a valid user

**3. CORS Error**
- Set `CORS_ORIGIN=*` for development (in `.env`)
- For production: `CORS_ORIGIN=https://yourfrontend.com`

**4. Rate Limit (429 Error)**
- Limited to 300 requests/minute
- Wait 1 minute before retrying

## Next Steps

1. **Read Documentation**: [API_DOCS.md](API_DOCS.md)
2. **Understand Structure**: [README.md](README.md)
3. **Deploy**: See deployment guide in README
4. **Integrate**: Connect your frontend to these APIs

## Support

- 📚 Check [API_DOCS.md](API_DOCS.md) for detailed endpoints
- 📖 Read [README.md](README.md) for full documentation
- 🐛 Check src/routes/ for implementation details
- 💬 GitHub Issues for bug reports

---

**Ready to build? You have everything you need!** 🚀
