// server/src/routes/tickets.ts
import { Router, Request, Response } from 'express';
import pool from '../db';

const router = Router();

router.get('/', async (req: Request, res: Response) => {
  try {
    const result = await pool.query('SELECT id, title, status, created_at FROM tickets ORDER BY created_at DESC');
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching tickets', err);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
});

export default router;
