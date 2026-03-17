import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware, roleGuard } from '../middleware/auth.js';

const router = Router();

// Get all AI recommendations
router.get('/', authMiddleware, async (req, res, next) => {
    try {
        const { data: recommendations, error } = await supabase
            .from('ai_recommendations')
            .select('*')
            .order('generated_at', { ascending: false });

        if (error) throw error;

        res.json({
            count: recommendations.length,
            recommendations
        });
    } catch (error) {
        next(error);
    }
});

// Get recommendations for client
router.get('/client/:clientId', async (req, res, next) => {
    try {
        const { data: recommendations, error } = await supabase
            .from('ai_recommendations')
            .select('*, freelancers(user_id, skills, hourly_rate)')
            .eq('client_id', req.params.clientId)
            .order('match_score', { ascending: false });

        if (error) throw error;

        res.json({
            count: recommendations.length,
            recommendations
        });
    } catch (error) {
        next(error);
    }
});

// Get my recommendations (client)
router.get('/my-recommendations', authMiddleware, roleGuard(['client']), async (req, res, next) => {
    try {
        const { data: client } = await supabase
            .from('clients')
            .select('id')
            .eq('user_id', req.user.id)
            .single();

        const { data: recommendations, error } = await supabase
            .from('ai_recommendations')
            .select('*, freelancers(user_id, skills, hourly_rate)')
            .eq('client_id', client.id)
            .order('match_score', { ascending: false });

        if (error) throw error;

        res.json({
            count: recommendations.length,
            recommendations
        });
    } catch (error) {
        next(error);
    }
});

// Generate recommendations (admin/system)
router.post('/generate', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { client_id, freelancer_id, match_score, algorithm_version } = req.body;

        const { data: recommendation, error } = await supabase
            .from('ai_recommendations')
            .insert([{
                client_id,
                freelancer_id,
                match_score,
                algorithm_version,
                generated_at: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            message: 'Recommendation generated',
            recommendation
        });
    } catch (error) {
        next(error);
    }
});

// Get recommendation by ID
router.get('/:recommendationId', async (req, res, next) => {
    try {
        const { data: recommendation, error } = await supabase
            .from('ai_recommendations')
            .select('*')
            .eq('id', req.params.recommendationId)
            .single();

        if (error || !recommendation) {
            return res.status(404).json({ error: 'Recommendation not found' });
        }

        res.json({ recommendation });
    } catch (error) {
        next(error);
    }
});

// Delete recommendation
router.delete('/:recommendationId', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { error } = await supabase
            .from('ai_recommendations')
            .delete()
            .eq('id', req.params.recommendationId);

        if (error) throw error;

        res.json({ message: 'Recommendation deleted' });
    } catch (error) {
        next(error);
    }
});

export { router as aiRecommendationsRouter };
