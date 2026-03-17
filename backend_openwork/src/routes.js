// This file is deprecated. All routes are now in separate files under src/routes/
// See src/index.js for the updated route structure

import { Router } from "express";
const router = Router();

export { router };

router.get('/', (req, res) => {
    res.json({ 
        message: 'OpenWork API', 
        version: '1.0.0',
        endpoints: {
            auth: '/api/auth',
            users: '/api/users',
            freelancers: '/api/freelancers',
            clients: '/api/clients',
            projects: '/api/projects',
            bids: '/api/bids',
            reviews: '/api/reviews'
        }
    });
});