import React from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import App from './App';

vi.mock('./features/debug-tool/DebugToolView', () => ({
  DebugToolView: () => <div>Debug Tool</div>,
}));

vi.mock('motion/react', () => ({
  motion: new Proxy(
    {},
    {
      get: (_, tag: string) => {
        const Component = ({ children, ...props }: any) => {
          return React.createElement(tag, props, children);
        };

        return Component;
      },
    }
  ),
}));

describe('App', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    vi.useRealTimers();
    cleanup();
  });

  it('loads prompts from every API page and renders them', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            items: [{ id: '1', title: 'Alpha Prompt', category: 'backend', level: 'Easy', fullText: 'Alpha' }],
            totalPages: 2,
          },
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            items: [{ id: '2', title: 'Beta Prompt', category: 'frontend', level: 'Advanced', fullText: 'Beta' }],
            totalPages: 2,
          },
        }),
      });

    vi.stubGlobal('fetch', fetchMock);

    render(<App />);

    expect(await screen.findByText('Alpha Prompt')).toBeInTheDocument();
    expect(await screen.findByText('Beta Prompt')).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('shows an error when prompt loading fails', async () => {
    vi.useFakeTimers();

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: false,
        json: async () => ({
          success: false,
          message: 'Database not available.',
        }),
      })
    );

    render(<App />);

    await vi.advanceTimersByTimeAsync(5000);
    expect(screen.getByText('Unable to load prompts from the database right now.')).toBeInTheDocument();
  });

  it('filters prompts by the search input', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({
          success: true,
          data: {
            items: [
              { id: '1', title: 'Alpha Prompt', category: 'backend', level: 'Easy', fullText: 'Alpha' },
              { id: '2', title: 'Beta Prompt', category: 'backend', level: 'Medium', fullText: 'Beta' },
            ],
            totalPages: 1,
          },
        }),
      })
    );

    render(<App />);

    expect(await screen.findByText('Alpha Prompt')).toBeInTheDocument();
    expect(await screen.findByText('Beta Prompt')).toBeInTheDocument();

    fireEvent.change(screen.getByPlaceholderText('Search library...'), {
      target: { value: 'Alpha' },
    });

    await waitFor(() => {
      expect(screen.getByText('Alpha Prompt')).toBeInTheDocument();
      expect(screen.queryByText('Beta Prompt')).not.toBeInTheDocument();
    });
  });
});
