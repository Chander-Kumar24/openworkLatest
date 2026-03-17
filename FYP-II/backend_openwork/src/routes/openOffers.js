import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware, roleGuard } from '../middleware/auth.js';

const router = Router();

// Get all open offers
router.get('/', async (req, res, next) => {
    try {
        const { data: offers, error } = await supabase
            .from('open_offers')
            .select('*, freelancers(user_id, skills)')
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json({
            count: offers.length,
            offers
        });
    } catch (error) {
        next(error);
    }
});

// Get offer by ID
router.get('/:offerId', async (req, res, next) => {
    try {
        const { data: offer, error } = await supabase
            .from('open_offers')
            .select('*, freelancers(user_id, skills, experience_level)')
            .eq('id', req.params.offerId)
            .single();

        if (error || !offer) {
            return res.status(404).json({ error: 'Offer not found' });
        }

        res.json({ offer });
    } catch (error) {
        next(error);
    }
});

// Get freelancer's offers
router.get('/freelancer/my-offers', authMiddleware, roleGuard(['freelancer']), async (req, res, next) => {
    try {
        const { data: freelancer } = await supabase
            .from('freelancers')
            .select('id')
            .eq('user_id', req.user.id)
            .single();

        const { data: offers, error } = await supabase
            .from('open_offers')
            .select('*')
            .eq('freelancer_id', freelancer.id)
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json({
            count: offers.length,
            offers
        });
    } catch (error) {
        next(error);
    }
});

// Create offer (freelancer only)
router.post('/', authMiddleware, roleGuard(['freelancer']), async (req, res, next) => {
    try {
        const { title, description, category, skills, price, delivery_time_days } = req.body;

        const { data: freelancer } = await supabase
            .from('freelancers')
            .select('id')
            .eq('user_id', req.user.id)
            .single();

        if (!freelancer) {
            return res.status(404).json({ error: 'Freelancer profile not found' });
        }

        const { data: offer, error } = await supabase
            .from('open_offers')
            .insert([{
                freelancer_id: freelancer.id,
                title,
                description,
                category,
                skills,
                price,
                delivery_time_days,
                created_at: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            message: 'Offer created',
            offer
        });
    } catch (error) {
        next(error);
    }
});

// Update offer
router.put('/:offerId', authMiddleware, roleGuard(['freelancer']), async (req, res, next) => {
    try {
        const { data: updated, error } = await supabase
            .from('open_offers')
            .update(req.body)
            .eq('id', req.params.offerId)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'Offer updated', offer: updated });
    } catch (error) {
        next(error);
    }
});

// Delete offer
router.delete('/:offerId', authMiddleware, roleGuard(['freelancer']), async (req, res, next) => {
    try {
        const { error } = await supabase
            .from('open_offers')
            .delete()
            .eq('id', req.params.offerId);

        if (error) throw error;

        res.json({ message: 'Offer deleted' });
    } catch (error) {
        next(error);
    }
});

export { router as openOffersRouter };
