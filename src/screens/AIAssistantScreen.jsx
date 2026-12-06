import { useState, useRef, useEffect } from 'react';
import { LANGUAGE_LABELS } from '../constants/index.js';
import { INITIAL_CATALOG } from '../data/catalog.js';
import { PROVIDER_BY_ID } from '../data/providerDirectory.js';
import { runGroundedCatalogAssistant } from '../services/aiAssistant.js';
import SvgIcon from '../components/common/SvgIcon.jsx';
import PosterArtwork from '../components/common/PosterArtwork.jsx';
import ProviderBadge from '../components/common/ProviderBadge.jsx';

const SAMPLE_PROMPTS = [
  'Find me a thriller on Netflix.',
  'Recommend family movies available with my subscriptions.',
  'Show me Telugu movies rated above 7.',
  'What can I watch without paying extra?',
  'Find a science fiction movie under two hours.',
];

const WELCOME_MESSAGE = {
  id: 'welcome',
  role: 'assistant',
  text: 'Welcome to Streamallfy AI. Ask for movies or TV shows in plain English—every pick is grounded strictly in our authorized catalog and your verified US subscriptions.',
  constraints: null,
  recommendations: [],
};

const AIAssistantScreen = ({
  availabilityMap,
  subscribedProviders,
  favoriteGenres,
  watchlistIds,
  onToggleWatchlist,
  onOpenTitleDetail,
  onPlayDirect,
}) => {
  const [aiMessages, setAiMessages] = useState([WELCOME_MESSAGE]);
  const [aiLastConstraints, setAiLastConstraints] = useState(null);
  const [aiInput, setAiInput] = useState('');
  const [aiThinking, setAiThinking] = useState(false);
  const threadEndRef = useRef(null);

  useEffect(() => {
    if (aiMessages.length > 1 || aiThinking) {
      threadEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [aiMessages.length, aiThinking]);

  const handleSendAiPrompt = (customPrompt) => {
    const prompt = (customPrompt ?? aiInput).trim();
    if (!prompt || aiThinking) return;
    setAiInput('');
    setAiThinking(true);
    setAiMessages((prev) => [...prev, { id: `u-${Date.now()}`, role: 'user', text: prompt }]);

    setTimeout(() => {
      const res = runGroundedCatalogAssistant({
        prompt,
        catalog: INITIAL_CATALOG,
        availabilityMap,
        subscribedProviders,
        favoriteGenres,
        priorContext: aiLastConstraints,
      });
      setAiLastConstraints(res.parsed_constraints);
      setAiMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: res.assistant_summary,
          constraints: res.parsed_constraints,
          recommendations: res.recommendations,
        },
      ]);
      setAiThinking(false);
    }, 220);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5 px-4 sm:px-6 py-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-white/[0.07]">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#e50914] to-rose-700 flex items-center justify-center shadow-lg shadow-[#e50914]/20">
            <SvgIcon name="sparkles" className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-white tracking-tight">Streamallfy AI</h1>
            <p className="text-xs text-zinc-400">
              Natural-language discovery grounded in your verified US subscriptions.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            setAiLastConstraints(null);
            setAiMessages([
              {
                id: `reset-${Date.now()}`,
                role: 'assistant',
                text: 'Started a fresh discovery session. What are you in the mood to watch?',
                constraints: null,
                recommendations: [],
              },
            ]);
          }}
          className="min-h-[40px] px-3.5 py-2 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/[0.08] text-xs font-semibold text-zinc-200 cursor-pointer transition-colors"
        >
          New Session
        </button>
      </div>

      {/* Prompt chips */}
      <div className="flex flex-wrap gap-2">
        {SAMPLE_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => handleSendAiPrompt(prompt)}
            className="min-h-[38px] px-3.5 py-1.5 rounded-full bg-[#121216] hover:bg-[#18181d] border border-white/[0.08] hover:border-white/20 text-xs text-zinc-300 hover:text-white transition-all cursor-pointer text-left"
          >
            {prompt}
          </button>
        ))}
      </div>

      {/* Conversation thread */}
      <div className="space-y-4">
        {aiMessages.map((msg) => (
          <div
            key={msg.id}
            className={`p-4 sm:p-5 rounded-2xl border space-y-3.5 animate-fade-in ${
              msg.role === 'user'
                ? 'bg-[#18181d] border-white/10 ml-6 sm:ml-16'
                : 'bg-[#121216] border-white/[0.07] mr-2 sm:mr-10'
            }`}
          >
            <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              {msg.role === 'assistant' && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#e50914]" />
              )}
              <span>{msg.role === 'user' ? 'You' : 'Streamallfy AI'}</span>
            </div>

            <p className="text-xs sm:text-sm text-zinc-100 leading-relaxed">{msg.text}</p>

            {msg.constraints && (
              <div className="flex flex-wrap gap-1.5">
                {(msg.constraints.genres || []).map((g) => (
                  <span
                    key={g}
                    className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-semibold text-zinc-200"
                  >
                    Genre: {g}
                  </span>
                ))}
                {(msg.constraints.provider_ids || []).map((pid) => (
                  <span
                    key={pid}
                    className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-semibold text-zinc-200"
                  >
                    Service: {PROVIDER_BY_ID[pid]?.name || pid}
                  </span>
                ))}
                {msg.constraints.use_my_subscriptions && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-semibold text-emerald-300">
                    My Subscriptions
                  </span>
                )}
                {msg.constraints.subscription_only && (
                  <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-semibold text-emerald-300">
                    No Extra Rent/Buy
                  </span>
                )}
                {msg.constraints.language_code && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[10px] font-semibold text-amber-300">
                    Language: {LANGUAGE_LABELS[msg.constraints.language_code] || msg.constraints.language_code}
                  </span>
                )}
                {typeof msg.constraints.min_rating === 'number' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 border border-amber-500/35 text-[10px] font-semibold text-amber-300">
                    Rating &gt; {msg.constraints.min_rating}
                  </span>
                )}
                {typeof msg.constraints.max_runtime_minutes === 'number' && (
                  <span className="px-2.5 py-0.5 rounded-full bg-white/[0.06] border border-white/10 text-[10px] font-semibold text-zinc-200">
                    Runtime &le; {msg.constraints.max_runtime_minutes}m
                  </span>
                )}
              </div>
            )}

            {Array.isArray(msg.recommendations) && msg.recommendations.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                {msg.recommendations.map((rec) => {
                  const item = rec.item;
                  const isSaved = watchlistIds.includes(item.id);
                  const canPlay = Boolean((item.openLicenseStream || item.trailerKey || item.tmdbId) && onPlayDirect);
                  return (
                    <div
                      key={`${msg.id}-${rec.content_id}`}
                      className="p-3.5 rounded-2xl bg-[#09090b] border border-white/[0.08] hover:border-white/20 transition-all flex flex-col justify-between gap-3"
                    >
                      <div className="flex gap-3">
                        <div
                          onClick={() => onOpenTitleDetail(item)}
                          className="w-16 h-24 rounded-xl overflow-hidden flex-shrink-0 cursor-pointer ring-1 ring-white/10"
                        >
                          <PosterArtwork item={item} showBadge={false} className="w-full h-full" />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider truncate">
                              {item.genres?.slice(0, 2).join(' · ')}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-300 tabular-nums">
                              <SvgIcon name="star" className="w-3 h-3 text-amber-400" filled />
                              <span>{item.rating.toFixed(1)}</span>
                            </span>
                          </div>
                          <h4
                            onClick={() => onOpenTitleDetail(item)}
                            className="text-sm font-bold text-white hover:text-zinc-300 cursor-pointer line-clamp-1"
                          >
                            {item.title}
                          </h4>
                          <p className="text-[11px] text-zinc-400">
                            {item.releaseYear} · {item.durationLabel} ·{' '}
                            {LANGUAGE_LABELS[item.originalLanguage] || item.originalLanguage}
                          </p>
                          <p className="text-[11px] text-zinc-300 leading-snug">{rec.explanation}</p>
                        </div>
                      </div>

                      <div className="space-y-2.5 pt-2.5 border-t border-white/[0.06]">
                        <div className="flex flex-wrap gap-1.5">
                          {rec.verified_offers.map((offer, i) => (
                            <ProviderBadge
                              key={`${offer.provider_id}-${i}`}
                              providerId={offer.provider_id}
                              isSubscribed={subscribedProviders.includes(offer.provider_id)}
                              size="xs"
                            />
                          ))}
                        </div>
                        <div className="flex items-center gap-2">
                          {canPlay && (
                            <button
                              type="button"
                              onClick={() => onPlayDirect(item)}
                              className="min-h-[44px] inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-white hover:bg-zinc-200 text-xs font-bold text-black cursor-pointer transition-colors"
                            >
                              <SvgIcon name="play" className="w-3.5 h-3.5" filled />
                              <span>{item.openLicenseStream ? 'Play' : 'Trailer'}</span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => onOpenTitleDetail(item)}
                            className="flex-1 min-h-[44px] py-2 px-3 rounded-xl bg-white/[0.07] hover:bg-white/15 border border-white/10 text-xs font-semibold text-white cursor-pointer transition-colors"
                          >
                            Where to Watch
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleWatchlist(item.id, item)}
                            aria-label={isSaved ? 'Remove from My List' : 'Add to My List'}
                            className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border cursor-pointer transition-colors ${
                              isSaved
                                ? 'bg-emerald-500/15 border-emerald-400/50 text-emerald-300'
                                : 'bg-white/[0.04] border-white/10 text-zinc-300 hover:text-white'
                            }`}
                          >
                            <SvgIcon name={isSaved ? 'check' : 'plus'} className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        ))}

        {aiThinking && (
          <div className="p-4 rounded-2xl bg-[#121216] border border-white/[0.07] flex items-center gap-2.5 text-xs text-zinc-400">
            <span className="flex gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse" />
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse" />
              <span className="w-1.5 h-1.5 rounded-full bg-zinc-400 animate-pulse" />
            </span>
            <span>Searching authorized catalog and verifying US availability...</span>
          </div>
        )}
        <div ref={threadEndRef} />
      </div>

      {/* Composer */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendAiPrompt();
        }}
        className="sticky bottom-20 lg:bottom-4 z-10 flex gap-2 p-2 rounded-2xl bg-[#121216]/95 backdrop-blur-xl border border-white/10 shadow-2xl shadow-black/60"
      >
        <input
          type="text"
          value={aiInput}
          onChange={(e) => setAiInput(e.target.value)}
          placeholder="Ask Streamallfy AI (e.g., 'Find me a thriller on Netflix')..."
          aria-label="Ask Streamallfy AI"
          className="flex-1 min-h-[44px] bg-transparent px-3 text-sm text-white placeholder:text-zinc-500 outline-none"
        />
        <button
          type="submit"
          disabled={!aiInput.trim() || aiThinking}
          className="min-h-[44px] px-4 rounded-xl bg-[#e50914] hover:bg-[#f6121d] disabled:opacity-40 text-xs sm:text-sm font-semibold text-white cursor-pointer flex items-center gap-1.5 transition-colors"
        >
          <SvgIcon name="send" className="w-4 h-4" />
          <span className="hidden sm:inline">Ask AI</span>
        </button>
      </form>
    </div>
  );
};

export default AIAssistantScreen;
