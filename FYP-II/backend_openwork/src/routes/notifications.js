import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// Get notifications for current user
router.get('/', authMiddleware, async (req, res, next) => {
    try {
        const { data: notifications, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', req.user.id)
            .order('sent_on', { ascending: false });

        if (error) throw error;

        // Count unread
        const unread = notifications.filter(n => !n.is_read).length;

        res.json({
            count: notifications.length,
            unread,
            notifications
        });
    } catch (error) {
        next(error);
    }
});

// Get unread notifications only
router.get('/unread', authMiddleware, async (req, res, next) => {
    try {
        const { data: notifications, error } = await supabase
            .from('notifications')
            .select('*')
            .eq('user_id', req.user.id)
            .eq('is_read', false)
            .order('sent_on', { ascending: false });

        if (error) throw error;

        res.json({
            count: notifications.length,
            notifications
        });
    } catch (error) {
        next(error);
    }
});

// Mark notification as read
router.patch('/:notificationId/read', authMiddleware, async (req, res, next) => {
    try {
        const { data: notification, error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('id', req.params.notificationId)
            .eq('user_id', req.user.id)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'Marked as read', notification });
    } catch (error) {
        next(error);
    }
});

// Mark all as read
router.patch('/mark-all/read', authMiddleware, async (req, res, next) => {
    try {
        const { error } = await supabase
            .from('notifications')
            .update({ is_read: true })
            .eq('user_id', req.user.id);

        if (error) throw error;

        res.json({ message: 'All marked as read' });
    } catch (error) {
        next(error);
    }
});

// Delete notification
router.delete('/:notificationId', authMiddleware, async (req, res, next) => {
    try {
        const { error } = await supabase
            .from('notifications')
            .delete()
            .eq('id', req.params.notificationId)
            .eq('user_id', req.user.id);

        if (error) throw error;

        res.json({ message: 'Notification deleted' });
    } catch (error) {
        next(error);
    }
});

export { router as notificationsRouter };
