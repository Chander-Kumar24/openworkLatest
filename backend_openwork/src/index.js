import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import rateLimit from 'express-rate-limit';
import { authRouter } from './routes/auth.js';
import { usersRouter } from './routes/users.js';
import { freelancersRouter } from './routes/freelancers.js';
import { clientsRouter } from './routes/clients.js';
import { reviewsRouter } from './routes/reviews.js';
import { messagesRouter } from './routes/messages.js';
import { adminsRouter } from './routes/admins.js';
import { activityLogRouter } from './routes/activityLog.js';
import { notificationsRouter } from './routes/notifications.js';
import { jobsRouter } from './routes/jobs.js';
import { jobApplicationsRouter } from './routes/jobApplications.js';
import { openOffersRouter } from './routes/openOffers.js';
import { aiSkillTestsRouter } from './routes/aiSkillTests.js';
import { aiRecommendationsRouter } from './routes/aiRecommendations.js';
import { ordersRouter } from './routes/orders.js';
import { paymentsRouter } from './routes/payments.js';
import { disputesRouter } from './routes/disputes.js';
import { errorHandler } from './middleware/errorHandler.js';

dotenv.config();

const app = express();

// Middleware
const corsOrigin = process.env.CORS_ORIGIN || '*';
const isDev = (process.env.NODE_ENV || 'development') === 'development';

const allowedOrigins = corsOrigin === '*'
    ? []
    : corsOrigin.split(',').map((origin) => origin.trim()).filter(Boolean);

app.use(cors({
    origin: (origin, callback) => {
        // Allow non-browser and same-origin requests.
        if (!origin) return callback(null, true);

        // In development, allow any localhost port (e.g. Vite auto-ports 5173/5174/5175...).
        if (isDev && /^http:\/\/localhost:\d+$/.test(origin)) {
            return callback(null, true);
        }

        if (corsOrigin === '*') {
            return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error('Not allowed by CORS'));
    },
    credentials: true
}));

app.use(express.json({ limit: '5mb' }));

const limiter = rateLimit({
    windowMs: 60 * 1000,
    max: 300,
    message: 'Too many requests, please try again later'
});
app.use(limiter);

