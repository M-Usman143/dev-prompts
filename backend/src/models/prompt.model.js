import { ObjectId } from 'mongodb';
import { getDb } from '../config/db.js';

const COLLECTION = 'prompts';
const VALID_LEVELS = ['Easy', 'Medium', 'Advanced'];

function normalizeLevel(level = 'Easy') {
  const normalizedLevel = String(level).trim().toLowerCase();

  if (normalizedLevel === 'advanced' || normalizedLevel === 'expert') {
    return 'Advanced';
  }

  if (normalizedLevel === 'medium' || normalizedLevel === 'intermediate') {
    return 'Medium';
  }

  if (normalizedLevel === 'easy' || normalizedLevel === 'simple' || normalizedLevel === 'beginner') {
    return 'Easy';
  }

  return 'Easy';
}

function normalizeCategory(category = 'general') {
  return String(category)
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '') || 'general';
}

function normalizePromptDocument(prompt) {
  if (!prompt) {
    return prompt;
  }

  const normalizedLevel = normalizeLevel(prompt.level);
  const normalizedId =
    typeof prompt._id?.toString === 'function'
      ? prompt._id.toString()
      : prompt.id || null;

  return {
    ...prompt,
    id: normalizedId,
    category: normalizeCategory(prompt.category),
    level: VALID_LEVELS.includes(normalizedLevel) ? normalizedLevel : 'Easy',
    unlocked: typeof prompt.unlocked === 'boolean'
      ? prompt.unlocked
      : normalizedLevel === 'Easy',
  };
}

function promptsCollection() {
  return getDb().collection(COLLECTION);
}

export async function listPrompts(options = {}) {
  const {
    category,
    search,
    onlyUnlocked = false,
    page = 1,
    limit = 10,
  } = options;

  const query = {};

  if (category && category !== 'all') {
    query.category = normalizeCategory(category);
  }

  if (onlyUnlocked) {
    query.unlocked = true;
  }

  if (search) {
    query.$or = [
      { title: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { fullText: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const collection = await promptsCollection();

  const [items, total] = await Promise.all([
    collection
      .find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .toArray(),
    collection.countDocuments(query),
  ]);

  return {
    items: items.map(normalizePromptDocument),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
}

export async function getPromptById(id) {
  if (!ObjectId.isValid(id)) return null;

  const collection = await promptsCollection();
  const prompt = await collection.findOne({ _id: new ObjectId(id) });
  return normalizePromptDocument(prompt);
}

export async function createPrompt(payload) {
  const now = new Date();
  const normalizedLevel = normalizeLevel(payload.level);
  const doc = {
    title: payload.title,
    description: payload.description || '',
    category: normalizeCategory(payload.category),
    level: normalizedLevel,
    whenToUse: Array.isArray(payload.whenToUse) ? payload.whenToUse : [],
    userInputs: Array.isArray(payload.userInputs) ? payload.userInputs : [],
    expectedOutput: payload.expectedOutput || '',
    fullText: payload.fullText,
    unlocked: normalizedLevel === 'Easy',
    createdAt: now,
    updatedAt: now,
  };

  const collection = await promptsCollection();
  const result = await collection.insertOne(doc);
  return normalizePromptDocument({ _id: result.insertedId, ...doc });
}

export async function updatePromptById(id, payload) {
  if (!ObjectId.isValid(id)) return null;

  const updates = {
    ...payload,
    updatedAt: new Date(),
  };

  delete updates._id;

  if (Object.hasOwn(updates, 'category')) {
    updates.category = normalizeCategory(updates.category);
  }

  if (Object.hasOwn(updates, 'level')) {
    updates.level = normalizeLevel(updates.level);
  }

  const collection = await promptsCollection();
  const result = await collection.findOneAndUpdate(
    { _id: new ObjectId(id) },
    { $set: updates },
    { returnDocument: 'after' }
  );

  return normalizePromptDocument(result);
}

export async function deletePromptById(id) {
  if (!ObjectId.isValid(id)) return false;

  const collection = await promptsCollection();
  const result = await collection.deleteOne({ _id: new ObjectId(id) });
  return result.deletedCount > 0;
}
