import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware, roleGuard } from '../middleware/auth.js';

const router = Router();

// Get all activity logs (admin only)
router.get('/', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { data: logs, error } = await supabase
            .from('activity_logs')
            .select('*')
            .order('action_time', { ascending: false });

        if (error) throw error;

        res.json({
            count: logs.length,
            logs
        });
    } catch (error) {
        next(error);
    }
});

// Get activity logs by user (admin only)
router.get('/user/:userId', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { data: logs, error } = await supabase
            .from('activity_logs')
            .select('*')
            .eq('user_id', req.params.userId)
            .order('action_time', { ascending: false });

        if (error) throw error;

        res.json({
            count: logs.length,
            logs
        });
    } catch (error) {
        next(error);
    }
});

// Add activity log (internal use)
router.post('/', authMiddleware, async (req, res, next) => {
    try {
        const { action, ip_address } = req.body;

        const { data: log, error } = await supabase
            .from('activity_logs')
            .insert([{
                user_id: req.user.id,
                action,
                ip_address,
                action_time: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({ message: 'Activity logged', log });
    } catch (error) {
        next(error);
    }
});

// Delete old logs (admin only)
router.delete('/before/:date', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { error } = await supabase
            .from('activity_logs')
            .delete()
            .lt('action_time', req.params.date);

        if (error) throw error;

        res.json({ message: 'Old logs deleted' });
    } catch (error) {
        next(error);
    }
});

export { router as activityLogRouter };
