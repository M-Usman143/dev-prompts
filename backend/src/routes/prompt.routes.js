import { Router } from 'express';
import {
  getPrompts,
  getPrompt,
  createNewPrompt,
  updatePrompt,
  deletePrompt,
} from '../controllers/prompt.controller.js';

const router = Router();

router.get('/', getPrompts);
router.get('/:id', getPrompt);
router.post('/', createNewPrompt);
router.patch('/:id', updatePrompt);
router.delete('/:id', deletePrompt);

export default router;
