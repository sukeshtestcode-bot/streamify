import { useState } from 'react';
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
  text: 'Welcome to Streamify AI. Ask me for movies or TV shows using natural language—every pick is grounded strictly in the authorized catalog and your verified US subscriptions.',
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
}) => {
  const [aiMessages, setAiMessages] = useState([WELCOME_MESSAGE]);
  const [aiLastConstraints, setAiLastConstraints] = useState(null);
  const [aiInput, setAiInput] = useState('');
  const [aiThinking, setAiThinking] = useState(false);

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
    }, 180);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="p-4 sm:p-5 rounded-3xl bg-[#0D1326] border border-violet-500/40 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600/30 to-violet-600/30 border border-violet-400/40 flex items-center justify-center">
            <SvgIcon name="sparkles" className="w-5 h-5 text-violet-300" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base sm:text-lg font-extrabold text-white">
                Streamify AI Discovery Assistant
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/40 text-[10px] font-extrabold uppercase text-emerald-300">
                Grounded Catalog &amp; US Availability
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Understands genres, runtime, language, ratings, and your active subscriptions—never invents unverified links.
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
                text: 'Started a fresh discovery session. What would you like to watch?',
                constraints: null,
                recommendations: [],
              },
            ]);
          }}
          className="min-h-[44px] px-3.5 py-2 rounded-xl bg-[#060913] hover:bg-slate-800 border border-slate-700 text-xs font-bold text-slate-200 cursor-pointer"
        >
          New Session
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {SAMPLE_PROMPTS.map((prompt) => (
          <button
            key={prompt}
            type="button"
            onClick={() => handleSendAiPrompt(prompt)}
            className="min-h-[40px] px-3 py-1.5 rounded-xl bg-[#0D1326] hover:bg-violet-600/20 border border-slate-800 hover:border-violet-500/40 text-xs text-slate-200 cursor-pointer"
          >
            {prompt}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {aiMessages.map((msg) => (
          <div
            key={msg.id}
            className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${
              msg.role === 'user'
                ? 'bg-blue-600/20 border-blue-500/40 ml-6 sm:ml-14'
                : 'bg-[#0D1326] border-slate-800 mr-2 sm:mr-10'
            }`}
          >
            <div className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              {msg.role === 'user' ? 'You' : 'Streamify AI'}
            </div>
            <p className="text-xs sm:text-sm text-slate-100 leading-relaxed">{msg.text}</p>

            {msg.constraints && (
              <div className="flex flex-wrap gap-1.5">
                {(msg.constraints.genres || []).map((g) => (
                  <span
                    key={g}
                    className="px-2 py-0.5 rounded-md bg-violet-500/15 border border-violet-500/35 text-[10px] font-bold text-violet-200"
                  >
                    Genre: {g}
                  </span>
                ))}
                {(msg.constraints.provider_ids || []).map((pid) => (
                  <span
                    key={pid}
                    className="px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/35 text-[10px] font-bold text-sky-200"
                  >
                    Service: {PROVIDER_BY_ID[pid]?.name || pid}
                  </span>
                ))}
                {msg.constraints.use_my_subscriptions && (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-bold text-emerald-200">
                    My Subscriptions
                  </span>
                )}
                {msg.constraints.subscription_only && (
                  <span className="px-2 py-0.5 rounded-md bg-emerald-500/15 border border-emerald-500/35 text-[10px] font-bold text-emerald-200">
                    No Extra Rent/Buy
                  </span>
                )}
                {msg.constraints.language_code && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/35 text-[10px] font-bold text-amber-200">
                    Language: {LANGUAGE_LABELS[msg.constraints.language_code] || msg.constraints.language_code}
                  </span>
                )}
                {typeof msg.constraints.min_rating === 'number' && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-500/15 border border-amber-500/35 text-[10px] font-bold text-amber-200">
                    Rating &gt; {msg.constraints.min_rating}
                  </span>
                )}
                {typeof msg.constraints.max_runtime_minutes === 'number' && (
                  <span className="px-2 py-0.5 rounded-md bg-sky-500/15 border border-sky-500/35 text-[10px] font-bold text-sky-200">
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
                  return (
                    <div
                      key={`${msg.id}-${rec.content_id}`}
                      className="p-3.5 rounded-2xl bg-[#060913] border border-slate-800 hover:border-sky-500/50 transition-all flex flex-col justify-between gap-3"
                    >
                      <div className="flex gap-3">
                        <div
                          onClick={() => onOpenTitleDetail(item)}
                          className="w-16 h-24 rounded-xl overflow-hidden flex-shrink-0 cursor-pointer"
                        >
                          <PosterArtwork item={item} className="w-full h-full" />
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-center justify-between gap-1">
                            <span className="text-[10px] font-mono text-slate-500 truncate">
                              {rec.content_id}
                            </span>
                            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-300">
                              <SvgIcon name="star" className="w-3 h-3 text-amber-400" filled />
                              <span>{item.rating.toFixed(1)}</span>
                            </span>
                          </div>
                          <h4
                            onClick={() => onOpenTitleDetail(item)}
                            className="text-sm font-extrabold text-white hover:text-sky-300 cursor-pointer line-clamp-1"
                          >
                            {item.title}
                          </h4>
                          <p className="text-[11px] text-slate-400">
                            {item.releaseYear} · {item.durationLabel} ·{' '}
                            {LANGUAGE_LABELS[item.originalLanguage] || item.originalLanguage}
                          </p>
                          <p className="text-[11px] text-slate-300 leading-snug">{rec.explanation}</p>
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-slate-800/80">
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
                          <button
                            type="button"
                            onClick={() => onOpenTitleDetail(item)}
                            className="flex-1 min-h-[44px] py-1.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-xs font-bold text-white cursor-pointer"
                          >
                            Open Details
                          </button>
                          <button
                            type="button"
                            onClick={() => onToggleWatchlist(item.id, item)}
                            aria-label={isSaved ? 'Remove from My List' : 'Add to My List'}
                            className={`min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl border cursor-pointer ${
                              isSaved
                                ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-300'
                                : 'bg-slate-900 border-slate-700 text-slate-300'
                            }`}
                          >
                            <SvgIcon name={isSaved ? 'check' : 'plus'} className="w-3.5 h-3.5" />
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
          <div className="p-4 rounded-2xl bg-[#0D1326] border border-violet-500/35 text-xs text-violet-300">
            Searching authorized catalog and verifying US streaming availability...
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleSendAiPrompt();
        }}
        className="flex gap-2"
      >
        <input
          type="text"
          value={aiInput}
          onChange={(e) => setAiInput(e.target.value)}
          placeholder="Ask Streamify AI (e.g., 'Find me a thriller on Netflix' or 'Telugu movies rated above 7')..."
          aria-label="Ask Streamify AI"
          className="flex-1 min-h-[44px] rounded-2xl bg-[#0D1326] border border-slate-800 focus:border-violet-500 px-4 py-3.5 text-xs sm:text-sm text-white outline-none"
        />
        <button
          type="submit"
          disabled={!aiInput.trim()}
          className="min-h-[44px] px-5 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 hover:from-blue-500 hover:to-violet-500 disabled:opacity-50 text-xs font-bold text-white cursor-pointer flex items-center gap-1.5"
        >
          <SvgIcon name="send" className="w-4 h-4" />
          <span className="hidden sm:inline">Ask AI</span>
        </button>
      </form>
    </div>
  );
};

export default AIAssistantScreen;
