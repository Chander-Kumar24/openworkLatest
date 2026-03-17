import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware, roleGuard } from '../middleware/auth.js';
import { z } from 'zod';

const router = Router();

const updateUserSchema = z.object({
    name: z.string().min(2).optional(),
    phone: z.string().optional(),
    profile_image: z.string().optional(),
    bio: z.string().optional(),
});

// Get user by ID
router.get('/:userId', async (req, res, next) => {
    try {
        const { data: user, error } = await supabase
            .from('users')
            .select('id, email, name, role, phone, profile_image, created_at, completed_orders')
            .eq('id', req.params.userId)
            .single();

        if (error || !user) {
            return res.status(404).json({ error: 'User not found' });
        }

        res.json({ user });
    } catch (error) {
        next(error);
    }
});

// Get all users (admin only)
router.get('/', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { data: users, error } = await supabase
            .from('users')
            .select('*');

        if (error) throw error;

        res.json({
            count: users.length,
            users: users.map(u => ({
                id: u.id,
                email: u.email,
                full_name: u.full_name,
                role: u.role,
                created_at: u.created_at,
                is_active: u.is_active
            }))
        });
    } catch (error) {
        next(error);
    }
});

// Update current user
router.put('/profile', authMiddleware, async (req, res, next) => {
    try {
        const validated = updateUserSchema.parse(req.body);

        const { data: user, error } = await supabase
            .from('users')
            .update(validated)
            .eq('id', req.user.id)
            .select()
            .single();

        if (error) throw error;

        res.json({
            message: 'Profile updated successfully',
            user
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validation error', details: error.errors });
        }
        next(error);
    }
});

// Suspend user (admin only)
router.patch('/:userId/suspend', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { data: user, error } = await supabase
            .from('users')
            .update({ suspended_status: true })
            .eq('id', req.params.userId)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'User suspended', user });
    } catch (error) {
        next(error);
    }
});

// Unsuspend user (admin only)
router.patch('/:userId/unsuspend', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { data: user, error } = await supabase
            .from('users')
            .update({ suspended_status: false })
            .eq('id', req.params.userId)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'User unsuspended', user });
    } catch (error) {
        next(error);
    }
});

// Delete user (admin only)
router.delete('/:userId', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { error } = await supabase
            .from('users')
            .delete()
            .eq('id', req.params.userId);

        if (error) throw error;

        res.json({ message: 'User deleted successfully' });
    } catch (error) {
        next(error);
    }
});

export { router as usersRouter };
