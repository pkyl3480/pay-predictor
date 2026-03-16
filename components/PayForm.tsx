"use client";

import { useState } from "react";
import {
  countries,
  type Criticality,
  type Proficiency,
} from "@/data/payBands";
import { type AssessmentAnswer } from "@/data/assessments";
import ProficiencyModal from "./ProficiencyModal";
import CriticalityModal from "./CriticalityModal";

interface PayFormProps {
  country: string;
  level: string;
  proficiency: Proficiency;
  criticality: Criticality;
  onCountryChange: (v: string) => void;
  onLevelChange: (v: string) => void;
  onProficiencyChange: (v: Proficiency, answers?: AssessmentAnswer[]) => void;
  onCriticalityChange: (v: Criticality, answers?: AssessmentAnswer[]) => void;
  onCalculate: () => void;
}

const proficiencies = [
  { value: "1", label: "1 (learning)" },
  { value: "2", label: "2 (developing)" },
  { value: "3", label: "3 (mastery)" },
  { value: "4", label: "4 (advanced)" },
  { value: "5", label: "5 (expert)" },
];

function Field({
  label,
  required,
  hint,
  children,
}: {
  label: string;
  required?: boolean;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label className="mb-1.5 block text-sm font-medium text-gray-700">
        {label}
        {required && <span className="text-gray-400">*</span>}
      </label>
      {children}
      {hint && <p className="mt-1.5 text-xs text-gray-400">{hint}</p>}
    </div>
  );
}

export default function PayForm({
  country,
  level,
  proficiency,
  criticality,
  onCountryChange,
  onLevelChange,
  onProficiencyChange,
  onCriticalityChange,
  onCalculate,
}: PayFormProps) {
  const [showProfModal, setShowProfModal] = useState(false);
  const [showCritModal, setShowCritModal] = useState(false);
  const countryConfig = countries.find((c) => c.name === country);
  const levels = countryConfig?.levels ?? [];

  const selectClass =
    "w-full rounded-md border border-gray-300 bg-white px-3 py-2.5 text-sm text-[#111464] focus:border-gray-400 focus:outline-none";

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-6">
      <div className="space-y-5">
        <Field label="Country" hint="Select the country for pay data">
          <select
            value={country}
            onChange={(e) => {
              onCountryChange(e.target.value);
              const newConfig = countries.find((c) => c.name === e.target.value);
              if (newConfig && !newConfig.levels.includes(level)) {
                onLevelChange(newConfig.levels[0]);
              }
            }}
            className={selectClass}
          >
            {countries.map((c) => (
              <option key={c.name} value={c.name}>
                {c.name}
              </option>
            ))}
          </select>
        </Field>

        <Field label="Job level" required hint="What role are you hiring for?">
          <select
            value={level}
            onChange={(e) => onLevelChange(e.target.value)}
            className={selectClass}
          >
            {levels.map((l) => (
              <option key={l} value={l}>
                Job level {l.replace("L", "")}
              </option>
            ))}
          </select>
        </Field>

        <div>
          <Field label="Job proficiency">
            <select
              value={String(proficiency)}
              onChange={(e) =>
                onProficiencyChange(Number(e.target.value) as Proficiency)
              }
              className={selectClass}
            >
              {proficiencies.map((p) => (
                <option key={p.value} value={p.value}>
                  {p.label}
                </option>
              ))}
            </select>
          </Field>
          <button
            type="button"
            onClick={() => setShowProfModal(true)}
            className="mt-1.5 text-xs text-[#111464]/60 underline hover:text-[#111464] transition-colors"
          >
            Help me decide
          </button>
        </div>

        {showProfModal && (
          <ProficiencyModal
            onClose={() => setShowProfModal(false)}
            onResult={(p, answers) => {
              onProficiencyChange(p, answers);
              setShowProfModal(false);
            }}
          />
        )}

        <div>
          <Field label="Criticality">
            <select
              value={criticality}
              onChange={(e) => onCriticalityChange(e.target.value as Criticality)}
              className={selectClass}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
          </Field>
          <button
            type="button"
            onClick={() => setShowCritModal(true)}
            className="mt-1.5 text-xs text-[#111464]/60 underline hover:text-[#111464] transition-colors"
          >
            Help me decide
          </button>
        </div>

        {showCritModal && (
          <CriticalityModal
            onClose={() => setShowCritModal(false)}
            onResult={(c, answers) => {
              onCriticalityChange(c, answers);
              setShowCritModal(false);
            }}
          />
        )}

        <button
          onClick={onCalculate}
          className="rounded-md bg-[#111464] px-6 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#0d1050] active:bg-[#0a0c3d] focus:outline-none"
        >
          Calculate
        </button>
      </div>
    </div>
  );
}
