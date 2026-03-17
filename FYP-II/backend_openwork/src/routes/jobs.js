import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware, roleGuard } from '../middleware/auth.js';
import { z } from 'zod';

const router = Router();

const createJobSchema = z.object({
    title: z.string().min(3),
    description: z.string().min(10),
    category: z.string(),
    budget: z.number().positive(),
    duration_days: z.number().positive(),
    skills: z.array(z.string()),
});

// Get all jobs
router.get('/', async (req, res, next) => {
    try {
        const { status } = req.query;
        let query = supabase
            .from('jobs')
            .select('*')
            .order('posted_at', { ascending: false });

        if (status) {
            query = query.eq('status', status);
        }

        const { data: jobs, error } = await query;

        if (error) throw error;

        res.json({
            count: jobs.length,
            jobs
        });
    } catch (error) {
        next(error);
    }
});

// Get job by ID
router.get('/:jobId', async (req, res, next) => {
    try {
        const { data: job, error } = await supabase
            .from('jobs')
            .select('*')
            .eq('id', req.params.jobId)
            .single();

        if (error || !job) {
            return res.status(404).json({ error: 'Job not found' });
        }

        res.json({ job });
    } catch (error) {
        next(error);
    }
});

// Create job (client only)
router.post('/', authMiddleware, roleGuard(['client']), async (req, res, next) => {
    try {
        const validated = createJobSchema.parse(req.body);

        const { data: client } = await supabase
            .from('clients')
            .select('id')
            .eq('user_id', req.user.id)
            .single();

        if (!client) {
            return res.status(404).json({ error: 'Client profile not found' });
        }

        const { data: job, error } = await supabase
            .from('jobs')
            .insert([{
                ...validated,
                client_id: client.id,
                status: 'open',
                posted_at: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            message: 'Job posted successfully',
            job
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validation error', details: error.errors });
        }
        next(error);
    }
});

// Update job (client only)
router.put('/:jobId', authMiddleware, roleGuard(['client']), async (req, res, next) => {
    try {
        const { data: job } = await supabase
            .from('jobs')
            .select('client_id, clients(user_id)')
            .eq('id', req.params.jobId)
            .single();

        if (!job || job.clients.user_id !== req.user.id) {
            return res.status(403).json({ error: 'Unauthorized' });
        }

        const { data: updated, error } = await supabase
            .from('jobs')
            .update(req.body)
            .eq('id', req.params.jobId)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'Job updated', job: updated });
    } catch (error) {
        next(error);
    }
});

// Update job status
router.patch('/:jobId/status', authMiddleware, roleGuard(['client', 'admin']), async (req, res, next) => {
    try {
        const { status } = req.body;

        const { data: updated, error } = await supabase
            .from('jobs')
            .update({ status })
            .eq('id', req.params.jobId)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'Status updated', job: updated });
    } catch (error) {
        next(error);
    }
});

// Delete job
router.delete('/:jobId', authMiddleware, roleGuard(['client']), async (req, res, next) => {
    try {
        const { error } = await supabase
            .from('jobs')
            .delete()
            .eq('id', req.params.jobId);

        if (error) throw error;

        res.json({ message: 'Job deleted' });
    } catch (error) {
        next(error);
    }
});

export { router as jobsRouter };
