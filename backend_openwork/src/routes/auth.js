import { Router } from 'express';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import { supabase } from '../config/supabase.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// Validation schemas
const registerSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
    full_name: z.string().min(2),
    role: z.enum(['client', 'freelancer', 'admin']),
    phone: z.string().optional(),
});

const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
});

const generateToken = (user) => {
    return jwt.sign(
        {
            id: user.id,
            email: user.email,
            role: user.role,
            full_name: user.full_name
        },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: process.env.JWT_EXPIRY || '7d' }
    );
};

// Register
router.post('/register', async (req, res, next) => {
    try {
        const validated = registerSchema.parse(req.body);

        // Check if user exists
        const { data: existingUser } = await supabase
            .from('users')
            .select('id')
            .eq('email', validated.email)
            .single();

        if (existingUser) {
            return res.status(400).json({ error: 'Email already registered' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(validated.password, 10);

        // Create user
        const { data: newUser, error } = await supabase
            .from('users')
            .insert([{
                email: validated.email,
                full_name: validated.full_name,
                role: validated.role,
                phone: validated.phone,
                password_hash: hashedPassword,
                created_at: new Date().toISOString()
            }])
            .select()
            .single();

        if (error) throw error;

        // Create role-specific record
        if (validated.role === 'freelancer') {
            await supabase
                .from('freelancers')
                .insert([{
                    user_id: newUser.id,
                    skills: '',
                    experience_level: 'entry',
                    hourly_rate: 0,
                    bio: ''
                }]);
        } else if (validated.role === 'client') {
            await supabase
                .from('clients')
                .insert([{
                    user_id: newUser.id,
                    company_name: '',
                    bio: ''
                }]);
        }

        const token = generateToken(newUser);
        res.status(201).json({
            message: 'User registered successfully',
            token,
            user: {
                id: newUser.id,
                email: newUser.email,
                full_name: newUser.full_name,
                role: newUser.role
            }
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validation error', details: error.errors });
        }
        next(error);
    }
});

// Login
router.post('/login', async (req, res, next) => {
    try {
        const validated = loginSchema.parse(req.body);

        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('email', validated.email)
            .single();

        if (!user || error) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        const isPasswordValid = await bcrypt.compare(validated.password, user.password_hash);

        if (!isPasswordValid) {
            return res.status(401).json({ error: 'Invalid credentials' });
        }

        if (user.suspended_status) {
            return res.status(403).json({ error: 'Account suspended' });
        }

        const token = generateToken(user);
        res.json({
            message: 'Login successful',
            token,
            user: {
                id: user.id,
                email: user.email,
                full_name: user.full_name,
                role: user.role,
                phone: user.phone,
                location: user.location,
                created_at: user.created_at
            }
        });
    } catch (error) {
        if (error instanceof z.ZodError) {
            return res.status(400).json({ error: 'Validation error', details: error.errors });
        }
        next(error);
    }
});

// Get current user
router.get('/me', authMiddleware, async (req, res, next) => {
    try {
        const { data: user, error } = await supabase
            .from('users')
            .select('*')
            .eq('id', req.user.id)
            .single();

        if (error) throw error;

        res.json({
            user: {
                id: user.id,
                email: user.email,
                full_name: user.full_name,
                role: user.role,
                phone: user.phone,
                location: user.location,
                created_at: user.created_at
            }
        });
    } catch (error) {
        next(error);
    }
});

// Logout (client-side token deletion)
router.post('/logout', authMiddleware, (req, res) => {
    res.json({ message: 'Logged out successfully' });
});

export { router as authRouter };
