import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware, roleGuard } from '../middleware/auth.js';
import { z } from 'zod';

const router = Router();

const updateFreelancerSchema = z.object({
    bio: z.string().optional(),
    skills: z.string().optional(),
    experience_level: z.enum(['entry', 'mid-level', 'senior']).optional(),
    hourly_rate: z.number().positive().optional(),
    portfolio_link: z.string().url().optional(),
});

// Get all freelancers
router.get('/', async (req, res, next) => {
    try {
        const { data: freelancers, error } = await supabase
            .from('freelancers')
            .select(`
                *,
                users:user_id(id,name, profile_image, created_at)
            `);

        if (error) throw error;

        res.json({
            count: freelancers.length,
            freelancers
        });
    } catch (error) {
        next(error);
    }
});

// Get freelancer by ID
router.get('/:freelancerId', async (req, res, next) => {
    try {
        const { data: freelancer, error } = await supabase
            .from('freelancers')
            .select(`
                *,
                users:user_id(id, name, email, phone, profile_image, created_at)
            `)
            .eq('id', req.params.freelancerId)
            .single();

        if (error || !freelancer) {
            return res.status(404).json({ error: 'Freelancer not found' });
        }

        res.json({ freelancer });
    } catch (error) {
        next(error);
    }
});

// Get current freelancer profile
router.get('/profile/me', authMiddleware, roleGuard(['freelancer']), async (req, res, next) => {
    try {
        const { data: freelancer, error } = await supabase
            .from('freelancers')
            .select('*')
            .eq('user_id', req.user.id)
            .single();

        if (error || !freelancer) {
            return res.status(404).json({ error: 'Freelancer profile not found' });
        }

        res.json({ freelancer });
    } catch (error) {
        next(error);
    }
});

// Update freelancer profile
router.put('/profile', authMiddleware, roleGuard(['freelancer']), async (req, res, next) => {
    try {
        const validated = updateFreelancerSchema.parse(req.body);

        const { data: freelancer, error } = await supabase
            .from('freelancers')
            .update(validated)
            .eq('user_id', req.user.id)
            .select()
            .single();

        if (error) throw error;

        res.json({
            message: 'Profile updated successfully',
            freelancer
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validation error', details: error.errors });
        }
        next(error);
    }
});

// Search freelancers by skill
router.get('/search/skills', async (req, res, next) => {
    try {
        const { skill } = req.query;

        if (!skill) {
            return res.status(400).json({ error: 'Skill parameter is required' });
        }

        const { data: freelancers, error } = await supabase
            .from('freelancers')
            .select(`
                *,
                users:user_id(id, name, profile_image)
            `)
            .ilike('skills', `%${skill}%`);

        if (error) throw error;

        res.json({
            count: freelancers.length,
            freelancers
        });
    } catch (error) {
        next(error);
    }
});

// Get top rated freelancers
router.get('/top-rated', async (req, res, next) => {
    try {
        const limit = req.query.limit || 10;

        const { data: freelancers, error } = await supabase
            .from('freelancers')
            .select(`
                *,
                users:user_id(id, name, profile_image),
                reviews(avg_rating:rating)
            `)
            .order('ai_skill_score', { ascending: false })
            .limit(limit);

        if (error) throw error;

        res.json({
            count: freelancers.length,
            freelancers
        });
    } catch (error) {
        next(error);
    }
});

export { router as freelancersRouter };
