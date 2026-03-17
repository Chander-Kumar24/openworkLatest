import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware, roleGuard } from '../middleware/auth.js';
import { z } from 'zod';

const router = Router();

const updateClientSchema = z.object({
    company_name: z.string().optional(),
    organization_type: z.string().optional(),
    bio: z.string().optional(),
    location: z.string().optional(),
});

// Get all clients
router.get('/', async (req, res, next) => {
    try {
        const { data: clients, error } = await supabase
            .from('clients')
            .select(`
                *,
                users:user_id(id, name, email, profile_image)
            `);

        if (error) throw error;

        res.json({
            count: clients.length,
            clients
        });
    } catch (error) {
        next(error);
    }
});

// Get client by ID
router.get('/:clientId', async (req, res, next) => {
    try {
        const { data: client, error } = await supabase
            .from('clients')
            .select(`
                *,
                users:user_id(id, name, email, phone, profile_image, created_at)
            `)
            .eq('id', req.params.clientId)
            .single();

        if (error || !client) {
            return res.status(404).json({ error: 'Client not found' });
        }

        res.json({ client });
    } catch (error) {
        next(error);
    }
});

// Get current client profile
router.get('/profile/me', authMiddleware, roleGuard(['client']), async (req, res, next) => {
    try {
        const { data: client, error } = await supabase
            .from('clients')
            .select('*')
            .eq('user_id', req.user.id)
            .single();

        if (error || !client) {
            return res.status(404).json({ error: 'Client profile not found' });
        }

        res.json({ client });
    } catch (error) {
        next(error);
    }
});

// Update client profile
router.put('/profile', authMiddleware, roleGuard(['client']), async (req, res, next) => {
    try {
        const validated = updateClientSchema.parse(req.body);

        const { data: client, error } = await supabase
            .from('clients')
            .update(validated)
            .eq('user_id', req.user.id)
            .select()
            .single();

        if (error) throw error;

        res.json({
            message: 'Profile updated successfully',
            client
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validation error', details: error.errors });
        }
        next(error);
    }
});

// Get client's projects
router.get('/:clientId/projects', async (req, res, next) => {
    try {
        const { data: projects, error } = await supabase
            .from('projects')
            .select('*')
            .eq('client_id', req.params.clientId);

        if (error) throw error;

        res.json({
            count: projects.length,
            projects
        });
    } catch (error) {
        next(error);
    }
});

export { router as clientsRouter };
