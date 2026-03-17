import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware, roleGuard } from '../middleware/auth.js';
import { z } from 'zod';

const router = Router();

const createDisputeSchema = z.object({
    order_id: z.number().positive(),
    raised_by: z.enum(['client', 'freelancer']),
    reason: z.string().min(10),
});

// Get all disputes (admin)
router.get('/', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { data: disputes, error } = await supabase
            .from('disputes')
            .select('*')
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json({
            count: disputes.length,
            disputes
        });
    } catch (error) {
        next(error);
    }
});

// Get dispute by ID
router.get('/:disputeId', authMiddleware, async (req, res, next) => {
    try {
        const { data: dispute, error } = await supabase
            .from('disputes')
            .select('*')
            .eq('id', req.params.disputeId)
            .single();

        if (error || !dispute) {
            return res.status(404).json({ error: 'Dispute not found' });
        }

        res.json({ dispute });
    } catch (error) {
        next(error);
    }
});

// Get disputes for an order
router.get('/order/:orderId', authMiddleware, async (req, res, next) => {
    try {
        const { data: disputes, error } = await supabase
            .from('disputes')
            .select('*')
            .eq('order_id', req.params.orderId);

        if (error) throw error;

        res.json({
            count: disputes.length,
            disputes
        });
    } catch (error) {
        next(error);
    }
});

// Create dispute
router.post('/', authMiddleware, async (req, res, next) => {
    try {
        const validated = createDisputeSchema.parse(req.body);

        const { data: dispute, error } = await supabase
            .from('disputes')
            .insert([{
                ...validated,
                status: 'open',
                created_at: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            message: 'Dispute created',
            dispute
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validation error', details: error.errors });
        }
        next(error);
    }
});

// Update dispute status
router.patch('/:disputeId/status', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { status } = req.body;

        const { data: updated, error } = await supabase
            .from('disputes')
            .update({ status })
            .eq('id', req.params.disputeId)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'Dispute status updated', dispute: updated });
    } catch (error) {
        next(error);
    }
});

// Add resolution
router.patch('/:disputeId/resolve', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { resolution } = req.body;

        const { data: updated, error } = await supabase
            .from('disputes')
            .update({
                status: 'resolved',
                resolution_summary: resolution,
                resolved_at: new Date().toISOString()
            })
            .eq('id', req.params.disputeId)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'Dispute resolved', dispute: updated });
    } catch (error) {
        next(error);
    }
});

export { router as disputesRouter };
