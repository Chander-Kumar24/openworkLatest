-- OpenWork Database Schema for Supabase
-- Complete 16-table schema for freelancing platform
-- Last Updated: February 27, 2026

-- 1. Users Table (Core user accounts)
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email VARCHAR(255) UNIQUE NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL CHECK (role IN ('freelancer', 'client', 'admin')),
    phone VARCHAR(20),
    location VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Freelancers Table (Freelancer-specific profiles)
CREATE TABLE freelancers (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    bio TEXT,
    skills JSON,
    experience_level VARCHAR(50) CHECK (experience_level IN ('entry', 'intermediate', 'expert')),
    hourly_rate DECIMAL(10, 2),
    portfolio_url VARCHAR(500),
    rating DECIMAL(3, 2) DEFAULT 0,
    total_earnings DECIMAL(15, 2) DEFAULT 0,
    total_jobs_completed INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. Clients Table (Client/company profiles)
CREATE TABLE clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    company_name VARCHAR(255),
    company_size VARCHAR(50),
    industry VARCHAR(100),
    website VARCHAR(500),
    total_spent DECIMAL(15, 2) DEFAULT 0,
    total_projects INTEGER DEFAULT 0,
    payment_verified BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 4. Jobs Table (Job postings by clients)
CREATE TABLE jobs (
    id SERIAL PRIMARY KEY,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100),
    budget DECIMAL(15, 2) NOT NULL,
    duration_days INTEGER,
    skills JSON,
    status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open', 'in-progress', 'completed', 'closed')),
    posted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 5. Job Applications Table (Proposals from freelancers)
CREATE TABLE job_applications (
    id SERIAL PRIMARY KEY,
    job_id INTEGER NOT NULL REFERENCES jobs(id) ON DELETE CASCADE,
    freelancer_id UUID NOT NULL REFERENCES freelancers(id) ON DELETE CASCADE,
    cover_letter TEXT NOT NULL,
    proposed_budget DECIMAL(15, 2) NOT NULL,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'withdrawn')),
    applied_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(job_id, freelancer_id)
);

