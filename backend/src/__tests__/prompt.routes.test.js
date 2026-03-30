import { jest } from '@jest/globals';
import request from 'supertest';

const mockListPrompts = jest.fn();
const mockGetPromptById = jest.fn();
const mockCreatePrompt = jest.fn();
const mockUpdatePromptById = jest.fn();
const mockDeletePromptById = jest.fn();

await jest.unstable_mockModule('../models/prompt.model.js', () => ({
  listPrompts: mockListPrompts,
  getPromptById: mockGetPromptById,
  createPrompt: mockCreatePrompt,
  updatePromptById: mockUpdatePromptById,
  deletePromptById: mockDeletePromptById,
}));

const { default: app } = await import('../app.js');

describe('prompt routes', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  test('fetches prompts successfully', async () => {
    mockListPrompts.mockResolvedValue({
      items: [{ id: 'abc123', title: 'Prompt A' }],
      total: 1,
      page: 1,
      limit: 10,
      totalPages: 1,
    });

    const response = await request(app).get('/api/v1/prompts');

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.items).toHaveLength(1);
    expect(response.body.data.items[0].title).toBe('Prompt A');
  });

  test('returns database error when prompt fetch fails', async () => {
    mockListPrompts.mockRejectedValue(new Error('db down'));

    const response = await request(app).get('/api/v1/prompts');

    expect(response.status).toBe(500);
    expect(response.body.success).toBe(false);
    expect(response.body.message).toBe('Database not available.');
  });

  test('passes pagination query params through to the model', async () => {
    mockListPrompts.mockResolvedValue({
      items: [{ id: 'page-two', title: 'Prompt B' }],
      total: 250,
      page: 2,
      limit: 100,
      totalPages: 3,
    });

    const response = await request(app).get('/api/v1/prompts?page=2&limit=100');

    expect(response.status).toBe(200);
    expect(mockListPrompts).toHaveBeenCalledWith({
      category: undefined,
      search: undefined,
      onlyUnlocked: false,
      page: 2,
      limit: 100,
    });
    expect(response.body.data.page).toBe(2);
    expect(response.body.data.totalPages).toBe(3);
  });
});
