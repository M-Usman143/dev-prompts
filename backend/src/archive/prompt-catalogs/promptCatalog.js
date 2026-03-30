import { architecturePromptCatalog } from './architecturePromptCatalog.js';
import { backendPromptCatalog } from './backendPromptCatalog.js';
import { cloudPromptCatalog } from './cloudPromptCatalog.js';
import { databasePromptCatalog } from './databasePromptCatalog.js';
import { debuggingPromptCatalog } from './debuggingPromptCatalog.js';
import { devopsPromptCatalog } from './devopsPromptCatalog.js';
import { frontendPromptCatalog } from './frontendPromptCatalog.js';
import { kubernetesPromptCatalog } from './kubernetesPromptCatalog.js';
import { securityPromptCatalog } from './securityPromptCatalog.js';
import { testingPromptCatalog } from './testingPromptCatalog.js';

const promptGroups = [
  backendPromptCatalog,
  frontendPromptCatalog,
  databasePromptCatalog,
  cloudPromptCatalog,
  devopsPromptCatalog,
  kubernetesPromptCatalog,
  securityPromptCatalog,
  testingPromptCatalog,
  architecturePromptCatalog,
  debuggingPromptCatalog,
];

export const promptCatalog = promptGroups
  .flat()
  .map((prompt, index) => ({
    ...prompt,
    _id: `local-${index + 1}`,
    id: prompt.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, ''),
    createdAt: new Date(0).toISOString(),
    updatedAt: new Date(0).toISOString(),
  }));

export const listCatalogPrompts = ({
  category,
  search,
  onlyUnlocked = false,
  page = 1,
  limit = 10,
} = {}) => {
  const normalizedSearch = (search || '').trim().toLowerCase();

  let filteredItems = promptCatalog;

  if (category && category !== 'all') {
    filteredItems = filteredItems.filter((item) => item.category === category);
  }

  if (onlyUnlocked) {
    filteredItems = filteredItems.filter((item) => item.unlocked);
  }

  if (normalizedSearch) {
    filteredItems = filteredItems.filter((item) => {
      return [item.title, item.description, item.fullText]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedSearch));
    });
  }

  const total = filteredItems.length;
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const safeLimit = Number.isFinite(limit) && limit > 0 ? limit : 10;
  const startIndex = (safePage - 1) * safeLimit;
  const items = filteredItems.slice(startIndex, startIndex + safeLimit);

  return {
    items,
    total,
    page: safePage,
    limit: safeLimit,
    totalPages: Math.ceil(total / safeLimit) || 1,
  };
};

export const findCatalogPromptById = (id) => {
  return promptCatalog.find((item) => item._id === id || item.id === id) || null;
};
