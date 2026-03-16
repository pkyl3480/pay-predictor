"use client";

import { useState } from "react";
import { type Criticality } from "@/data/payBands";
import { criticalityQuestions, type AssessmentAnswer } from "@/data/assessments";

interface CriticalityModalProps {
  onClose: () => void;
  onResult: (criticality: Criticality, answers: AssessmentAnswer[]) => void;
}

const questions = criticalityQuestions;

export default function CriticalityModal({
  onClose,
  onResult,
}: CriticalityModalProps) {
  const [answers, setAnswers] = useState<(number | null)[]>([null, null, null]);

  const allAnswered = answers.every((a) => a !== null);

  function handleSubmit() {
    if (!allAnswered) return;
    const avg = answers.reduce((sum, a) => sum! + a!, 0)! / answers.length;
    let criticality: Criticality;
    if (avg < 0.75) criticality = "Low";
    else if (avg < 1.5) criticality = "Medium";
    else criticality = "High";
    const assessment = questions.map((q, i) => ({
      question: q.question,
      answer: q.options[answers[i]!],
    }));
    onResult(criticality, assessment);
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
      <div className="mx-4 w-full max-w-lg rounded-xl bg-white p-8 shadow-xl">
        <h3 className="text-lg font-semibold text-[#111464]">
          Assess criticality
        </h3>
        <p className="mt-1 text-sm text-gray-500">
          Answer three questions to determine the criticality level.
        </p>

        <div className="mt-6 space-y-6">
          {questions.map((q, qi) => (
            <div key={qi}>
              <p className="text-sm font-medium text-[#111464]">{q.question}</p>
              <div className="mt-2 space-y-1.5">
                {q.options.map((opt, oi) => (
                  <label
                    key={oi}
                    className={`flex cursor-pointer items-center gap-2.5 rounded-md border px-3 py-2 text-sm transition-colors ${
                      answers[qi] === oi
                        ? "border-[#111464] bg-[#111464]/5 text-[#111464]"
                        : "border-gray-200 text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    <input
                      type="radio"
                      name={`crit-q${qi}`}
                      checked={answers[qi] === oi}
                      onChange={() => {
                        const next = [...answers];
                        next[qi] = oi;
                        setAnswers(next);
                      }}
                      className="sr-only"
                    />
                    <span
                      className={`flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                        answers[qi] === oi
                          ? "border-[#111464] bg-[#111464]"
                          : "border-gray-300"
                      }`}
                    >
                      {answers[qi] === oi && (
                        <span className="h-1.5 w-1.5 rounded-full bg-white" />
                      )}
                    </span>
                    {opt}
                  </label>
                ))}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 flex items-center gap-3">
          <button
            onClick={handleSubmit}
            disabled={!allAnswered}
            className="rounded-md bg-[#111464] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0d1050] disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Apply result
          </button>
          <button
            onClick={onClose}
            className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  );
}
