import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware, roleGuard } from '../middleware/auth.js';

const router = Router();

// Get all AI skill tests
router.get('/', async (req, res, next) => {
    try {
        const { data: tests, error } = await supabase
            .from('ai_skill_tests')
            .select('*')
            .order('taken_on', { ascending: false });

        if (error) throw error;

        res.json({
            count: tests.length,
            tests
        });
    } catch (error) {
        next(error);
    }
});

// Get freelancer's tests
router.get('/freelancer/:freelancerId', async (req, res, next) => {
    try {
        const { data: tests, error } = await supabase
            .from('ai_skill_tests')
            .select('*')
            .eq('freelancer_id', req.params.freelancerId)
            .order('taken_on', { ascending: false });

        if (error) throw error;

        res.json({
            count: tests.length,
            tests
        });
    } catch (error) {
        next(error);
    }
});

// Get my tests (freelancer)
router.get('/my-tests', authMiddleware, roleGuard(['freelancer']), async (req, res, next) => {
    try {
        const { data: freelancer } = await supabase
            .from('freelancers')
            .select('id')
            .eq('user_id', req.user.id)
            .single();

        const { data: tests, error } = await supabase
            .from('ai_skill_tests')
            .select('*')
            .eq('freelancer_id', freelancer.id)
            .order('taken_on', { ascending: false });

        if (error) throw error;

        res.json({
            count: tests.length,
            tests
        });
    } catch (error) {
        next(error);
    }
});

// Create/submit test
router.post('/', authMiddleware, roleGuard(['freelancer']), async (req, res, next) => {
    try {
        const { test_name, ai_score } = req.body;

        const { data: freelancer } = await supabase
            .from('freelancers')
            .select('id')
            .eq('user_id', req.user.id)
            .single();

        const { data: test, error } = await supabase
            .from('ai_skill_tests')
            .insert([{
                freelancer_id: freelancer.id,
                test_name,
                ai_score,
                taken_on: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            message: 'Test submitted',
            test
        });
    } catch (error) {
        next(error);
    }
});

// Get test by ID
router.get('/:testId', async (req, res, next) => {
    try {
        const { data: test, error } = await supabase
            .from('ai_skill_tests')
            .select('*')
            .eq('id', req.params.testId)
            .single();

        if (error || !test) {
            return res.status(404).json({ error: 'Test not found' });
        }

        res.json({ test });
    } catch (error) {
        next(error);
    }
});

// Delete test
router.delete('/:testId', authMiddleware, roleGuard(['freelancer']), async (req, res, next) => {
    try {
        const { error } = await supabase
            .from('ai_skill_tests')
            .delete()
            .eq('id', req.params.testId);

        if (error) throw error;

        res.json({ message: 'Test deleted' });
    } catch (error) {
        next(error);
    }
});

export { router as aiSkillTestsRouter };
