import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware, roleGuard } from '../middleware/auth.js';
import { z } from 'zod';

const router = Router();

// Get all admins (admin only)
router.get('/', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { data: admins, error } = await supabase
            .from('admins')
            .select('*');

        if (error) throw error;

        res.json({
            count: admins.length,
            admins
        });
    } catch (error) {
        next(error);
    }
});

// Get admin by ID (admin only)
router.get('/:adminId', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { data: admin, error } = await supabase
            .from('admins')
            .select('*')
            .eq('id', req.params.adminId)
            .single();

        if (error || !admin) {
            return res.status(404).json({ error: 'Admin not found' });
        }

        res.json({ admin });
    } catch (error) {
        next(error);
    }
});

// Create admin (superadmin only)
router.post('/', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { user_id, role_level } = req.body;

        const { data: admin, error } = await supabase
            .from('admins')
            .insert([{
                user_id,
                role_level: role_level || 'admin'
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            message: 'Admin created successfully',
            admin
        });
    } catch (error) {
        next(error);
    }
});

// Update admin (admin only)
router.put('/:adminId', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { role_level } = req.body;

        const { data: admin, error } = await supabase
            .from('admins')
            .update({ role_level })
            .eq('id', req.params.adminId)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'Admin updated', admin });
    } catch (error) {
        next(error);
    }
});

// Delete admin (admin only)
router.delete('/:adminId', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { error } = await supabase
            .from('admins')
            .delete()
            .eq('id', req.params.adminId);

        if (error) throw error;

        res.json({ message: 'Admin deleted' });
    } catch (error) {
        next(error);
    }
});

export { router as adminsRouter };
