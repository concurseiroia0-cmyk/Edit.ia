"use client";

import React, { useState, useCallback } from "react";
import { useProjectStore } from "@/engine/store/projectStore";
import {
  reviewProject,
  applyAutoFixes,
  ReviewResult,
  ReviewIssue,
} from "@/engine/creator/review";

export const ReviewPanel: React.FC = () => {
  const project = useProjectStore((s) => s.project);
  const loadProject = useProjectStore((s) => s.loadProject);
  const [result, setResult] = useState<ReviewResult | null>(null);
  const [applied, setApplied] = useState<string[]>([]);

  const handleReview = useCallback(() => {
    if (!project) return;
    const reviewResult = reviewProject(project);
    setResult(reviewResult);
    setApplied([]);
  }, [project]);

  const handleApplyAll = useCallback(() => {
    if (!project || !result) return;
    const { project: updated, applied: fixes } = applyAutoFixes(project, result.issues, true);
    loadProject(updated);
    setApplied(fixes);
  }, [project, result, loadProject]);

  const handleApplyOne = useCallback(
    (issue: ReviewIssue) => {
      if (!project || !issue.autoFix) return;
      const { project: updated, applied: fixes } = applyAutoFixes(project, [issue], false);
      loadProject(updated);
      setApplied((prev) => [...prev, ...fixes]);
    },
    [project, loadProject]
  );

  const scoreColor =
    !result
      ? "text-zinc-500"
      : result.score >= 80
      ? "text-green-400"
      : result.score >= 60
      ? "text-yellow-400"
      : "text-red-400";

  return (
    <div className="p-3 space-y-3">
      <h3 className="text-sm font-semibold text-zinc-200">✨ Revisão</h3>
      <p className="text-[10px] text-zinc-500">
        O AI Director analisa seu vídeo e sugere melhorias.
      </p>

      <button onClick={handleReview} className="btn-primary w-full text-xs py-2">
        🔍 Revisar vídeo
      </button>

      {result && (
        <div className="space-y-3">
          {/* Score */}
          <div className="flex items-center gap-2">
            <div className={`text-2xl font-bold ${scoreColor}`}>{result.score}</div>
            <div className="text-xs text-zinc-400">{result.summary}</div>
          </div>

          {/* Issues */}
          {result.issues.length > 0 && (
            <div className="space-y-2">
              {result.issues.map((issue) => (
                <div
                  key={issue.id}
                  className={`p-2 rounded-lg border ${
                    issue.severity === "warning"
                      ? "border-yellow-800/50 bg-yellow-900/10"
                      : issue.severity === "suggestion"
                      ? "border-blue-800/50 bg-blue-900/10"
                      : "border-zinc-700 bg-zinc-800/30"
                  }`}
                >
                  <div className="flex items-start gap-2">
                    <span className="text-sm mt-0.5">
                      {issue.severity === "warning"
                        ? "⚠️"
                        : issue.severity === "suggestion"
                        ? "💡"
                        : "ℹ️"}
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs font-medium text-zinc-200">
                        {issue.title}
                      </div>
                      <div className="text-[10px] text-zinc-500 mt-0.5">
                        {issue.description}
                      </div>
                      <div className="text-[10px] text-blue-400 mt-1">
                        → {issue.suggestion}
                      </div>
                    </div>
                    {issue.autoFix && !applied.includes(issue.autoFix.description) && (
                      <button
                        onClick={() => handleApplyOne(issue)}
                        className="text-[9px] px-2 py-0.5 rounded bg-blue-600/20 text-blue-400 hover:bg-blue-600/30 whitespace-nowrap"
                      >
                        Corrigir
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Apply All */}
          {result.issues.some((i) => i.autoFix) && applied.length === 0 && (
            <button onClick={handleApplyAll} className="btn-primary w-full text-xs py-2">
              ✨ Aplicar todas as correções
            </button>
          )}

          {applied.length > 0 && (
            <div className="text-[10px] text-green-400 bg-green-900/20 rounded p-2">
              ✅ {applied.length} correção{applied.length > 1 ? "ões" : ""} aplicada{applied.length > 1 ? "s" : ""}:
              <ul className="mt-1 space-y-0.5">
                {applied.map((a, i) => (
                  <li key={i}>• {a}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
