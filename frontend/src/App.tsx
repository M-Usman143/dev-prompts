/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Search,
  Terminal, 
  Code2, 
  Globe, 
  Layout,
  ArrowRight, 
  Zap, 
  ShieldCheck,
  Menu,
  X,
  Download,
  MessageSquare,
  ThumbsUp,
  Lock,
  Layers,
  Activity
} from 'lucide-react';
import { DebugToolView } from './features/debug-tool/DebugToolView';
import {
  getDisplayLevel,
  getLevelBadgeClassName,
  getPromptCategoryLabel,
  isFreePromptLevel,
  normalizeCategory,
  normalizeLevel,
} from './lib/promptPresentation';
import { buildApiUrl } from './config/api';

const DEFAULT_CATEGORIES = [
  { id: 'all', label: 'All Prompts' },
  { id: 'backend', label: 'Backend' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'database', label: 'Database' },
  { id: 'cloud', label: 'Cloud' },
  { id: 'devops', label: 'DevOps' },
  { id: 'kubernetes', label: 'Kubernetes' },
  { id: 'security', label: 'Security' },
  { id: 'testing', label: 'Testing' },
  { id: 'architecture', label: 'Architecture' },
  { id: 'debugging', label: 'Debugging' },
];

const defaultCategoryLabels = new Map(DEFAULT_CATEGORIES.map((category) => [category.id, category.label]));
const categorySortOrder = new Map(DEFAULT_CATEGORIES.map((category, index) => [category.id, index]));
const levelSortOrder = new Map([
  ['easy', 0],
  ['simple', 0],
  ['beginner', 0],
  ['medium', 1],
  ['intermediate', 1],
  ['advanced', 2],
]);

const normalizePrompt = (prompt: any) => {
  const normalizedCategory = normalizeCategory(prompt.category);
  const normalizedLevel = normalizeLevel(prompt.level);

  return {
    ...prompt,
    id: prompt.id || prompt._id,
    category: normalizedCategory,
    level: getDisplayLevel(normalizedLevel),
    unlocked: typeof prompt.unlocked === 'boolean'
      ? prompt.unlocked
      : isFreePromptLevel(normalizedLevel),
  };
};

const sortPrompts = (items: any[]) => {
  return [...items].sort((leftPrompt, rightPrompt) => {
    const leftCategoryRank = categorySortOrder.get(leftPrompt.category) ?? Number.MAX_SAFE_INTEGER;
    const rightCategoryRank = categorySortOrder.get(rightPrompt.category) ?? Number.MAX_SAFE_INTEGER;

    if (leftCategoryRank !== rightCategoryRank) {
      return leftCategoryRank - rightCategoryRank;
    }

    const leftLevelRank = levelSortOrder.get(normalizeLevel(leftPrompt.level)) ?? Number.MAX_SAFE_INTEGER;
    const rightLevelRank = levelSortOrder.get(normalizeLevel(rightPrompt.level)) ?? Number.MAX_SAFE_INTEGER;

    if (leftLevelRank !== rightLevelRank) {
      return leftLevelRank - rightLevelRank;
    }

    return String(leftPrompt.title || '').localeCompare(String(rightPrompt.title || ''));
  });
};

const wait = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
const HOME_PROMPT_PREVIEW_COUNT = 4;

