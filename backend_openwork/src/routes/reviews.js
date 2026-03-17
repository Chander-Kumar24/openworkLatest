import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware, roleGuard } from '../middleware/auth.js';
import { z } from 'zod';

const router = Router();

const createReviewSchema = z.object({
    freelancer_id: z.number(),
    bid_id: z.number(),
    rating: z.number().min(1).max(5),
    comment: z.string().min(10),
});

// Create review (client only)
router.post('/', authMiddleware, roleGuard(['client']), async (req, res, next) => {
    try {
        const validated = createReviewSchema.parse(req.body);

        const { data: client } = await supabase
            .from('clients')
            .select('id')
            .eq('user_id', req.user.id)
            .single();

        // Verify bid ownership
        const { data: bid } = await supabase
            .from('bids')
            .select('*, projects(client_id)')
            .eq('id', validated.bid_id)
            .single();

        if (!bid || bid.projects.client_id !== client.id) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        // Check for existing review
        const { data: existingReview } = await supabase
            .from('reviews')
            .select('id')
            .eq('bid_id', validated.bid_id)
            .single();

        if (existingReview) {
            return res.status(400).json({ error: 'Review already exists for this bid' });
        }

        const { data: review, error } = await supabase
            .from('reviews')
            .insert([{
                ...validated,
                client_id: client.id,
                created_at: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            message: 'Review submitted successfully',
            review
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validation error', details: error.errors });
        }
        next(error);
    }
});

// Get reviews for freelancer
router.get('/freelancer/:freelancerId', async (req, res, next) => {
    try {
        const { data: reviews, error } = await supabase
            .from('reviews')
            .select(`
                *,
                clients(user_id, company_name)
            `)
            .eq('freelancer_id', req.params.freelancerId)
            .order('created_at', { ascending: false });

        if (error) throw error;

        const avgRating = reviews.length > 0
            ? (reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length).toFixed(2)
            : 0;

        res.json({
            count: reviews.length,
            average_rating: avgRating,
            reviews
        });
    } catch (error) {
        next(error);
    }
});

// Get my reviews (freelancer)
router.get('/my-reviews', authMiddleware, roleGuard(['freelancer']), async (req, res, next) => {
    try {
        const { data: freelancer } = await supabase
            .from('freelancers')
            .select('id')
            .eq('user_id', req.user.id)
            .single();

        const { data: reviews, error } = await supabase
            .from('reviews')
            .select(`
                *,
                clients(user_id, company_name),
                bids(projects(title))
            `)
            .eq('freelancer_id', freelancer.id)
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json({
            count: reviews.length,
            reviews
        });
    } catch (error) {
        next(error);
    }
});

export { router as reviewsRouter };
