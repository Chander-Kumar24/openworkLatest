import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware } from '../middleware/auth.js';
import { z } from 'zod';

const router = Router();

const sendMessageSchema = z.object({
    recipient_id: z.number().positive(),
    project_id: z.number().optional(),
    content: z.string().min(1).max(5000),
});

// Send message
router.post('/', authMiddleware, async (req, res, next) => {
    try {
        const validated = sendMessageSchema.parse(req.body);

        const { data: message, error } = await supabase
            .from('messages')
            .insert([{
                sender_id: req.user.id,
                recipient_id: validated.recipient_id,
                project_id: validated.project_id,
                content: validated.content,
                created_at: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            message: 'Message sent successfully',
            data: message
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validation error', details: error.errors });
        }
        next(error);
    }
});

// Get messages with user
router.get('/conversation/:userId', authMiddleware, async (req, res, next) => {
    try {
        const { data: messages, error } = await supabase
            .from('messages')
            .select('*')
            .or(
                `and(sender_id.eq.${req.user.id},recipient_id.eq.${req.params.userId}),and(sender_id.eq.${req.params.userId},recipient_id.eq.${req.user.id})`
            )
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json({
            count: messages.length,
            messages
        });
    } catch (error) {
        next(error);
    }
});

// Get inbox
router.get('/inbox', authMiddleware, async (req, res, next) => {
    try {
        const { data: messages, error } = await supabase
            .from('messages')
            .select(`
                *,
                sender:sender_id(id, name, profile_image)
            `)
            .eq('recipient_id', req.user.id)
            .order('created_at', { ascending: false });

        if (error) throw error;

        res.json({
            count: messages.length,
            messages
        });
    } catch (error) {
        next(error);
    }
});

// Mark message as read
router.patch('/:messageId/read', authMiddleware, async (req, res, next) => {
    try {
        const { data: message, error } = await supabase
            .from('messages')
            .update({ is_read: true })
            .eq('id', req.params.messageId)
            .eq('recipient_id', req.user.id)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'Message marked as read' });
    } catch (error) {
        next(error);
    }
});

export { router as messagesRouter };