export default function App() {
  const [prompts, setPrompts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('all');
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [view, setView] = useState<'home' | 'listing' | 'debugTool' | 'howItWorks' | 'contact' | 'about' | 'privacy' | 'terms'>('home');
  const [promptLoadError, setPromptLoadError] = useState('');
  const [hasResolvedPromptLoad, setHasResolvedPromptLoad] = useState(false);
  
  // Modal State
  const [selectedPrompt, setSelectedPrompt] = useState<any>(null);
  const [unlockedPrompts, setUnlockedPrompts] = useState<Set<string>>(new Set());
  const [isAdPlaying, setIsAdPlaying] = useState(false);
  const [copySuccess, setCopySuccess] = useState(false);
  const categoryOptions = React.useMemo(() => {
    const derivedCategories = prompts
      .map((prompt) => normalizeCategory(prompt.category))
      .filter((category): category is string => Boolean(category) && category !== 'all');
    const uniqueCategories = Array.from(new Set<string>(derivedCategories)).sort((left, right) => {
      const leftRank = categorySortOrder.get(left) ?? Number.MAX_SAFE_INTEGER;
      const rightRank = categorySortOrder.get(right) ?? Number.MAX_SAFE_INTEGER;

      if (leftRank !== rightRank) {
        return leftRank - rightRank;
      }

      return left.localeCompare(right);
    });

    return [
      { id: 'all', label: 'All Prompts' },
      ...uniqueCategories.map((category) => ({
        id: category,
        label: defaultCategoryLabels.get(category) || getPromptCategoryLabel(category).replace(/ prompt$/i, ''),
      })),
    ];
  }, [prompts]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        const currentIndex = categoryOptions.findIndex(c => c.id === activeCategory);
        let nextIndex;
        if (e.key === 'ArrowRight') {
          nextIndex = (currentIndex + 1) % categoryOptions.length;
        } else {
          nextIndex = (currentIndex - 1 + categoryOptions.length) % categoryOptions.length;
        }
        setActiveCategory(categoryOptions[nextIndex].id);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeCategory, categoryOptions]);

  useEffect(() => {
    if (!categoryOptions.some((category) => category.id === activeCategory)) {
      setActiveCategory('all');
    }
  }, [activeCategory, categoryOptions]);

  useEffect(() => {
    let isCancelled = false;

    const loadAllPrompts = async () => {
      let failedAttempts = 0;

      while (!isCancelled) {
        try {
          const allPrompts: any[] = [];
          let page = 1;
          let totalPages = 1;

          while (page <= totalPages) {
            const response = await fetch(buildApiUrl(`/api/v1/prompts?page=${page}&limit=100`));
            const json = await response.json();

            if (!response.ok || !json.success) {
              throw new Error(json.message || 'Failed to fetch prompts.');
            }

            const fetchedItems = Array.isArray(json?.data?.items) ? json.data.items : [];
            allPrompts.push(...fetchedItems);
            totalPages = Number.parseInt(String(json?.data?.totalPages || 1), 10) || 1;
            page += 1;
          }

          if (!isCancelled) {
            setPrompts(sortPrompts(allPrompts.map(normalizePrompt)));
            setPromptLoadError('');
            setHasResolvedPromptLoad(true);
          }

          return;
        } catch (err) {
          failedAttempts += 1;
          console.error('Failed to fetch prompts:', err);

          if (!isCancelled && failedAttempts >= 3) {
            setPromptLoadError('Unable to load prompts from the database right now.');
            setHasResolvedPromptLoad(true);
          }

          await wait(1500);
        }
      }
    };

    loadAllPrompts();

    return () => {
      isCancelled = true;
    };
  }, []);

  const filteredPrompts = prompts.filter((prompt) => {
    const matchesCategory = activeCategory === 'all' || prompt.category === activeCategory;
    const matchesSearch = !searchQuery.trim()
      || String(prompt.title || '').toLowerCase().includes(searchQuery.trim().toLowerCase());

    return matchesCategory && matchesSearch;
  });

  const homePrompts = filteredPrompts.slice(0, HOME_PROMPT_PREVIEW_COUNT);
  const listingPrompts = filteredPrompts;
  const navigateTo = (nextView: 'home' | 'listing' | 'debugTool' | 'howItWorks' | 'contact' | 'about' | 'privacy' | 'terms') => {
    setView(nextView);
    setIsMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleWatchAd = () => {
    setIsAdPlaying(true);
    setTimeout(() => {
      setIsAdPlaying(false);
      setUnlockedPrompts(prev => new Set(prev).add(selectedPrompt._id || selectedPrompt.id));
    }, 2000);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(selectedPrompt.fullText);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      {/* Navigation */}
      <nav className="sticky top-0 z-50 bg-white border-b border-zinc-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid h-16 grid-cols-[auto_1fr_auto] items-center">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-coral rounded flex items-center justify-center text-white font-bold text-lg">D</div>
              <span className="text-xl font-display font-bold tracking-tight">DevPrompt</span>
            </div>

            {/* Desktop Menu */}
            <div className="hidden md:flex items-center justify-center gap-8">
              <button 
                onClick={() => setView('home')} 
                className={`text-sm font-medium transition-colors ${view === 'home' ? 'text-coral' : 'text-zinc-600 hover:text-coral'}`}
              >
                Home
              </button>
              <button 
                onClick={() => setView('debugTool')} 
                className={`text-sm font-medium transition-colors ${view === 'debugTool' ? 'text-coral' : 'text-zinc-600 hover:text-coral'}`}
              >
                Code Analyzer
              </button>
              <button
                onClick={() => setView('howItWorks')}
                className={`text-sm font-medium transition-colors ${view === 'howItWorks' ? 'text-coral' : 'text-zinc-600 hover:text-coral'}`}
              >
                How It Works
              </button>
              <button
                onClick={() => setView('contact')}
                className={`text-sm font-medium transition-colors ${view === 'contact' ? 'text-coral' : 'text-zinc-600 hover:text-coral'}`}
              >
                Contact
              </button>
            </div>

            {/* Mobile Menu Toggle */}
            <div className="flex justify-end md:hidden">
              <button onClick={() => setIsMenuOpen(!isMenuOpen)} className="p-2 text-zinc-600">
                {isMenuOpen ? <X /> : <Menu />}
              </button>
            </div>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="md:hidden bg-white border-b border-zinc-100 px-4 py-6 flex flex-col gap-4"
          >
            <button 
              onClick={() => { setView('home'); setIsMenuOpen(false); }} 
              className={`text-left text-base font-medium ${view === 'home' ? 'text-coral' : 'text-zinc-600'}`}
            >
              Home
            </button>
            <button 
              onClick={() => { setView('debugTool'); setIsMenuOpen(false); }} 
              className={`text-left text-base font-medium ${view === 'debugTool' ? 'text-coral' : 'text-zinc-600'}`}
            >
              Code Analyzer
            </button>
            <button
              onClick={() => { setView('howItWorks'); setIsMenuOpen(false); }}
              className={`text-left text-base font-medium ${view === 'howItWorks' ? 'text-coral' : 'text-zinc-600'}`}
            >
              How It Works
            </button>
            <button
              onClick={() => { setView('contact'); setIsMenuOpen(false); }}
              className={`text-left text-base font-medium ${view === 'contact' ? 'text-coral' : 'text-zinc-600'}`}
            >
              Contact
            </button>
          </motion.div>
        )}
      </nav>

      <main className="flex-grow">
        {view === 'home' ? (
          <>
            {/* Hero Section */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative w-full min-h-[60vh] rounded-[48px] bg-gradient-to-br from-coral to-[#FF8FA3] overflow-hidden flex flex-col items-center justify-center text-center p-8 md:p-16"
              >
                <div className="inline-flex items-center gap-2 px-4 py-1.5 bg-white/20 rounded-full mb-8">
                  <div className="w-4 h-4 flex items-center justify-center">
                    <Zap className="w-3 h-3 text-white fill-white" />
                  </div>
                  <span className="text-[10px] font-bold text-white uppercase tracking-widest">Next-Gen AI Workflows</span>
                </div>

                <h1 className="text-4xl md:text-7xl font-bold text-white max-w-4xl leading-[1.1] mb-8">
                  The Future of Prompt Engineering
                </h1>
                
                <p className="text-lg text-white/90 max-w-2xl mb-12 font-medium leading-relaxed">
                  Supercharge your development workflow with our curated library of high-performance AI prompts. Built for modern engineers who ship faster.
                </p>

                <div className="flex flex-col sm:flex-row gap-4">
                  <button 
                    onClick={() => navigateTo('listing')}
                    className="px-8 py-4 bg-white text-coral font-bold rounded-xl hover:bg-zinc-50 transition-all active:scale-95"
                  >
                    Get Started Now
                  </button>
                  <button
                    onClick={() => setView('howItWorks')}
                    className="px-8 py-4 border border-white/40 text-white font-bold rounded-xl hover:bg-white/10 transition-all active:scale-95"
                  >
                    View Documentation
                  </button>
                </div>
              </motion.div>
            </section>

            {/* Category Selector & Search */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-0">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-2 overflow-x-auto pb-0 no-scrollbar">
                  {categoryOptions.map((cat) => (
                    <button
                      key={cat.id}
                      onClick={() => setActiveCategory(cat.id)}
                      className={`whitespace-nowrap px-5 py-2 rounded-full text-xs font-bold transition-all outline-none focus:ring-2 focus:ring-coral/50 ${
                        activeCategory === cat.id 
                          ? 'bg-coral text-white' 
                          : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200'
                      }`}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(event) => setSearchQuery(event.target.value)}
                    placeholder="Search library..." 
                    className="pl-10 pr-4 py-2 bg-white border border-zinc-100 rounded-lg text-sm focus:outline-none focus:ring-1 focus:ring-coral/20 w-full md:w-64"
                  />
                </div>
              </div>
            </section>

            {/* Home Prompts Library */}
            <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-16">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h2 className="text-2xl font-bold">
                    {activeCategory === 'all' ? 'All Prompts' : `${categoryOptions.find(c => c.id === activeCategory)?.label} Prompts`}
                  </h2>
                  <p className="mt-2 text-sm text-zinc-500">
                    Showing {homePrompts.length} of {filteredPrompts.length} prompt{filteredPrompts.length === 1 ? '' : 's'}.
                  </p>
                </div>
                {filteredPrompts.length > homePrompts.length && (
                  <button
                    onClick={() => setView('listing')}
                    className="inline-flex items-center gap-2 rounded-full border border-zinc-200 px-4 py-2 text-xs font-bold uppercase tracking-widest text-zinc-600 transition-colors hover:border-coral hover:text-coral"
                  >
                    Show All
                    <ArrowRight className="h-3 w-3" />
                  </button>
                )}
              </div>

              {promptLoadError && (
                <div className="mb-8 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
                  {promptLoadError}
                </div>
              )}

              {hasResolvedPromptLoad && !promptLoadError && homePrompts.length === 0 && (
                <div className="mb-8 rounded-2xl border border-zinc-100 bg-zinc-50 px-5 py-8 text-center">
                  <p className="text-sm font-semibold text-zinc-700">No prompts found in the database yet.</p>
                  <p className="mt-2 text-sm text-zinc-500">
                    Add prompts to MongoDB and they will appear here automatically.
                  </p>
                </div>
              )}
              
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {homePrompts.map((prompt) => (
                  <motion.div 
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    key={prompt.id} 
                    className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm hover:shadow-md transition-all flex flex-col"
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-coral">
                        {prompt.icon || <Terminal className="w-5 h-5" />}
                      </div>
                      <div className="flex flex-col items-end gap-1">
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded tracking-widest ${getLevelBadgeClassName(prompt.level)}`}>
                          {getDisplayLevel(prompt.level).toUpperCase()}
                        </span>
                        {prompt.badge && (
                          <span className="text-[8px] font-bold text-white bg-coral px-1.5 py-0.5 rounded">
                            {prompt.badge}
                          </span>
                        )}
                      </div>
                    </div>
                    <h4 className="text-lg font-bold mb-2">{prompt.title}</h4>
                    <p className="text-xs text-zinc-500 leading-relaxed mb-4">
                      {prompt.description}
                    </p>
                    <div className="mt-auto pt-4 border-t border-zinc-50 flex items-center justify-between">
                      <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest">{getPromptCategoryLabel(prompt.category)}</span>
                      <button 
                        onClick={() => setSelectedPrompt(prompt)}
                        className="text-xs font-bold text-coral flex items-center gap-1 hover:gap-2 transition-all"
                      >
                        Details <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </motion.div>
                ))}
              </div>
            </section>
          </>
        ) : view === 'howItWorks' ? (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <div className="max-w-4xl">
              <span className="inline-flex items-center rounded-full bg-coral/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.3em] text-coral">
                How It Works
              </span>
              <h1 className="mt-6 text-4xl md:text-6xl font-bold leading-tight text-zinc-900">
                A cleaner workflow for discovering, storing, and reusing prompts
              </h1>
              <p className="mt-6 max-w-3xl text-lg leading-relaxed text-zinc-600">
                DevPrompt helps teams keep prompt engineering organized. Browse the library by category, open any prompt to review the full template, and use the analyzer when you need structured debugging help.
              </p>
            </div>

            <div className="mt-14 grid gap-6 md:grid-cols-3">
              <div className="rounded-[28px] border border-zinc-100 bg-white p-8 shadow-sm">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-coral/10 text-coral">
                  <Search className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-bold text-zinc-900">1. Explore by category</h2>
                <p className="mt-3 text-sm leading-7 text-zinc-600">
                  Open the library and switch between Backend, Frontend, Database, Cloud, DevOps, Kubernetes, Security, Testing, Architecture, and Debugging prompts. The categories now reflect the actual prompt data shown on the site.
                </p>
              </div>

              <div className="rounded-[28px] border border-zinc-100 bg-white p-8 shadow-sm">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-coral/10 text-coral">
                  <Layers className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-bold text-zinc-900">2. Review full prompt details</h2>
                <p className="mt-3 text-sm leading-7 text-zinc-600">
                  Each prompt includes the title, level, category, expected output, and the reusable prompt template. You can open a prompt card, read the details, and copy the final prompt directly into your workflow.
                </p>
              </div>

              <div className="rounded-[28px] border border-zinc-100 bg-white p-8 shadow-sm">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-coral/10 text-coral">
                  <Activity className="h-6 w-6" />
                </div>
                <h2 className="text-xl font-bold text-zinc-900">3. Debug with the analyzer</h2>
                <p className="mt-3 text-sm leading-7 text-zinc-600">
                  Use the Code Analyzer page to paste code and error messages, then get structured issue summaries, root causes, and fixed code suggestions from the backend analysis service.
                </p>
              </div>
            </div>

            <div className="mt-14 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
              <div className="rounded-[36px] border border-zinc-100 bg-zinc-50 p-8 md:p-10">
                <h2 className="text-2xl font-bold text-zinc-900">What happens behind the scenes</h2>
                <div className="mt-8 space-y-5">
                  <div className="rounded-2xl bg-white p-5 border border-zinc-100">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-900">Prompt loading</h3>
                    <p className="mt-2 text-sm leading-7 text-zinc-600">
                      The frontend fetches prompts from the backend API and renders them by normalized category and level so stored prompts appear consistently on the website.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white p-5 border border-zinc-100">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-900">Prompt levels</h3>
                    <p className="mt-2 text-sm leading-7 text-zinc-600">
                      Prompt levels are standardized before display. The library now uses `Easy`, `Medium`, and `Advanced` across the app for a cleaner, consistent taxonomy.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white p-5 border border-zinc-100">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-900">Prompt management</h3>
                    <p className="mt-2 text-sm leading-7 text-zinc-600">
                      New prompts stored in the database are surfaced in the library automatically, so the website stays aligned with the data source instead of relying only on local fallback content.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[36px] bg-gradient-to-br from-coral to-[#FF8FA3] p-8 md:p-10 text-white">
                <h2 className="text-2xl font-bold">Quick navigation</h2>
                <p className="mt-4 text-sm leading-7 text-white/90">
                  Use these shortcuts to jump directly into the part of the product you need.
                </p>
                <div className="mt-8 space-y-3">
                  <button
                    onClick={() => navigateTo('home')}
                    className="w-full rounded-2xl bg-white/15 px-5 py-4 text-left font-bold transition-colors hover:bg-white/20"
                  >
                    Browse prompt library
                  </button>
                  <button
                    onClick={() => navigateTo('listing')}
                    className="w-full rounded-2xl bg-white/15 px-5 py-4 text-left font-bold transition-colors hover:bg-white/20"
                  >
                    Open full prompt listing
                  </button>
                  <button
                    onClick={() => navigateTo('debugTool')}
                    className="w-full rounded-2xl bg-white/15 px-5 py-4 text-left font-bold transition-colors hover:bg-white/20"
                  >
                    Launch code analyzer
                  </button>
                  <button
                    onClick={() => navigateTo('contact')}
                    className="w-full rounded-2xl bg-white/15 px-5 py-4 text-left font-bold transition-colors hover:bg-white/20"
                  >
                    Contact the team
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : view === 'contact' ? (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <div className="max-w-3xl">
              <span className="inline-flex items-center rounded-full bg-coral/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.3em] text-coral">
                Contact
              </span>
              <h1 className="mt-6 text-4xl md:text-6xl font-bold leading-tight text-zinc-900">
                Let's talk about prompts, product feedback, and support
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-zinc-600">
                Reach out if you want help organizing your prompt library, improving debugging workflows, or sharing feedback about the DevPrompt experience.
              </p>
            </div>

            <div className="mt-14 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div className="rounded-[36px] border border-zinc-100 bg-white p-8 md:p-10 shadow-sm">
                <h2 className="text-2xl font-bold text-zinc-900">Get in touch</h2>
                <div className="mt-8 grid gap-5 md:grid-cols-2">
                  <div className="rounded-2xl bg-zinc-50 p-5 border border-zinc-100">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-900">Email</h3>
                    <p className="mt-2 text-sm text-zinc-600">support@devprompt.app</p>
                    <p className="mt-3 text-sm leading-7 text-zinc-500">
                      For general product help, prompt management questions, and issue reporting.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-zinc-50 p-5 border border-zinc-100">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-900">Sales</h3>
                    <p className="mt-2 text-sm text-zinc-600">sales@devprompt.app</p>
                    <p className="mt-3 text-sm leading-7 text-zinc-500">
                      For team onboarding, custom workflows, and business inquiries.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-zinc-50 p-5 border border-zinc-100">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-900">Community</h3>
                    <p className="mt-2 text-sm text-zinc-600">community@devprompt.app</p>
                    <p className="mt-3 text-sm leading-7 text-zinc-500">
                      For partnerships, contributor ideas, and prompt-sharing collaboration.
                    </p>
                  </div>
                  <div className="rounded-2xl bg-zinc-50 p-5 border border-zinc-100">
                    <h3 className="text-sm font-bold uppercase tracking-widest text-zinc-900">Response time</h3>
                    <p className="mt-2 text-sm text-zinc-600">Within 1 business day</p>
                    <p className="mt-3 text-sm leading-7 text-zinc-500">
                      We prioritize support requests that affect prompt access, prompt syncing, or analyzer usage.
                    </p>
                  </div>
                </div>
              </div>

              <div className="rounded-[36px] bg-zinc-900 p-8 md:p-10 text-white">
                <h2 className="text-2xl font-bold">Need a quick next step?</h2>
                <p className="mt-4 text-sm leading-7 text-zinc-300">
                  Choose where you want to go from here.
                </p>
                <div className="mt-8 space-y-3">
                  <button
                    onClick={() => navigateTo('howItWorks')}
                    className="w-full rounded-2xl bg-white/10 px-5 py-4 text-left font-bold transition-colors hover:bg-white/15"
                  >
                    Read how DevPrompt works
                  </button>
                  <button
                    onClick={() => navigateTo('home')}
                    className="w-full rounded-2xl bg-white/10 px-5 py-4 text-left font-bold transition-colors hover:bg-white/15"
                  >
                    Return to homepage
                  </button>
                  <button
                    onClick={() => navigateTo('debugTool')}
                  className="w-full rounded-2xl bg-white/10 px-5 py-4 text-left font-bold transition-colors hover:bg-white/15"
                  >
                    Open the analyzer
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : view === 'about' ? (
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <div className="max-w-3xl">
              <span className="inline-flex items-center rounded-full bg-coral/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.3em] text-coral">
                About
              </span>
              <h1 className="mt-6 text-4xl md:text-6xl font-bold leading-tight text-zinc-900">
                DevPrompt helps developers find the right prompt faster
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-zinc-600">
                DevPrompt is built to organize high-quality developer prompts by category, difficulty, and real debugging use case so teams can spend less time searching and more time shipping.
              </p>
            </div>

            <div className="mt-14 grid gap-6 lg:grid-cols-3">
              <div className="rounded-[32px] border border-zinc-100 bg-white p-8 shadow-sm">
                <h2 className="text-xl font-bold text-zinc-900">What we do</h2>
                <p className="mt-4 text-sm leading-7 text-zinc-600">
                  We collect practical prompts for backend, frontend, database, cloud, security, testing, architecture, debugging, DevOps, and Kubernetes workflows.
                </p>
              </div>
              <div className="rounded-[32px] border border-zinc-100 bg-white p-8 shadow-sm">
                <h2 className="text-xl font-bold text-zinc-900">Who it's for</h2>
                <p className="mt-4 text-sm leading-7 text-zinc-600">
                  Individual developers, technical teams, and engineering leads who want a clean prompt library tied to real delivery problems instead of generic AI examples.
                </p>
              </div>
              <div className="rounded-[32px] border border-zinc-100 bg-white p-8 shadow-sm">
                <h2 className="text-xl font-bold text-zinc-900">Why it matters</h2>
                <p className="mt-4 text-sm leading-7 text-zinc-600">
                  Better prompt organization means faster debugging, more consistent analysis, and a clearer workflow between the frontend, backend, and stored prompt data.
                </p>
              </div>
            </div>
          </section>
        ) : view === 'privacy' ? (
          <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <div className="max-w-3xl">
              <span className="inline-flex items-center rounded-full bg-coral/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.3em] text-coral">
                Privacy Policy
              </span>
              <h1 className="mt-6 text-4xl md:text-6xl font-bold leading-tight text-zinc-900">
                Privacy Policy
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-zinc-600">
                DevPrompt is designed to keep prompt browsing simple and respectful of user data.
              </p>
            </div>

            <div className="mt-12 space-y-6">
              <div className="rounded-[28px] border border-zinc-100 bg-white p-8 shadow-sm">
                <h2 className="text-xl font-bold text-zinc-900">Information we collect</h2>
                <p className="mt-4 text-sm leading-7 text-zinc-600">
                  We may collect contact details you submit, prompt usage activity inside the product, and technical logs needed to keep the service stable and secure.
                </p>
              </div>
              <div className="rounded-[28px] border border-zinc-100 bg-white p-8 shadow-sm">
                <h2 className="text-xl font-bold text-zinc-900">How we use it</h2>
                <p className="mt-4 text-sm leading-7 text-zinc-600">
                  We use this information to operate the product, improve prompt discovery, respond to support requests, and maintain the reliability of the prompt library and analyzer.
                </p>
              </div>
              <div className="rounded-[28px] border border-zinc-100 bg-white p-8 shadow-sm">
                <h2 className="text-xl font-bold text-zinc-900">Your choices</h2>
                <p className="mt-4 text-sm leading-7 text-zinc-600">
                  If you have questions about your data or want help with account-related requests, contact us through the footer contact page and we will help you directly.
                </p>
              </div>
            </div>
          </section>
        ) : view === 'terms' ? (
          <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12 md:py-16">
            <div className="max-w-3xl">
              <span className="inline-flex items-center rounded-full bg-coral/10 px-4 py-1.5 text-[11px] font-bold uppercase tracking-[0.3em] text-coral">
                Terms of Service
              </span>
              <h1 className="mt-6 text-4xl md:text-6xl font-bold leading-tight text-zinc-900">
                Terms of Service
              </h1>
              <p className="mt-6 text-lg leading-relaxed text-zinc-600">
                These terms describe the basic rules for using DevPrompt and its prompt library responsibly.
              </p>
            </div>

            <div className="mt-12 space-y-6">
              <div className="rounded-[28px] border border-zinc-100 bg-white p-8 shadow-sm">
                <h2 className="text-xl font-bold text-zinc-900">Use of the service</h2>
                <p className="mt-4 text-sm leading-7 text-zinc-600">
                  You may use DevPrompt to browse prompts, explore categories, and access product features in a lawful and responsible way.
                </p>
              </div>
              <div className="rounded-[28px] border border-zinc-100 bg-white p-8 shadow-sm">
                <h2 className="text-xl font-bold text-zinc-900">Content and availability</h2>
                <p className="mt-4 text-sm leading-7 text-zinc-600">
                  We aim to keep prompt content accurate and available, but we may update categories, features, or product behavior as the library evolves.
                </p>
              </div>
              <div className="rounded-[28px] border border-zinc-100 bg-white p-8 shadow-sm">
                <h2 className="text-xl font-bold text-zinc-900">Support and contact</h2>
                <p className="mt-4 text-sm leading-7 text-zinc-600">
                  For support, questions, or commercial inquiries, use the contact information provided on the Contact page in the footer.
                </p>
              </div>
            </div>
          </section>
        ) : view === 'listing' ? (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
            <button 
              onClick={() => navigateTo('home')}
              className="mb-8 flex items-center gap-2 text-zinc-500 hover:text-coral transition-colors font-semibold"
            >
              <ArrowRight className="w-4 h-4 rotate-180" /> Back to Home
            </button>

            <div className="mb-8">
              <h1 className="text-4xl font-bold">Listing Prompt Page</h1>
              <p className="mt-2 text-sm text-zinc-500">
                Showing {filteredPrompts.length} prompt{filteredPrompts.length === 1 ? '' : 's'}.
              </p>
            </div>

            {promptLoadError && (
              <div className="mb-8 rounded-2xl border border-red-200 bg-red-50 px-5 py-4 text-sm text-red-700">
                {promptLoadError}
              </div>
            )}

            {hasResolvedPromptLoad && !promptLoadError && listingPrompts.length === 0 && (
              <div className="mb-8 rounded-2xl border border-zinc-100 bg-zinc-50 px-5 py-8 text-center">
                <p className="text-sm font-semibold text-zinc-700">No prompts available for this category.</p>
                <p className="mt-2 text-sm text-zinc-500">
                  When new prompts are stored in the database, they will appear here.
                </p>
              </div>
            )}

            {/* Category Selector on Listing Page */}
            <div className="flex items-center gap-2 overflow-x-auto pb-8 no-scrollbar">
              {categoryOptions.map((cat) => (
                <button
                  key={cat.id}
                  onClick={() => setActiveCategory(cat.id)}
                  className={`whitespace-nowrap px-5 py-2 rounded-full text-xs font-bold transition-all outline-none focus:ring-2 focus:ring-coral/50 ${
                    activeCategory === cat.id 
                      ? 'bg-coral text-white' 
                      : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {listingPrompts.map((prompt) => (
                <motion.div 
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={prompt.id} 
                  className="bg-white p-6 rounded-2xl border border-zinc-100 shadow-sm hover:shadow-md transition-all flex flex-col"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="w-10 h-10 bg-zinc-50 rounded-xl flex items-center justify-center text-coral">
                      {prompt.icon || <Terminal className="w-5 h-5" />}
                    </div>
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded tracking-widest ${getLevelBadgeClassName(prompt.level)}`}>
                      {getDisplayLevel(prompt.level).toUpperCase()}
                    </span>
                  </div>
                  <h4 className="text-lg font-bold mb-2">{prompt.title}</h4>
                  <p className="text-xs text-zinc-500 leading-relaxed mb-4">
                    {prompt.description}
                  </p>
                  <div className="mt-auto pt-4 border-t border-zinc-50 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-zinc-300 uppercase tracking-widest">{getPromptCategoryLabel(prompt.category)}</span>
                    <button 
                      onClick={() => setSelectedPrompt(prompt)}
                      className="text-xs font-bold text-coral flex items-center gap-1"
                    >
                      Details <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
            <div className="mt-12 text-center">
              <span className="text-sm font-bold text-zinc-300 uppercase tracking-widest">End of Library</span>
            </div>
          </div>
        ) : (
          <DebugToolView />
        )}

        {/* Details Modal */}
        {selectedPrompt && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedPrompt(null)}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              className="relative bg-white rounded-[32px] max-w-2xl w-full p-8 shadow-2xl overflow-hidden"
            >
              <button 
                onClick={() => setSelectedPrompt(null)}
                className="absolute top-6 right-6 p-2 hover:bg-zinc-100 rounded-full transition-colors"
              >
                <X className="w-5 h-5 text-zinc-400" />
              </button>

              <div className="flex items-center gap-4 mb-8">
                <div className="w-12 h-12 bg-zinc-50 rounded-2xl flex items-center justify-center text-coral">
                  {selectedPrompt.icon || <Terminal className="w-6 h-6" />}
                </div>
                <div>
                  <h3 className="text-2xl font-bold">{selectedPrompt.title}</h3>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded tracking-widest ${getLevelBadgeClassName(selectedPrompt.level)}`}>
                          {getDisplayLevel(selectedPrompt.level).toUpperCase()}
                        </span>
                </div>
              </div>

              <div className="relative min-h-[300px] bg-zinc-50 rounded-2xl border border-zinc-100 p-6 overflow-hidden">
                {/* Content Area */}
                <div className={`transition-all duration-500 ${
                  (isFreePromptLevel(selectedPrompt.level) || unlockedPrompts.has(selectedPrompt._id || selectedPrompt.id) || selectedPrompt.unlocked) 
                    ? 'blur-0' 
                    : 'blur-md select-none'
                }`}>
                  {selectedPrompt.whenToUse && selectedPrompt.whenToUse.length > 0 && (
                    <div className="mb-6">
                      <h4 className="text-sm font-bold text-zinc-900 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Activity className="w-4 h-4 text-coral" /> When to Use
                      </h4>
                      <ul className="list-none space-y-2">
                        {selectedPrompt.whenToUse.map((item: string, i: number) => (
                          <li key={i} className="text-sm text-zinc-600 flex items-start gap-2">
                            <ArrowRight className="w-4 h-4 text-zinc-300 mt-0.5" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {selectedPrompt.userInputs && selectedPrompt.userInputs.length > 0 && (
                    <div className="mb-6">
                      <h4 className="text-sm font-bold text-zinc-900 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Code2 className="w-4 h-4 text-coral" /> Required Inputs
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {selectedPrompt.userInputs.map((item: string, i: number) => (
                          <span key={i} className="px-3 py-1 bg-white border border-zinc-200 rounded-lg text-xs font-bold text-zinc-600">
                            {item}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  {selectedPrompt.expectedOutput && (
                    <div className="mb-6">
                      <h4 className="text-sm font-bold text-zinc-900 uppercase tracking-widest mb-3 flex items-center gap-2">
                        <Zap className="w-4 h-4 text-coral" /> Expected Output
                      </h4>
                      <div className="p-4 bg-emerald-50 text-emerald-800 rounded-xl text-sm leading-relaxed border border-emerald-100">
                        {selectedPrompt.expectedOutput}
                      </div>
                    </div>
                  )}

                  <div className="pt-6 border-t border-zinc-200">
                    <h4 className="text-sm font-bold text-zinc-900 uppercase tracking-widest mb-3 flex items-center gap-2">
                      <Terminal className="w-4 h-4 text-coral" /> Prompt Template
                    </h4>
                    <p className="text-sm font-mono text-zinc-600 leading-relaxed whitespace-pre-wrap bg-white p-6 rounded-xl border border-zinc-100">
                      {selectedPrompt.fullText}
                    </p>
                  </div>
                </div>

                {/* Preview for locked content */}
                {!isFreePromptLevel(selectedPrompt.level) && !unlockedPrompts.has(selectedPrompt._id || selectedPrompt.id) && (
                  <div className="absolute inset-0 p-6 pointer-events-none">
                    <p className="text-sm font-mono text-zinc-600 leading-relaxed opacity-100">
                      {selectedPrompt.fullText.split('\n').slice(0, 5).join('\n')}
                      ...
                    </p>
                  </div>
                )}

                {/* Unlock Overlay */}
                {!isFreePromptLevel(selectedPrompt.level) && !unlockedPrompts.has(selectedPrompt._id || selectedPrompt.id) && (
                  <div className="absolute inset-0 flex items-center justify-center bg-white/10 backdrop-blur-[2px]">
                    <div className="bg-white p-8 rounded-3xl shadow-xl border border-zinc-100 text-center max-w-xs">
                      <Lock className="w-8 h-8 text-coral mx-auto mb-4" />
                      <h4 className="text-lg font-bold mb-2">
                        Unlock {getDisplayLevel(selectedPrompt.level)} Prompt
                      </h4>
                      <p className="text-xs text-zinc-500 mb-6">
                        Watch a short ad to view the full prompt.
                      </p>
                      <button 
                        onClick={handleWatchAd}
                        disabled={isAdPlaying}
                        className="w-full py-3 bg-zinc-900 text-white font-bold rounded-xl hover:bg-zinc-800 transition-all flex items-center justify-center gap-2"
                      >
                        {isAdPlaying ? (
                          <>
                            <Activity className="w-4 h-4 animate-pulse" />
                            Watching Ad...
                          </>
                        ) : (
                          <>
                            <Zap className="w-4 h-4" />
                            Watch Ad to Unlock
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}
              </div>

              {/* Actions */}
              {(isFreePromptLevel(selectedPrompt.level) || unlockedPrompts.has(selectedPrompt._id || selectedPrompt.id)) && (
                <div className="mt-8 flex items-center gap-4">
                  <button 
                    onClick={handleCopy}
                    className="flex-1 py-4 bg-coral text-white font-bold rounded-xl hover:bg-coral/90 transition-all flex items-center justify-center gap-2"
                  >
                    {copySuccess ? <ShieldCheck className="w-4 h-4" /> : <Download className="w-4 h-4" />}
                    {copySuccess ? 'Copied!' : 'Copy Prompt'}
                  </button>
                  <button className="flex-1 py-4 border border-zinc-200 text-zinc-600 font-bold rounded-xl hover:bg-zinc-50 transition-all flex items-center justify-center gap-2">
                    <ThumbsUp className="w-4 h-4" />
                    Save to Library
                  </button>
                </div>
              )}
            </motion.div>
          </div>
        )}

        {/* CTA Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="relative bg-gradient-to-r from-coral to-[#FF8FA3] rounded-[48px] p-12 md:p-20 text-center overflow-hidden">
            {/* Decorative circles */}
            <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-white/10 rounded-full" />
            <div className="absolute -top-12 -left-12 w-48 h-48 bg-white/10 rounded-full" />
            
            <div className="relative z-10">
              <h2 className="text-3xl md:text-5xl font-bold text-white mb-6">Ready to transform your code with AI?</h2>
              <p className="text-white/90 text-lg mb-12 max-w-xl mx-auto">
                Join 50,000+ developers engineering the future. Free for personal use.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button 
                  onClick={() => navigateTo('listing')}
                  className="px-10 py-4 bg-white text-coral font-bold rounded-xl hover:bg-zinc-50 transition-all active:scale-95"
                >
                  Get Started Now
                </button>
                <button
                  onClick={() => navigateTo('contact')}
                  className="px-10 py-4 border border-white/40 text-white font-bold rounded-xl hover:bg-white/10 transition-all active:scale-95"
                >
                  Contact Sales
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="bg-white pt-20 pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 mb-20">
            <div className="md:col-span-2">
              <div className="flex items-center gap-2 mb-6">
                <div className="w-6 h-6 bg-coral rounded flex items-center justify-center text-white font-bold text-xs">D</div>
                <span className="font-display font-bold text-lg">DevPrompt</span>
              </div>
              <p className="text-zinc-500 text-sm leading-relaxed max-w-sm mb-8">
                The world's leading community-driven library for professional-grade prompt engineering. Open source and developer-first.
              </p>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-400 hover:text-coral transition-colors cursor-pointer">
                  <Globe className="w-4 h-4" />
                </div>
                <div className="w-8 h-8 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-400 hover:text-coral transition-colors cursor-pointer">
                  <Code2 className="w-4 h-4" />
                </div>
                <div className="w-8 h-8 rounded-full bg-zinc-50 flex items-center justify-center text-zinc-400 hover:text-coral transition-colors cursor-pointer">
                  <MessageSquare className="w-4 h-4" />
                </div>
              </div>
            </div>
            
            <div>
              <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-widest mb-6">Explore</h4>
              <ul className="space-y-4 text-sm text-zinc-500">
                <li><button onClick={() => navigateTo('home')} className="hover:text-coral transition-colors">Home</button></li>
                <li><button onClick={() => navigateTo('listing')} className="hover:text-coral transition-colors">Prompt Library</button></li>
                <li><button onClick={() => navigateTo('howItWorks')} className="hover:text-coral transition-colors">How It Works</button></li>
                <li><button onClick={() => navigateTo('debugTool')} className="hover:text-coral transition-colors">Code Analyzer</button></li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold text-zinc-900 uppercase tracking-widest mb-6">Company</h4>
              <ul className="space-y-4 text-sm text-zinc-500">
                <li><button onClick={() => navigateTo('about')} className="hover:text-coral transition-colors">About</button></li>
                <li><button onClick={() => navigateTo('contact')} className="hover:text-coral transition-colors">Contact</button></li>
                <li><button onClick={() => navigateTo('privacy')} className="hover:text-coral transition-colors">Privacy Policy</button></li>
                <li><button onClick={() => navigateTo('terms')} className="hover:text-coral transition-colors">Terms of Service</button></li>
              </ul>
            </div>
          </div>
          
          <div className="pt-8 border-t border-zinc-50 flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="text-[10px] text-zinc-400">
              Copyright 2024 DevPrompt Inc. Built with love for the open web.
            </div>
            <div className="flex gap-6 text-[10px] text-zinc-400">
              <button onClick={() => navigateTo('about')} className="hover:text-zinc-900 transition-colors">About</button>
              <button onClick={() => navigateTo('privacy')} className="hover:text-zinc-900 transition-colors">Privacy Policy</button>
              <button onClick={() => navigateTo('terms')} className="hover:text-zinc-900 transition-colors">Terms of Service</button>
              <button onClick={() => navigateTo('contact')} className="hover:text-zinc-900 transition-colors">Contact</button>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
