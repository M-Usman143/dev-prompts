import express from 'express';
import { analyzeCodeSnippet } from '../controllers/analyzeController.js';

const router = express.Router();

router.post('/', analyzeCodeSnippet);

export default router;
