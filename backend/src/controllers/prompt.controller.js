import {
  listPrompts,
  getPromptById,
  createPrompt,
  updatePromptById,
  deletePromptById,
} from '../models/prompt.model.js';
import { sendError, sendSuccess } from '../utils/response.js';

export async function getPrompts(req, res, next) {
  const { category, search, onlyUnlocked } = req.query;
  const page = Number.parseInt(req.query.page || '1', 10);
  const limit = Number.parseInt(req.query.limit || '10', 10);
  const options = {
    category,
    search,
    onlyUnlocked: onlyUnlocked === 'true',
    page: Number.isNaN(page) ? 1 : page,
    limit: Number.isNaN(limit) ? 10 : Math.min(limit, 100),
  };

  try {
    const data = await listPrompts(options);
    return sendSuccess(res, 'Prompts fetched successfully.', data);
  } catch (error) {
    console.error('DB ERROR:', error.message);
    return sendError(res, 'Database not available.', 500);
  }
}

export async function getPrompt(req, res, next) {
  try {
    const prompt = await getPromptById(req.params.id);

    if (!prompt) {
      return sendError(res, 'Prompt not found.', 404);
    }

    return sendSuccess(res, 'Prompt fetched successfully.', prompt);
  } catch (error) {
    console.error('DB ERROR:', error.message);
    return sendError(res, 'Database not available.', 500);
  }
}

export async function createNewPrompt(req, res, next) {
  try {
    const { title, fullText } = req.body;

    if (!title || !fullText) {
      return sendError(res, 'Both title and fullText are required.', 400);
    }

    const prompt = await createPrompt(req.body);
    return sendSuccess(res, 'Prompt created successfully.', prompt, 201);
  } catch (error) {
    return next(error);
  }
}

export async function updatePrompt(req, res, next) {
  try {
    const prompt = await updatePromptById(req.params.id, req.body);

    if (!prompt) {
      return sendError(res, 'Prompt not found.', 404);
    }

    return sendSuccess(res, 'Prompt updated successfully.', prompt);
  } catch (error) {
    return next(error);
  }
}

export async function deletePrompt(req, res, next) {
  try {
    const deleted = await deletePromptById(req.params.id);

    if (!deleted) {
      return sendError(res, 'Prompt not found.', 404);
    }

    return sendSuccess(res, 'Prompt deleted successfully.', null);
  } catch (error) {
    return next(error);
  }
}
