# DevPrompt Backend

Express + MongoDB backend for prompt management.

## Setup

1. Install dependencies:
   npm install
2. Copy `.env.example` to `.env` and update the values.
3. Start development server:
   npm run dev

## API Base URL

`/api/v1`

## Routes

- `GET /api/v1/health`
- `GET /api/v1/prompts`
- `GET /api/v1/prompts/:id`
- `POST /api/v1/prompts`
- `PATCH /api/v1/prompts/:id`
- `DELETE /api/v1/prompts/:id`

## Example Create Payload

```json
{
  "title": "React Memory Leak Finder",
  "description": "Analyze detached DOM nodes and side effects.",
  "category": "debugging",
  "level": "Medium",
  "fullText": "Analyze this heap snapshot and identify leaks..."
}
```
