import React, { useState } from "react";
import { FaSearch, FaCopy, FaTrash, FaSync, FaCheck, FaTimes, FaExternalLinkAlt } from "react-icons/fa";
import { useTabbycatQuery } from "../../lib/useTabbycatQuery";

const RANK_STYLE = {
  "1st": { color: "text-emerald-600", badge: "bg-emerald-50 border-emerald-200 text-emerald-700", arrow: "▲" },
  "2nd": { color: "text-cyan-600", badge: "bg-cyan-50 border-cyan-200 text-cyan-700", arrow: "▲" },
  "3rd": { color: "text-orange-600", badge: "bg-orange-50 border-orange-200 text-orange-700", arrow: "▼" },
  "4th": { color: "text-rose-600", badge: "bg-rose-50 border-rose-200 text-rose-700", arrow: "▼" },
  advancing: { color: "text-emerald-600", badge: "bg-emerald-50 border-emerald-200 text-emerald-700", arrow: "▲" },
  eliminated: { color: "text-rose-600", badge: "bg-rose-50 border-rose-200 text-rose-700", arrow: "▼" },
};

export function RankBadge({ result, compact = false, speaks = null, clickable = false }) {
  if (!result) {
    return <span className="text-gray-300 text-xs">—</span>;
  }
  const key = result.toLowerCase();
  const cfg = RANK_STYLE[key] || {
    color: "text-slate-600",
    badge: "bg-slate-50 border-slate-200 text-slate-700",
    arrow: "•",
  };

  if (compact) {
    return (
      <div
        className={`flex flex-col items-center leading-tight ${cfg.color} ${
          clickable ? "cursor-pointer hover:opacity-75 transition-opacity" : ""
        }`}
        title={clickable ? "Click to inspect debate ballot" : undefined}
      >
        <span className="text-[9px] font-black">{cfg.arrow}</span>
        <span className="text-[11px] font-bold">{result}</span>
        {speaks !== null && speaks !== undefined && (
          <span className="text-[10px] text-slate-400 font-medium">{speaks}</span>
        )}
      </div>
    );
  }

  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold border capitalize ${cfg.badge}`}>
      <span className="text-[9px]">{cfg.arrow}</span>
      {result}
    </span>
  );
}

export function TeamNameCell({ team, showSpeakers = true }) {
  if (!team) return <span className="text-gray-400">—</span>;
  const fullDifferent = team.fullName && team.fullName !== team.shortName;
  const subtitleParts = [];
  if (fullDifferent) subtitleParts.push(team.fullName);
  if (showSpeakers && Array.isArray(team.speakers) && team.speakers.length > 0) {
    subtitleParts.push(team.speakers.join(", "));
  }

  return (
    <div className="min-w-0">
      <div className="flex items-center gap-2 font-bold text-indigo-900">
        {team.emoji && <span className="text-base shrink-0">{team.emoji}</span>}
        <span className="truncate">{team.shortName || team.fullName}</span>
      </div>
      {subtitleParts.length > 0 && (
        <div className="text-[11px] text-slate-400 truncate mt-0.5" title={subtitleParts.join(" • ")}>
          {subtitleParts.join(" • ")}
        </div>
      )}
    </div>
  );
}

export function TableToolbar({
  searchTerm,
  onSearchChange,
  placeholder = "Find in Table",
  onCopy,
  onClear,
  onRefresh,
  loading = false,
  countLabel = "",
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyClick = () => {
    if (!onCopy) return;
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 1600);
  };

  return (
    <div className="flex flex-wrap items-center mb-4 border border-gray-200 rounded-md overflow-hidden shadow-sm bg-white">
      <div className="relative flex-grow min-w-[220px]">
        <input
          type="text"
          value={searchTerm}
          placeholder={placeholder}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full px-10 py-2.5 text-sm text-slate-800 focus:outline-none placeholder-gray-400"
        />
        <FaSearch className="absolute left-3.5 top-3.5 text-gray-300 text-xs" />
      </div>
      {countLabel && (
        <span className="px-3 py-2 text-[11px] font-bold uppercase tracking-wider text-slate-400 bg-slate-50 border-l border-gray-100 hidden sm:inline">
          {countLabel}
        </span>
      )}
      {onClear && (
        <button
          type="button"
          onClick={onClear}
          title="Clear search"
          className="px-3.5 py-2.5 bg-[#e2e8f0] border-l border-gray-200 text-slate-600 hover:bg-slate-300 transition-colors"
        >
          <FaTrash className="text-xs" />
        </button>
      )}
      {onCopy && (
        <button
          type="button"
          onClick={handleCopyClick}
          title="Copy visible rows"
          className="px-4 py-2.5 bg-[#e2e8f0] border-l border-gray-200 text-slate-600 hover:bg-slate-300 transition-colors flex items-center gap-1.5 text-xs font-semibold"
        >
          {copied ? (
            <>
              <FaCheck className="text-emerald-600" />
              <span className="text-emerald-700">Copied</span>
            </>
          ) : (
            <FaCopy className="text-xs" />
          )}
        </button>
      )}
      {onRefresh && (
        <button
          type="button"
          onClick={onRefresh}
          title="Refresh data"
          className="px-3.5 py-2.5 bg-purple-700 text-white hover:bg-purple-800 transition-colors flex items-center gap-1.5 text-xs font-bold"
        >
          <FaSync className={loading ? "animate-spin text-xs" : "text-xs"} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      )}
    </div>
  );
}

export function LoadingState({ message = "Loading live WUDC 2025 Tabbycat data..." }) {
  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-lg border border-gray-200 shadow-xl p-12 text-center">
      <div className="w-8 h-8 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
      <p className="text-sm font-medium text-slate-500">{message}</p>
    </div>
  );
}

export function ErrorState({ error, onRetry }) {
  return (
    <div className="bg-white/95 backdrop-blur-sm rounded-lg border border-rose-200 shadow-xl p-10 text-center">
      <p className="text-rose-600 font-bold mb-2">Unable to load Tabbycat data</p>
      <p className="text-sm text-slate-500 mb-5">{error}</p>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="px-5 py-2 bg-purple-700 text-white text-xs font-bold uppercase tracking-wider rounded-md hover:bg-purple-800 transition-colors"
        >
          Retry Sync
        </button>
      )}
    </div>
  );
}

export function SafeParagraphs({ text }) {
  if (!text) return null;
  const paragraphs = String(text)
    .split(/\n\s*\n/)
    .map((p) => p.trim())
    .filter(Boolean);
  return (
    <div className="space-y-2.5 text-sm text-slate-700 leading-relaxed text-left">
      {paragraphs.map((p, idx) => (
        <p key={idx}>{p}</p>
      ))}
    </div>
  );
}

export function ScoresheetModal({ tournament = "open", debateId, onClose }) {
  const { data, loading, error } = useTabbycatQuery(
    debateId ? `/api/tabbycat/${tournament}/debates/${debateId}/scoresheet` : null,
    { enabled: Boolean(debateId) }
  );

  if (!debateId) return null;

  return (
    <div className="fixed inset-0 bg-slate-900/75 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl overflow-hidden border border-gray-200 max-h-[90vh] flex flex-col">
        <div className="bg-gradient-to-r from-[#2e1065] to-[#1e1b4b] p-5 text-white flex justify-between items-start gap-4">
          <div>
            <h3 className="text-lg font-bold leading-snug">
              {data?.title || `Debate Ballot #${debateId}`}
            </h3>
            {data?.subtitle && (
              <p className="text-xs text-purple-200 mt-1 font-medium">{data.subtitle}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-white/70 hover:text-white p-1"
            aria-label="Close ballot modal"
          >
            <FaTimes />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-5">
          {loading ? (
            <div className="py-10 text-center text-slate-400">
              <div className="w-7 h-7 border-4 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
              Fetching official Tabbycat scoresheet...
            </div>
          ) : error ? (
            <div className="py-8 text-center text-rose-600 text-sm font-medium">{error}</div>
          ) : (
            <>
              {data?.motion && (
                <div className="p-4 bg-slate-50 border border-slate-200 rounded-lg">
                  <div className="text-[10px] font-black uppercase tracking-widest text-purple-700 mb-1">
                    Motion
                  </div>
                  <p className="text-sm font-semibold text-slate-800">{data.motion}</p>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {(data?.teams || []).map((t) => (
                  <div
                    key={t.side}
                    className="border border-gray-200 rounded-lg overflow-hidden bg-white shadow-sm"
                  >
                    <div className="px-4 py-2.5 bg-slate-50 border-b border-gray-200 flex items-center justify-between gap-2">
                      <div>
                        <span className="text-[10px] font-black uppercase tracking-widest text-purple-700">
                          {t.side}
                        </span>
                        <h4 className="font-bold text-slate-800 text-sm">{t.teamName}</h4>
                      </div>
                      <RankBadge result={t.rank} />
                    </div>
                    <div className="divide-y divide-gray-100">
                      {t.speakers.map((s, idx) => (
                        <div key={idx} className="px-4 py-2 flex items-center justify-between text-xs">
                          <span className="text-slate-600">
                            <span className="font-bold text-slate-400 mr-2">{s.role}</span>
                            {s.speaker}
                          </span>
                          <span className="font-bold text-slate-800 tabular-nums">{s.score}</span>
                        </div>
                      ))}
                      <div className="px-4 py-2.5 bg-purple-50/60 flex items-center justify-between text-xs font-bold">
                        <span className="text-purple-900">Team Total ({t.points} pts)</span>
                        <span className="text-purple-800 text-sm tabular-nums">{t.total}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="p-4 bg-slate-50 border-t border-gray-200 flex items-center justify-between gap-3">
          <a
            href={`https://wudc2025.calicotab.com/${tournament}/results/debate/${debateId}/scoresheets/`}
            target="_blank"
            rel="noreferrer"
            className="text-xs font-bold text-purple-700 hover:underline flex items-center gap-1.5"
          >
            Source Ballot on Calicotab <FaExternalLinkAlt className="text-[10px]" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2 bg-purple-700 text-white rounded text-xs font-bold uppercase tracking-widest hover:bg-purple-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
