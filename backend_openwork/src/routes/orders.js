import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware, roleGuard } from '../middleware/auth.js';

const router = Router();

// Get all orders (admin)
router.get('/', authMiddleware, async (req, res, next) => {
    try {
        const role = req.user.role;
        let query = supabase.from('orders').select('*');

        // Clients see only their orders, freelancers see their orders
        if (role === 'client') {
            const { data: client } = await supabase
                .from('clients')
                .select('id')
                .eq('user_id', req.user.id)
                .single();
            query = query.eq('client_id', client.id);
        } else if (role === 'freelancer') {
            const { data: freelancer } = await supabase
                .from('freelancers')
                .select('id')
                .eq('user_id', req.user.id)
                .single();
            query = query.eq('freelancer_id', freelancer.id);
        }

        const { data: orders, error } = await query.order('start_date', { ascending: false });

        if (error) throw error;

        res.json({
            count: orders.length,
            orders
        });
    } catch (error) {
        next(error);
    }
});

// Get order by ID
router.get('/:orderId', authMiddleware, async (req, res, next) => {
    try {
        const { data: order, error } = await supabase
            .from('orders')
            .select('*')
            .eq('id', req.params.orderId)
            .single();

        if (error || !order) {
            return res.status(404).json({ error: 'Order not found' });
        }

        res.json({ order });
    } catch (error) {
        next(error);
    }
});

// Create order
router.post('/', authMiddleware, async (req, res, next) => {
    try {
        const { client_id, freelancer_id, job_id, offer_id, delivery_date, total_amount } = req.body;

        const { data: order, error } = await supabase
            .from('orders')
            .insert([{
                client_id,
                freelancer_id,
                job_id: job_id || null,
                offer_id: offer_id || null,
                start_date: new Date().toISOString(),
                delivery_date,
                status: 'pending',
                total_amount
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            message: 'Order created',
            order
        });
    } catch (error) {
        next(error);
    }
});

// Update order status
router.patch('/:orderId/status', authMiddleware, async (req, res, next) => {
    try {
        const { status } = req.body;

        const { data: updated, error } = await supabase
            .from('orders')
            .update({ status })
            .eq('id', req.params.orderId)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'Order status updated', order: updated });
    } catch (error) {
        next(error);
    }
});

// Mark as completed
router.patch('/:orderId/complete', authMiddleware, roleGuard(['client']), async (req, res, next) => {
    try {
        const { data: updated, error } = await supabase
            .from('orders')
            .update({ status: 'completed', completion_date: new Date().toISOString() })
            .eq('id', req.params.orderId)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'Order completed', order: updated });
    } catch (error) {
        next(error);
    }
});

// Export router
export { router as ordersRouter };
