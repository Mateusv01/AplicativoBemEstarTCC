import { Router } from 'express';
import { postChat } from '../controllers/chatcontroller.js';

const router = Router();
router.post('/', postChat); // POST /chat

export default router;