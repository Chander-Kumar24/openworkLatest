# OpenWork API Documentation

Complete API reference for the OpenWork freelancing platform backend built with Express.js and Supabase.

## Base URL
```
http://localhost:3000/api
```

## Authentication
All endpoints requiring authentication use JWT tokens in the `Authorization` header:
```
Authorization: Bearer <token>
```

## Table of Contents
- [Authentication](#authentication-endpoints)
- [Users](#users-endpoints)
- [Freelancers](#freelancers-endpoints)
- [Clients](#clients-endpoints)
- [Jobs](#jobs-endpoints)
- [Job Applications](#job-applications-endpoints)
- [Open Offers](#open-offers-endpoints)
- [Reviews](#reviews-endpoints)
- [Messages](#messages-endpoints)
- [Admin Management](#admin-management-endpoints)
- [Notifications](#notifications-endpoints)
- [Activity Logs](#activity-logs-endpoints)
- [AI Skill Tests](#ai-skill-tests-endpoints)
- [AI Recommendations](#ai-recommendations-endpoints)
- [Orders](#orders-endpoints)
- [Payments](#payments-endpoints)
- [Disputes](#disputes-endpoints)

---

## Authentication Endpoints

### Register New User
```http
POST /auth/register
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123",
  "full_name": "John Doe",
  "role": "freelancer" | "client"
}
```

**Response:** `201 Created`
```json
{
  "message": "User registered successfully",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "freelancer"
  },
  "token": "jwt_token"
}
```

### Login
```http
POST /auth/login
Content-Type: application/json
```

**Request Body:**
```json
{
  "email": "user@example.com",
  "password": "securepassword123"
}
```

**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "role": "freelancer"
  },
  "token": "jwt_token"
}
```

### Get Current User
```http
GET /auth/me
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "freelancer",
    "created_at": "2025-01-15T10:30:00Z"
  }
}
```

### Logout
```http
POST /auth/logout
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "message": "Logout successful"
}
```

---

## Users Endpoints

### Get All Users (Admin Only)
```http
GET /users
Authorization: Bearer <admin_token>
```

**Response:** `200 OK`
```json
{
  "count": 25,
  "users": [
    {
      "id": "uuid",
      "email": "user@example.com",
      "full_name": "John Doe",
      "role": "freelancer",
      "is_active": true
    }
  ]
}
```

### Get User by ID
```http
GET /users/:userId
```

**Response:** `200 OK`
```json
{
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "full_name": "John Doe",
    "role": "freelancer"
  }
}
```

### Update User Profile
```http
PUT /users/profile
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "full_name": "Jane Doe",
  "phone": "+1234567890",
  "location": "New York, USA"
}
```

**Response:** `200 OK`
```json
{
  "message": "Profile updated successfully",
  "user": {
    "id": "uuid",
    "full_name": "Jane Doe",
    "phone": "+1234567890"
  }
}
```

---

## Freelancers Endpoints

### Get All Freelancers
```http
GET /freelancers
```

**Query Parameters:**
- `status`: "active" | "inactive" (optional)

**Response:** `200 OK`
```json
{
  "count": 150,
  "freelancers": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "hourly_rate": 50,
      "skills": ["React", "Node.js", "MongoDB"],
      "experience_level": "intermediate",
      "total_earnings": 5000,
      "rating": 4.8
    }
  ]
}
```

### Get Freelancer by ID
```http
GET /freelancers/:freelancerId
```

**Response:** `200 OK`
```json
{
  "freelancer": {
    "id": "uuid",
    "user_id": "uuid",
    "bio": "Full-stack developer with 5 years experience",
    "hourly_rate": 50,
    "skills": ["React", "Node.js", "MongoDB"],
    "experience_level": "intermediate",
    "portfolio_url": "https://portfolio.com",
    "rating": 4.8,
    "total_jobs_completed": 45,
    "total_earnings": 5000
  }
}
```

### Get My Freelancer Profile
```http
GET /freelancers/profile/me
Authorization: Bearer <freelancer_token>
```

**Response:** `200 OK`
```json
{
  "freelancer": {
    "id": "uuid",
    "bio": "Full-stack developer",
    "hourly_rate": 50,
    "skills": ["React", "Node.js"]
  }
}
```

### Update Freelancer Profile
```http
PUT /freelancers/profile
Authorization: Bearer <freelancer_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "bio": "Experienced full-stack developer",
  "hourly_rate": 75,
  "skills": ["React", "Node.js", "PostgreSQL"],
  "experience_level": "expert",
  "portfolio_url": "https://portfolio.com"
}
```

**Response:** `200 OK`
```json
{
  "message": "Profile updated",
  "freelancer": {
    "id": "uuid",
    "hourly_rate": 75,
    "skills": ["React", "Node.js", "PostgreSQL"]
  }
}
```

### Search Freelancers by Skill
```http
GET /freelancers/search/skills?skill=React&minRating=4.0
```

**Query Parameters:**
- `skill`: Skill name (required)
- `minRating`: Minimum rating (optional, default 0)

**Response:** `200 OK`
```json
{
  "count": 25,
  "freelancers": [...]
}
```

### Get Top-Rated Freelancers
```http
GET /freelancers/top-rated
```

**Query Parameters:**
- `limit`: Number of results (optional, default 10)

**Response:** `200 OK`
```json
{
  "count": 10,
  "freelancers": [...]
}
```

---

## Clients Endpoints

### Get All Clients
```http
GET /clients
```

**Response:** `200 OK`
```json
{
  "count": 50,
  "clients": [
    {
      "id": "uuid",
      "user_id": "uuid",
      "company_name": "Tech Company Inc",
      "company_size": "10-50",
      "industry": "Technology",
      "total_spent": 25000,
      "total_projects": 15
    }
  ]
}
```

### Get Client by ID
```http
GET /clients/:clientId
```

**Response:** `200 OK`
```json
{
  "client": {
    "id": "uuid",
    "user_id": "uuid",
    "company_name": "Tech Company Inc",
    "company_size": "10-50",
    "industry": "Technology",
    "website": "https://company.com",
    "total_spent": 25000,
    "total_projects": 15,
    "payment_verified": true
  }
}
```

### Get My Client Profile
```http
GET /clients/profile/me
Authorization: Bearer <client_token>
```

**Response:** `200 OK`
```json
{
  "client": {
    "id": "uuid",
    "company_name": "Tech Company Inc"
  }
}
```

### Update Client Profile
```http
PUT /clients/profile
Authorization: Bearer <client_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "company_name": "New Company Name",
  "company_size": "50-100",
  "industry": "Finance",
  "website": "https://newsite.com"
}
```

**Response:** `200 OK`
```json
{
  "message": "Profile updated",
  "client": {
    "id": "uuid",
    "company_name": "New Company Name"
  }
}
```

---

## Jobs Endpoints

### Get All Jobs
```http
GET /jobs
```

**Query Parameters:**
- `status`: "open" | "in-progress" | "completed" (optional)
- `category`: Category name (optional)

**Response:** `200 OK`
```json
{
  "count": 120,
  "jobs": [
    {
      "id": 1,
      "client_id": "uuid",
      "title": "Build React Dashboard",
      "description": "Need a dashboard with charts and real-time data",
      "category": "Web Development",
      "budget": 2000,
      "duration_days": 14,
      "skills": ["React", "Node.js", "PostgreSQL"],
      "status": "open",
      "posted_at": "2025-02-20T10:00:00Z"
    }
  ]
}
```

### Get Job by ID
```http
GET /jobs/:jobId
```

**Response:** `200 OK`
```json
{
  "job": {
    "id": 1,
    "client_id": "uuid",
    "title": "Build React Dashboard",
    "description": "...",
    "category": "Web Development",
    "budget": 2000,
    "duration_days": 14,
    "skills": ["React", "Node.js", "PostgreSQL"],
    "status": "open",
    "posted_at": "2025-02-20T10:00:00Z"
  }
}
```

### Post a New Job (Client Only)
```http
POST /jobs
Authorization: Bearer <client_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Build React Dashboard",
  "description": "Need a dashboard with charts and real-time data",
  "category": "Web Development",
  "budget": 2000,
  "duration_days": 14,
  "skills": ["React", "Node.js", "PostgreSQL"]
}
```

**Response:** `201 Created`
```json
{
  "message": "Job posted successfully",
  "job": {
    "id": 1,
    "client_id": "uuid",
    "title": "Build React Dashboard",
    "status": "open"
  }
}
```

### Update Job (Client Only)
```http
PUT /jobs/:jobId
Authorization: Bearer <client_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Build React Dashboard & Analytics",
  "budget": 2500,
  "description": "..."
}
```

**Response:** `200 OK`
```json
{
  "message": "Job updated",
  "job": {
    "id": 1,
    "title": "Build React Dashboard & Analytics",
    "budget": 2500
  }
}
```

### Update Job Status
```http
PATCH /jobs/:jobId/status
Authorization: Bearer <client_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "status": "in-progress" | "completed" | "closed"
}
```

**Response:** `200 OK`
```json
{
  "message": "Status updated",
  "job": {
    "id": 1,
    "status": "in-progress"
  }
}
```

### Delete Job (Client Only)
```http
DELETE /jobs/:jobId
Authorization: Bearer <client_token>
```

**Response:** `200 OK`
```json
{
  "message": "Job deleted"
}
```

---

## Job Applications Endpoints

### Get Applications for a Job (Client Only)
```http
GET /job-applications/job/:jobId
Authorization: Bearer <client_token>
```

**Response:** `200 OK`
```json
{
  "count": 8,
  "applications": [
    {
      "id": 1,
      "job_id": 1,
      "freelancer_id": "uuid",
      "cover_letter": "I have experience with React and Node.js...",
      "proposed_budget": 1800,
      "status": "pending",
      "applied_on": "2025-02-21T14:30:00Z"
    }
  ]
}
```

### Get My Applications (Freelancer Only)
```http
GET /job-applications/freelancer/my-applications
Authorization: Bearer <freelancer_token>
```

**Response:** `200 OK`
```json
{
  "count": 12,
  "applications": [
    {
      "id": 1,
      "job_id": 1,
      "cover_letter": "...",
      "proposed_budget": 1800,
      "status": "pending",
      "applied_on": "2025-02-21T14:30:00Z"
    }
  ]
}
```

### Submit Job Application (Freelancer Only)
```http
POST /job-applications
Authorization: Bearer <freelancer_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "job_id": 1,
  "cover_letter": "I have 5 years experience with React and Node.js. I can deliver this project in 10 days.",
  "proposed_budget": 1800
}
```

**Response:** `201 Created`
```json
{
  "message": "Application submitted",
  "application": {
    "id": 1,
    "job_id": 1,
    "status": "pending",
    "applied_on": "2025-02-21T14:30:00Z"
  }
}
```

### Accept Application (Client Only)
```http
PATCH /job-applications/:applicationId/accept
Authorization: Bearer <client_token>
```

**Response:** `200 OK`
```json
{
  "message": "Application accepted",
  "application": {
    "id": 1,
    "status": "accepted"
  }
}
```

### Reject Application (Client Only)
```http
PATCH /job-applications/:applicationId/reject
Authorization: Bearer <client_token>
```

**Response:** `200 OK`
```json
{
  "message": "Application rejected",
  "application": {
    "id": 1,
    "status": "rejected"
  }
}
```

### Withdraw Application (Freelancer Only)
```http
DELETE /job-applications/:applicationId
Authorization: Bearer <freelancer_token>
```

**Response:** `200 OK`
```json
{
  "message": "Application deleted"
}
```

---

## Open Offers Endpoints

### Get All Open Offers
```http
GET /open-offers
```

**Query Parameters:**
- `category`: Category filter (optional)
- `minPrice`: Minimum price (optional)
- `maxPrice`: Maximum price (optional)

**Response:** `200 OK`
```json
{
  "count": 45,
  "offers": [
    {
      "id": 1,
      "freelancer_id": "uuid",
      "title": "React Component Development",
      "description": "High-quality reusable React components",
      "category": "Web Development",
      "skills": ["React", "TypeScript"],
      "price": 500,
      "delivery_time_days": 5,
      "created_at": "2025-02-20T10:00:00Z"
    }
  ]
}
```

### Get Offer by ID
```http
GET /open-offers/:offerId
```

**Response:** `200 OK`
```json
{
  "offer": {
    "id": 1,
    "freelancer_id": "uuid",
    "title": "React Component Development",
    "description": "...",
    "category": "Web Development",
    "skills": ["React", "TypeScript"],
    "price": 500,
    "delivery_time_days": 5,
    "freelancers": {
      "user_id": "uuid",
      "skills": ["React", "TypeScript", "Node.js"],
      "experience_level": "expert"
    }
  }
}
```

### Get My Offers (Freelancer Only)
```http
GET /open-offers/freelancer/my-offers
Authorization: Bearer <freelancer_token>
```

**Response:** `200 OK`
```json
{
  "count": 5,
  "offers": [...]
}
```

### Create Open Offer (Freelancer Only)
```http
POST /open-offers
Authorization: Bearer <freelancer_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "React Component Development",
  "description": "I will develop high-quality reusable React components",
  "category": "Web Development",
  "skills": ["React", "TypeScript"],
  "price": 500,
  "delivery_time_days": 5
}
```

**Response:** `201 Created`
```json
{
  "message": "Offer created",
  "offer": {
    "id": 1,
    "title": "React Component Development",
    "price": 500,
    "created_at": "2025-02-21T14:30:00Z"
  }
}
```

### Update Open Offer (Freelancer Only)
```http
PUT /open-offers/:offerId
Authorization: Bearer <freelancer_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "title": "Advanced React Component Development",
  "price": 750,
  "delivery_time_days": 7
}
```

**Response:** `200 OK`
```json
{
  "message": "Offer updated",
  "offer": {
    "id": 1,
    "title": "Advanced React Component Development",
    "price": 750
  }
}
```

### Delete Open Offer (Freelancer Only)
```http
DELETE /open-offers/:offerId
Authorization: Bearer <freelancer_token>
```

**Response:** `200 OK`
```json
{
  "message": "Offer deleted"
}
```

---

## Reviews Endpoints

### Create Review (Client Only)
```http
POST /reviews
Authorization: Bearer <client_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "freelancer_id": "uuid",
  "rating": 5,
  "comment": "Excellent work! Very professional and delivered on time.",
  "project_id": 1
}
```

**Response:** `201 Created`
```json
{
  "message": "Review created",
  "review": {
    "id": 1,
    "freelancer_id": "uuid",
    "rating": 5,
    "created_at": "2025-02-21T15:00:00Z"
  }
}
```

### Get Reviews for Freelancer
```http
GET /reviews/freelancer/:freelancerId
```

**Response:** `200 OK`
```json
{
  "count": 15,
  "average_rating": 4.8,
  "reviews": [
    {
      "id": 1,
      "freelancer_id": "uuid",
      "client_id": "uuid",
      "rating": 5,
      "comment": "Excellent work!",
      "created_at": "2025-02-21T15:00:00Z"
    }
  ]
}
```

---

## Messages Endpoints

### Send Message
```http
POST /messages
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "recipient_id": "uuid",
  "content": "Hello! Are you interested in the React project?"
}
```

**Response:** `201 Created`
```json
{
  "message": "Message sent",
  "data": {
    "id": 1,
    "sender_id": "uuid",
    "recipient_id": "uuid",
    "content": "Hello! Are you interested in the React project?",
    "sent_at": "2025-02-21T15:30:00Z"
  }
}
```

### Get Conversation with User
```http
GET /messages/conversation/:userId
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "count": 10,
  "messages": [
    {
      "id": 1,
      "sender_id": "uuid",
      "recipient_id": "uuid",
      "content": "Hello!",
      "sent_at": "2025-02-21T15:30:00Z"
    }
  ]
}
```

### Get Inbox
```http
GET /messages/inbox
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "count": 5,
  "conversations": [
    {
      "user_id": "uuid",
      "user_name": "John Doe",
      "last_message": "Looking forward to working with you",
      "last_message_time": "2025-02-21T15:30:00Z",
      "unread_count": 2
    }
  ]
}
```

---

## Admin Management Endpoints

### Get All Admins (Admin Only)
```http
GET /admins
Authorization: Bearer <admin_token>
```

**Response:** `200 OK`
```json
{
  "count": 3,
  "admins": [
    {
      "id": 1,
      "user_id": "uuid",
      "role_level": "superadmin",
      "created_at": "2025-01-01T00:00:00Z"
    }
  ]
}
```

---

## Notifications Endpoints

### Get My Notifications
```http
GET /notifications
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "count": 5,
  "unread": 2,
  "notifications": [
    {
      "id": 1,
      "user_id": "uuid",
      "message": "Your job application was accepted!",
      "type": "application_accepted",
      "is_read": false,
      "sent_on": "2025-02-21T16:00:00Z"
    }
  ]
}
```

---

## AI Skill Tests Endpoints

### Submit Skill Test (Freelancer Only)
```http
POST /ai-skill-tests
Authorization: Bearer <freelancer_token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "test_name": "React.js Advanced",
  "ai_score": 92
}
```

**Response:** `201 Created`
```json
{
  "message": "Test submitted",
  "test": {
    "id": 1,
    "test_name": "React.js Advanced",
    "ai_score": 92,
    "taken_on": "2025-02-21T16:30:00Z"
  }
}
```

---

## Orders Endpoints

### Get My Orders
```http
GET /orders
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "count": 5,
  "orders": [
    {
      "id": 1,
      "client_id": "uuid",
      "freelancer_id": "uuid",
      "job_id": 1,
      "start_date": "2025-02-20T10:00:00Z",
      "delivery_date": "2025-03-05T10:00:00Z",
      "status": "in-progress",
      "total_amount": 2000
    }
  ]
}
```

### Create Order
```http
POST /orders
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "client_id": "uuid",
  "freelancer_id": "uuid",
  "job_id": 1,
  "delivery_date": "2025-03-05T10:00:00Z",
  "total_amount": 2000
}
```

**Response:** `201 Created`
```json
{
  "message": "Order created",
  "order": {
    "id": 1,
    "status": "pending"
  }
}
```

### Complete Order
```http
PATCH /orders/:orderId/complete
Authorization: Bearer <client_token>
```

**Response:** `200 OK`
```json
{
  "message": "Order completed",
  "order": {
    "id": 1,
    "status": "completed",
    "completion_date": "2025-02-28T15:30:00Z"
  }
}
```

---

## Payments Endpoints

### Get All Payments
```http
GET /payments
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "count": 10,
  "payments": [
    {
      "id": 1,
      "order_id": 1,
      "client_id": "uuid",
      "amount": 2000,
      "method": "stripe",
      "status": "completed",
      "transaction_date": "2025-02-20T10:00:00Z"
    }
  ]
}
```

### Create Payment
```http
POST /payments
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "order_id": 1,
  "client_id": "uuid",
  "freelancer_id": "uuid",
  "amount": 2000,
  "method": "stripe"
}
```

**Response:** `201 Created`
```json
{
  "message": "Payment created",
  "payment": {
    "id": 1,
    "status": "pending"
  }
}
```

---

## Disputes Endpoints

### Create Dispute
```http
POST /disputes
Authorization: Bearer <token>
Content-Type: application/json
```

**Request Body:**
```json
{
  "order_id": 1,
  "raised_by": "client",
  "reason": "Freelancer did not deliver as agreed"
}
```

**Response:** `201 Created`
```json
{
  "message": "Dispute created",
  "dispute": {
    "id": 1,
    "status": "open",
    "created_at": "2025-02-21T14:30:00Z"
  }
}
```

---

## Error Responses

All endpoints may return error responses with standard HTTP status codes:

- `400` - Bad Request
- `401` - Unauthorized
- `403` - Forbidden
- `404` - Not Found
- `429` - Too Many Requests
- `500` - Server Error

## Rate Limiting

API limited to **300 requests per minute** per IP address.
