export const normalizeLevel = (level?: string) => {
  const normalizedLevel = (level || '').trim().toLowerCase();

  if (normalizedLevel === 'advanced' || normalizedLevel === 'expert') {
    return 'advanced';
  }

  if (normalizedLevel === 'medium' || normalizedLevel === 'intermediate') {
    return 'medium';
  }

  if (normalizedLevel === 'easy' || normalizedLevel === 'simple' || normalizedLevel === 'beginner') {
    return 'easy';
  }

  return 'easy';
};

export const getDisplayLevel = (level?: string) => {
  const normalizedLevel = normalizeLevel(level);

  if (normalizedLevel === 'easy') {
    return 'Easy';
  }

  if (normalizedLevel === 'advanced') {
    return 'Advanced';
  }

  if (normalizedLevel === 'medium') {
    return 'Medium';
  }

  return 'Easy';
};

export const normalizeCategory = (category?: string) => {
  return (category || 'general')
    .trim()
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
};

export const isFreePromptLevel = (level?: string) => {
  const normalizedLevel = normalizeLevel(level);
  return normalizedLevel === 'easy';
};

export const getLevelBadgeClassName = (level?: string) => {
  const normalizedLevel = normalizeLevel(level);

  if (normalizedLevel === 'medium' || normalizedLevel === 'advanced') {
    return 'text-amber-500 bg-amber-50';
  }

  return 'text-zinc-400 bg-zinc-100';
};

export const getPromptCategoryLabel = (category?: string) => {
  const normalizedCategory = normalizeCategory(category);

  if (!normalizedCategory || normalizedCategory === 'general') {
    return 'General Prompt';
  }

  return `${normalizedCategory.replace(/-/g, ' ')} prompt`;
};