// Routes
app.use('/api/auth', authRouter);
app.use('/api/users', usersRouter);
app.use('/api/freelancers', freelancersRouter);
app.use('/api/clients', clientsRouter);
app.use('/api/reviews', reviewsRouter);
app.use('/api/messages', messagesRouter);
app.use('/api/admins', adminsRouter);
app.use('/api/activity-logs', activityLogRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/jobs', jobsRouter);
app.use('/api/job-applications', jobApplicationsRouter);
app.use('/api/open-offers', openOffersRouter);
app.use('/api/ai-skill-tests', aiSkillTestsRouter);
app.use('/api/ai-recommendations', aiRecommendationsRouter);
app.use('/api/orders', ordersRouter);
app.use('/api/payments', paymentsRouter);
app.use('/api/disputes', disputesRouter);

// Health check
app.get('/health', (req, res) => {
    res.json({
        name: 'OpenWork API',
        status: 'ok',
        uptime: process.uptime(),
        timestamp: new Date().toISOString()
    });
});

// Welcome
app.get('/', (req, res) => {
    res.send(`
        <html>
            <head>  
                <meta charset="UTF-8">
                <meta name="viewport" content="width=device-width, initial-scale=1.0">
                <title>OpenWork API</title>
                <style>
                    body {
                        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
                        max-width: 900px;
                        margin: 0 auto;
                        padding: 40px 20px;
                        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                        min-height: 100vh;
                    }
                    .container {
                        background: white;
                        border-radius: 10px;
                        padding: 40px;
                        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
                    }
                    h1 {
                        color: #667eea;
                        margin: 0 0 20px 0;
                    }
                    p {
                        color: #555;
                        line-height: 1.6;
                    }
                    .endpoints {
                        background: #f5f5f5;
                        border-radius: 5px;
                        padding: 20px;
                        margin: 20px 0;
                    }
                    .endpoint {
                        margin: 10px 0;
                        font-family: 'Courier New', monospace;
                        color: #667eea;
                    }
                    a {
                        color: #667eea;
                        text-decoration: none;
                    }
                    a:hover {
                        text-decoration: underline;
                    }
                </style>
            </head>
            <body>
                <div class="container">
                    <h1>🚀 OpenWork API</h1>
                    <p>Welcome to the OpenWork freelancing platform API. This is a complete Express + Supabase backend.</p>
                    
                    <h2>Available Endpoints (19 Routes, 100+ Endpoints)</h2>
                    <div class="endpoints">
                        <strong style="color: #667eea;">Authentication (4)</strong>
                        <div class="endpoint">POST /api/auth/register - Register new user</div>
                        <div class="endpoint">POST /api/auth/login - Login user</div>
                        <div class="endpoint">GET /api/auth/me - Get current user (requires auth)</div>
                        <div class="endpoint">POST /api/auth/logout - Logout (requires auth)</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">Users (5)</strong>
                        <div class="endpoint">GET /api/users - Get all users (admin only)</div>
                        <div class="endpoint">GET /api/users/:userId - Get user by ID</div>
                        <div class="endpoint">PUT /api/users/:userId - Update user</div>
                        <div class="endpoint">DELETE /api/users/:userId - Delete user (admin only)</div>
                        <div class="endpoint">GET /api/users/role/:role - Get users by role</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">Freelancers (6)</strong>
                        <div class="endpoint">GET /api/freelancers - Get all freelancers</div>
                        <div class="endpoint">GET /api/freelancers/:freelancerId - Get freelancer details</div>
                        <div class="endpoint">GET /api/freelancers/me - Get current freelancer profile</div>
                        <div class="endpoint">PUT /api/freelancers/me - Update freelancer profile</div>
                        <div class="endpoint">GET /api/freelancers/search - Search freelancers by skill</div>
                        <div class="endpoint">GET /api/freelancers/top-rated - Get top rated freelancers</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">Clients (5)</strong>
                        <div class="endpoint">GET /api/clients - Get all clients</div>
                        <div class="endpoint">GET /api/clients/:clientId - Get client details</div>
                        <div class="endpoint">GET /api/clients/me - Get current client profile</div>
                        <div class="endpoint">PUT /api/clients/me - Update client profile</div>
                        <div class="endpoint">GET /api/clients/:clientId/jobs - Get client's jobs</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">Jobs (6)</strong>
                        <div class="endpoint">POST /api/jobs - Create job (client only)</div>
                        <div class="endpoint">GET /api/jobs - Get all jobs</div>
                        <div class="endpoint">GET /api/jobs/:jobId - Get job details</div>
                        <div class="endpoint">PUT /api/jobs/:jobId - Update job</div>
                        <div class="endpoint">PATCH /api/jobs/:jobId/status - Update job status</div>
                        <div class="endpoint">DELETE /api/jobs/:jobId - Delete job</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">Job Applications (6)</strong>
                        <div class="endpoint">POST /api/job-applications - Submit application (freelancer only)</div>
                        <div class="endpoint">GET /api/job-applications/job/:jobId - Get job applications</div>
                        <div class="endpoint">GET /api/job-applications/me - Get my applications</div>
                        <div class="endpoint">PATCH /api/job-applications/:appId/accept - Accept application</div>
                        <div class="endpoint">PATCH /api/job-applications/:appId/reject - Reject application</div>
                        <div class="endpoint">DELETE /api/job-applications/:appId - Delete application</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">Open Offers (7)</strong>
                        <div class="endpoint">GET /api/open-offers - Get all offers</div>
                        <div class="endpoint">GET /api/open-offers/:offerId - Get offer details</div>
                        <div class="endpoint">GET /api/open-offers/me - Get my offers (freelancer)</div>
                        <div class="endpoint">POST /api/open-offers - Create offer (freelancer only)</div>
                        <div class="endpoint">PUT /api/open-offers/:offerId - Update offer</div>
                        <div class="endpoint">PATCH /api/open-offers/:offerId/status - Update status</div>
                        <div class="endpoint">DELETE /api/open-offers/:offerId - Delete offer</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">Orders (5)</strong>
                        <div class="endpoint">POST /api/orders - Create order</div>
                        <div class="endpoint">GET /api/orders - Get orders</div>
                        <div class="endpoint">GET /api/orders/:orderId - Get order details</div>
                        <div class="endpoint">PUT /api/orders/:orderId - Update order</div>
                        <div class="endpoint">PATCH /api/orders/:orderId/status - Update status</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">Reviews (3)</strong>
                        <div class="endpoint">POST /api/reviews - Create review (client only)</div>
                        <div class="endpoint">GET /api/reviews/freelancer/:freelancerId - Get freelancer reviews</div>
                        <div class="endpoint">GET /api/reviews/me - Get my reviews</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">Messages (4)</strong>
                        <div class="endpoint">POST /api/messages - Send message</div>
                        <div class="endpoint">GET /api/messages/conversation/:userId - Get conversation</div>
                        <div class="endpoint">GET /api/messages/inbox - Get inbox</div>
                        <div class="endpoint">PATCH /api/messages/:messageId/read - Mark as read</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">Payments (6)</strong>
                        <div class="endpoint">POST /api/payments - Create payment</div>
                        <div class="endpoint">GET /api/payments - Get payments</div>
                        <div class="endpoint">GET /api/payments/:paymentId - Get payment details</div>
                        <div class="endpoint">PATCH /api/payments/:paymentId/status - Update status</div>
                        <div class="endpoint">GET /api/payments/order/:orderId - Get order payments</div>
                        <div class="endpoint">POST /api/payments/refund - Process refund</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">Disputes (6)</strong>
                        <div class="endpoint">POST /api/disputes - Raise dispute</div>
                        <div class="endpoint">GET /api/disputes - Get disputes</div>
                        <div class="endpoint">GET /api/disputes/:disputeId - Get dispute details</div>
                        <div class="endpoint">PATCH /api/disputes/:disputeId/status - Update status</div>
                        <div class="endpoint">PUT /api/disputes/:disputeId - Update dispute</div>
                        <div class="endpoint">POST /api/disputes/:disputeId/resolve - Resolve dispute</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">Notifications (5)</strong>
                        <div class="endpoint">GET /api/notifications - Get notifications</div>
                        <div class="endpoint">POST /api/notifications - Create notification</div>
                        <div class="endpoint">PATCH /api/notifications/:notifId/read - Mark as read</div>
                        <div class="endpoint">DELETE /api/notifications/:notifId - Delete notification</div>
                        <div class="endpoint">GET /api/notifications/unread - Get unread count</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">AI Skill Tests (5+)</strong>
                        <div class="endpoint">POST /api/ai-skill-tests - Create test</div>
                        <div class="endpoint">GET /api/ai-skill-tests - Get tests</div>
                        <div class="endpoint">GET /api/ai-skill-tests/:testId - Get test details</div>
                        <div class="endpoint">POST /api/ai-skill-tests/:testId/submit - Submit answers</div>
                        <div class="endpoint">GET /api/ai-skill-tests/freelancer/:freelancerId - Get freelancer tests</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">AI Recommendations (5+)</strong>
                        <div class="endpoint">POST /api/ai-recommendations - Generate recommendations</div>
                        <div class="endpoint">GET /api/ai-recommendations - Get recommendations</div>
                        <div class="endpoint">GET /api/ai-recommendations/job/:jobId - Get matches for job</div>
                        <div class="endpoint">GET /api/ai-recommendations/freelancer/:freelancerId - Get recommended jobs</div>
                        <div class="endpoint">POST /api/ai-recommendations/rate - Rate recommendation</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">Activity Logs (3)</strong>
                        <div class="endpoint">GET /api/activity-logs - Get activity logs (admin)</div>
                        <div class="endpoint">POST /api/activity-logs - Log activity (internal)</div>
                        <div class="endpoint">GET /api/activity-logs/user/:userId - Get user activity</div>
                        
                        <hr style="margin: 15px 0; border: none; border-top: 1px solid #ddd;">
                        <strong style="color: #667eea;">Admins (5)</strong>
                        <div class="endpoint">GET /api/admins - Get admins (superadmin only)</div>
                        <div class="endpoint">POST /api/admins - Create admin</div>
                        <div class="endpoint">PATCH /api/admins/:adminId/role - Change role</div>
                        <div class="endpoint">DELETE /api/admins/:adminId - Remove admin</div>
                        <div class="endpoint">POST /api/admins/action - Log admin action</div>
                    </div>
                    
                    <h2>Documentation</h2>
                    <ul>
                        <li><a href="/API_DOCS.md">API Documentation</a> - Complete API reference</li>
                        <li><a href="/QUICKSTART.md">Quick Start Guide</a> - Setup and testing guide</li>
                        <li><a href="/README.md">README</a> - Project overview</li>
                    </ul>
                    
                    <h2>Quick Start</h2>
                    <p>1. Copy <code>.env.example</code> to <code>.env</code> and add your Supabase credentials</p>
                    <p>2. Run <code>npm install</code> to install dependencies</p>
                    <p>3. Run <code>npm run dev</code> to start development server</p>
                    <p>4. Check <a href="/health">/health</a> for API status</p>
                </div>
            </body>
        </html>
    `);
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({ error: 'Route not found' });
});

// Error handler (must be last)
app.use(errorHandler);

const port = process.env.PORT || 3000;
app.listen(port, () => {
    console.log(`✅ OpenWork API listening on port ${port}`);
    console.log(`📝 Docs available at http://localhost:${port}/`);
    console.log(`🔧 Environment: ${process.env.NODE_ENV || 'development'}`);
});