import { Router } from 'express';
import { supabase } from '../config/supabase.js';
import { authMiddleware, roleGuard } from '../middleware/auth.js';
import { z } from 'zod';

const router = Router();

const createApplicationSchema = z.object({
    job_id: z.number().positive(),
    cover_letter: z.string().min(20),
    proposed_budget: z.number().positive(),
});

// Get applications for a job (client only)
router.get('/job/:jobId', authMiddleware, async (req, res, next) => {
    try {
        const { data: applications, error } = await supabase
            .from('job_applications')
            .select('*')
            .eq('job_id', req.params.jobId)
            .order('applied_on', { ascending: false });

        if (error) throw error;

        res.json({
            count: applications.length,
            applications
        });
    } catch (error) {
        next(error);
    }
});

// Get freelancer's applications
router.get('/freelancer/my-applications', authMiddleware, roleGuard(['freelancer']), async (req, res, next) => {
    try {
        const { data: freelancer } = await supabase
            .from('freelancers')
            .select('id')
            .eq('user_id', req.user.id)
            .single();

        const { data: applications, error } = await supabase
            .from('job_applications')
            .select('*')
            .eq('freelancer_id', freelancer.id)
            .order('applied_on', { ascending: false });

        if (error) throw error;

        res.json({
            count: applications.length,
            applications
        });
    } catch (error) {
        next(error);
    }
});

// Submit application
router.post('/', authMiddleware, roleGuard(['freelancer']), async (req, res, next) => {
    try {
        const validated = createApplicationSchema.parse(req.body);

        const { data: freelancer } = await supabase
            .from('freelancers')
            .select('id')
            .eq('user_id', req.user.id)
            .single();

        if (!freelancer) {
            return res.status(404).json({ error: 'Freelancer profile not found' });
        }

        const { data: application, error } = await supabase
            .from('job_applications')
            .insert([{
                ...validated,
                freelancer_id: freelancer.id,
                status: 'pending',
                applied_on: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) throw error;

        res.status(201).json({
            message: 'Application submitted',
            application
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validation error', details: error.errors });
        }
        next(error);
    }
});

// Accept application
router.patch('/:applicationId/accept', authMiddleware, roleGuard(['client']), async (req, res, next) => {
    try {
        const { data: updated, error } = await supabase
            .from('job_applications')
            .update({ status: 'accepted' })
            .eq('id', req.params.applicationId)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'Application accepted', application: updated });
    } catch (error) {
        next(error);
    }
});

// Reject application
router.patch('/:applicationId/reject', authMiddleware, roleGuard(['client']), async (req, res, next) => {
    try {
        const { data: updated, error } = await supabase
            .from('job_applications')
            .update({ status: 'rejected' })
            .eq('id', req.params.applicationId)
            .select()
            .single();

        if (error) throw error;

        res.json({ message: 'Application rejected', application: updated });
    } catch (error) {
        next(error);
    }
});

// Delete application
router.delete('/:applicationId', authMiddleware, roleGuard(['freelancer']), async (req, res, next) => {
    try {
        const { error } = await supabase
            .from('job_applications')
            .delete()
            .eq('id', req.params.applicationId);

        if (error) throw error;

        res.json({ message: 'Application deleted' });
    } catch (error) {
        next(error);
    }
});

export { router as jobApplicationsRouter };