-- 6. Open Offers Table (Gigs created by freelancers)
CREATE TABLE open_offers (
    id SERIAL PRIMARY KEY,
    freelancer_id UUID NOT NULL REFERENCES freelancers(id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    category VARCHAR(100),
    skills JSON,
    price DECIMAL(15, 2) NOT NULL,
    delivery_time_days INTEGER,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 7. Reviews Table (Client reviews of freelancers)
CREATE TABLE reviews (
    id SERIAL PRIMARY KEY,
    freelancer_id UUID NOT NULL REFERENCES freelancers(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    job_id INTEGER REFERENCES jobs(id) ON DELETE SET NULL,
    rating INTEGER NOT NULL CHECK (rating >= 1 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 8. Messages Table (User-to-user messaging)
CREATE TABLE messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipient_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    is_read BOOLEAN DEFAULT FALSE,
    sent_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 9. Orders Table (Contracts/agreements)
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    freelancer_id UUID NOT NULL REFERENCES freelancers(id) ON DELETE CASCADE,
    job_id INTEGER REFERENCES jobs(id) ON DELETE SET NULL,
    offer_id SERIAL REFERENCES open_offers(id) ON DELETE SET NULL,
    start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    delivery_date TIMESTAMP,
    completion_date TIMESTAMP,
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'in-progress', 'completed', 'cancelled')),
    total_amount DECIMAL(15, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 10. Payments Table (Payment transactions)
CREATE TABLE payments (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    freelancer_id UUID NOT NULL REFERENCES freelancers(id) ON DELETE CASCADE,
    amount DECIMAL(15, 2) NOT NULL,
    method VARCHAR(50),
    status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
    transaction_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 11. Disputes Table (Dispute management)
CREATE TABLE disputes (
    id SERIAL PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(id) ON DELETE CASCADE,
    raised_by VARCHAR(50) NOT NULL CHECK (raised_by IN ('client', 'freelancer')),
    reason TEXT NOT NULL,
    status VARCHAR(50) DEFAULT 'open' CHECK (status IN ('open', 'resolved', 'closed')),
    resolution_summary TEXT,
    resolved_at TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 12. Notifications Table (User notifications)
CREATE TABLE notifications (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    type VARCHAR(100),
    is_read BOOLEAN DEFAULT FALSE,
    sent_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 13. AI Skill Tests Table (Freelancer skill assessments)
CREATE TABLE ai_skill_tests (
    id SERIAL PRIMARY KEY,
    freelancer_id UUID NOT NULL REFERENCES freelancers(id) ON DELETE CASCADE,
    test_name VARCHAR(255) NOT NULL,
    ai_score INTEGER,
    taken_on TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 14. AI Recommendations Table (AI-powered matching)
CREATE TABLE ai_recommendations (
    id SERIAL PRIMARY KEY,
    client_id UUID NOT NULL REFERENCES clients(id) ON DELETE CASCADE,
    freelancer_id UUID NOT NULL REFERENCES freelancers(id) ON DELETE CASCADE,
    match_score DECIMAL(3, 2),
    algorithm_version VARCHAR(50),
    generated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 15. Activity Logs Table (System activity tracking)
CREATE TABLE activity_logs (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    action TEXT NOT NULL,
    ip_address VARCHAR(50),
    action_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 16. Admins Table (Admin user management)
CREATE TABLE admins (
    id SERIAL PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    role_level VARCHAR(50) DEFAULT 'admin' CHECK (role_level IN ('superadmin', 'admin', 'moderator')),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create Indexes for Performance
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_freelancers_user_id ON freelancers(user_id);
CREATE INDEX idx_freelancers_rating ON freelancers(rating);
CREATE INDEX idx_clients_user_id ON clients(user_id);
CREATE INDEX idx_jobs_client_id ON jobs(client_id);
CREATE INDEX idx_jobs_status ON jobs(status);
CREATE INDEX idx_jobs_category ON jobs(category);
CREATE INDEX idx_job_applications_job_id ON job_applications(job_id);
CREATE INDEX idx_job_applications_freelancer_id ON job_applications(freelancer_id);
CREATE INDEX idx_job_applications_status ON job_applications(status);
CREATE INDEX idx_open_offers_freelancer_id ON open_offers(freelancer_id);
CREATE INDEX idx_open_offers_category ON open_offers(category);
CREATE INDEX idx_reviews_freelancer_id ON reviews(freelancer_id);
CREATE INDEX idx_reviews_client_id ON reviews(client_id);
CREATE INDEX idx_reviews_job_id ON reviews(job_id);
CREATE INDEX idx_messages_sender_id ON messages(sender_id);
CREATE INDEX idx_messages_recipient_id ON messages(recipient_id);
CREATE INDEX idx_messages_is_read ON messages(is_read);
CREATE INDEX idx_orders_client_id ON orders(client_id);
CREATE INDEX idx_orders_freelancer_id ON orders(freelancer_id);
CREATE INDEX idx_orders_job_id ON orders(job_id);
CREATE INDEX idx_orders_status ON orders(status);
CREATE INDEX idx_payments_order_id ON payments(order_id);
CREATE INDEX idx_payments_client_id ON payments(client_id);
CREATE INDEX idx_payments_freelancer_id ON payments(freelancer_id);
CREATE INDEX idx_payments_status ON payments(status);
CREATE INDEX idx_disputes_order_id ON disputes(order_id);
CREATE INDEX idx_disputes_status ON disputes(status);
CREATE INDEX idx_notifications_user_id ON notifications(user_id);
CREATE INDEX idx_notifications_is_read ON notifications(is_read);
CREATE INDEX idx_ai_skill_tests_freelancer_id ON ai_skill_tests(freelancer_id);
CREATE INDEX idx_ai_recommendations_client_id ON ai_recommendations(client_id);
CREATE INDEX idx_ai_recommendations_freelancer_id ON ai_recommendations(freelancer_id);
CREATE INDEX idx_activity_logs_user_id ON activity_logs(user_id);
CREATE INDEX idx_activity_logs_action_time ON activity_logs(action_time);
CREATE INDEX idx_admins_user_id ON admins(user_id);

-- Enable Row Level Security (RLS) - Disabled for development (using custom JWT)
-- Uncomment these lines if you switch to Supabase Auth
-- ALTER TABLE users ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE freelancers ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE clients ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE jobs ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE job_applications ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE open_offers ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE messages ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE orders ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE disputes ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE ai_skill_tests ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE ai_recommendations ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- Disable RLS for Development (using custom JWT auth at application level)
-- Note: In production with Supabase Auth, enable RLS and uncomment policies below

-- ALTER TABLE users DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE freelancers DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE clients DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE jobs DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE job_applications DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE open_offers DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE reviews DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE messages DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE orders DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE payments DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE disputes DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE ai_skill_tests DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE ai_recommendations DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE activity_logs DISABLE ROW LEVEL SECURITY;
-- ALTER TABLE admins DISABLE ROW LEVEL SECURITY;

-- RLS Policies for Supabase Auth (if enabled)
-- Uncomment these if using Supabase Auth instead of custom JWT

-- Users Table: Allow insert (registration), read own data, update own data
-- CREATE POLICY users_allow_register ON users FOR INSERT WITH CHECK (true);
-- CREATE POLICY users_allow_self_read ON users FOR SELECT USING (auth.uid() = id);
-- CREATE POLICY users_allow_self_update ON users FOR UPDATE USING (auth.uid() = id);

-- Freelancers: Allow public read, users can insert/update their own
-- CREATE POLICY freelancers_allow_read ON freelancers FOR SELECT USING (true);
-- CREATE POLICY freelancers_allow_insert ON freelancers FOR INSERT WITH CHECK (true);
-- CREATE POLICY freelancers_allow_update ON freelancers FOR UPDATE USING (user_id = auth.uid());

-- Clients: Allow public read, users can insert/update their own
-- CREATE POLICY clients_allow_read ON clients FOR SELECT USING (true);
-- CREATE POLICY clients_allow_insert ON clients FOR INSERT WITH CHECK (true);
-- CREATE POLICY clients_allow_update ON clients FOR UPDATE USING (user_id = auth.uid());

-- Jobs: Allow public read, clients can insert/update/delete their own
-- CREATE POLICY jobs_allow_read ON jobs FOR SELECT USING (true);
-- CREATE POLICY jobs_allow_insert ON jobs FOR INSERT WITH CHECK (true);
-- CREATE POLICY jobs_allow_update ON jobs FOR UPDATE USING (client_id IN (SELECT id FROM clients WHERE user_id = auth.uid()));

-- Messages: Allow users to read their own conversations
-- CREATE POLICY messages_allow_read ON messages FOR SELECT USING (sender_id = auth.uid() OR recipient_id = auth.uid());
-- CREATE POLICY messages_allow_insert ON messages FOR INSERT WITH CHECK (sender_id = auth.uid());
