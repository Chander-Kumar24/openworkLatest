import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware, roleGuard } from '../middleware/auth.js';

const router = Router();

// Get all payments
router.get('/', authMiddleware, async (req, res, next) => {
    try {
        const { data: payments, error } = await supabase
            .from('payments')
            .select('*')
            .order('transaction_date', { ascending: false });

        if (error) throw error;

        res.json({
            count: payments.length,
            payments
        });
    } catch (error) {
        next(error);
    }
});

// Get payment by ID
router.get('/:paymentId', authMiddleware, async (req, res, next) => {
    try {
        const { data: payment, error } = await supabase
            .from('payments')
            .select('*')
            .eq('id', req.params.paymentId)
            .single();

        if (error || !payment) {
            return res.status(404).json({ error: 'Payment not found' });
        }

        res.json({ payment });
    } catch (error) {
        next(error);
    }
});

// Get payments for an order
router.get('/order/:orderId', authMiddleware, async (req, res, next) => {
    try {
        const { data: payments, error } = await supabase
            .from('payments')
            .select('*')
            .eq('order_id', req.params.orderId);

        if (error) throw error;

        res.json({
            count: payments.length,
            payments
        });
    } catch (error) {
        next(error);
    }
});

// Create payment
router.post('/', authMiddleware, async (req, res, next) => {
    try {
        const { order_id, client_id, freelancer_id, amount, method } = req.body;

        const { data: payment, error } = await supabase
            .from('payments')
            .insert([{
                order_id,
                client_id,
                freelancer_id,
                amount,
                method,
                status: 'pending',
                transaction_date: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            message: 'Payment created',
            payment
        });
    } catch (error) {
        next(error);
    }
});

// Update payment status
router.patch('/:paymentId/status', authMiddleware, roleGuard(['admin']), async (req, res, next) => {
    try {
        const { status } = req.body;

        const { data: updated, error } = await supabase
            .from('payments')
            .update({ status })
            .eq('id', req.params.paymentId)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'Payment status updated', payment: updated });
    } catch (error) {
        next(error);
    }
});

// Mark payment as completed
router.patch('/:paymentId/complete', authMiddleware, async (req, res, next) => {
    try {
        const { data: updated, error } = await supabase
            .from('payments')
            .update({ status: 'completed' })
            .eq('id', req.params.paymentId)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'Payment completed', payment: updated });
    } catch (error) {
        next(error);
    }
});

export { router as paymentsRouter };
