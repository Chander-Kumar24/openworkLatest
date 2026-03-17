/**
 * Validation schemas for API requests using Zod
 */
import { z } from 'zod';

// Auth schemas
export const authSchemas = {
    register: z.object({
        email: z.string().email('Invalid email address'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
        full_name: z.string().min(2, 'Full name must be at least 2 characters'),
        role: z.enum(['client', 'freelancer'], { errorMap: () => ({ message: 'Invalid role' }) }),
        phone: z.string().optional(),
    }),
    login: z.object({
        email: z.string().email('Invalid email address'),
        password: z.string().min(6, 'Password must be at least 6 characters'),
    }),
};

// User schemas
export const userSchemas = {
    updateProfile: z.object({
        name: z.string().min(2).optional(),
        phone: z.string().optional(),
        profile_image: z.string().url().optional(),
        bio: z.string().optional(),
    }),
};

// Freelancer schemas
export const freelancerSchemas = {
    updateProfile: z.object({
        bio: z.string().optional(),
        skills: z.string().optional(),
        experience_level: z.enum(['entry', 'mid-level', 'senior']).optional(),
        hourly_rate: z.number().positive('Hourly rate must be positive').optional(),
        portfolio_link: z.string().url('Invalid URL').optional(),
    }),
};

// Client schemas
export const clientSchemas = {
    updateProfile: z.object({
        company_name: z.string().min(2).optional(),
        organization_type: z.string().optional(),
        bio: z.string().optional(),
        location: z.string().optional(),
    }),
};

// Project schemas
export const projectSchemas = {
    create: z.object({
        title: z.string().min(3, 'Title must be at least 3 characters').max(255),
        description: z.string().min(10, 'Description must be at least 10 characters'),
        budget: z.number().positive('Budget must be positive'),
        deadline: z.string().datetime('Invalid deadline date'),
        skills_required: z.string(),
        category: z.string().min(2, 'Category must be at least 2 characters'),
    }),
    update: z.object({
        title: z.string().min(3).max(255).optional(),
        description: z.string().min(10).optional(),
        budget: z.number().positive().optional(),
        deadline: z.string().datetime().optional(),
        status: z.enum(['open', 'in-progress', 'completed', 'cancelled']).optional(),
    }),
};

// Bid schemas
export const bidSchemas = {
    create: z.object({
        project_id: z.number().positive('Invalid project ID'),
        proposed_amount: z.number().positive('Amount must be positive'),
        cover_letter: z.string().min(20, 'Cover letter must be at least 20 characters'),
    }),
    update: z.object({
        proposed_amount: z.number().positive().optional(),
        cover_letter: z.string().min(20).optional(),
        status: z.enum(['pending', 'accepted', 'rejected', 'completed']).optional(),
    }),
};

// Review schemas
export const reviewSchemas = {
    create: z.object({
        freelancer_id: z.number().positive('Invalid freelancer ID'),
        bid_id: z.number().positive('Invalid bid ID'),
        rating: z.number().min(1).max(5, 'Rating must be between 1 and 5'),
        comment: z.string().min(10, 'Comment must be at least 10 characters'),
    }),
};

// Message schemas
export const messageSchemas = {
    create: z.object({
        recipient_id: z.number().positive('Invalid recipient ID'),
        project_id: z.number().positive().optional(),
        content: z.string().min(1, 'Message cannot be empty').max(5000),
    }),
};
