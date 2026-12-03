import express from 'express';
import { ensureAuthenticated } from '../Middlewares/Auth.js';

const router = express.Router();

router.get('/', ensureAuthenticated, (req, res) => {
  res.status(200).json({ user: req.user, products: [] });
});

export default router;