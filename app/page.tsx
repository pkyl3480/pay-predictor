"use client";

import { useState } from "react";
import PayForm from "@/components/PayForm";
import PayRangeChart from "@/components/PayRangeChart";
import { generatePdf } from "@/components/ExportPdf";
import {
  type Criticality,
  type Proficiency,
  type PayBand,
  getPayBand,
} from "@/data/payBands";
import {
  type AssessmentAnswer,
  defaultProficiencyAnswers,
  defaultCriticalityAnswers,
} from "@/data/assessments";

export default function Home() {
  const [showComments, setShowComments] = useState(false);
  const [country, setCountry] = useState("Denmark");
  const [level, setLevel] = useState("L3");
  const [proficiency, setProficiency] = useState<Proficiency>(3);
  const [criticality, setCriticality] = useState<Criticality>("Medium");
  const [profAssessment, setProfAssessment] = useState<AssessmentAnswer[] | null>(null);
  const [critAssessment, setCritAssessment] = useState<AssessmentAnswer[] | null>(null);
  const [result, setResult] = useState<{
    band: PayBand;
    level: string;
    proficiency: Proficiency;
    country: string;
    criticality: Criticality;
    proficiencyAnswers: AssessmentAnswer[];
    criticalityAnswers: AssessmentAnswer[];
  } | null>(null);

  function handleCalculate() {
    const band = getPayBand(country, level, proficiency, criticality);
    if (band) {
      setResult({
        band,
        level,
        proficiency,
        country,
        criticality,
        proficiencyAnswers: profAssessment ?? defaultProficiencyAnswers(proficiency),
        criticalityAnswers: critAssessment ?? defaultCriticalityAnswers(criticality),
      });
    }
  }

  function handleProficiencyChange(p: Proficiency, answers?: AssessmentAnswer[]) {
    setProficiency(p);
    setProfAssessment(answers ?? null);
  }

  function handleCriticalityChange(c: Criticality, answers?: AssessmentAnswer[]) {
    setCriticality(c);
    setCritAssessment(answers ?? null);
  }

  return (
    <div className="min-h-screen bg-gray-100 px-8 py-12">
    <div className="mx-auto mb-4 max-w-5xl rounded-lg bg-amber-400 py-2 text-center text-sm font-semibold text-amber-900">
      DEMO EXAMPLE - not real data
    </div>
    <div className="mx-auto max-w-5xl rounded-xl bg-white px-12 py-10 shadow-sm ring-1 ring-gray-200">
      {/* Header */}
      <div className="mb-10 flex items-start justify-between">
        <h1 className="text-3xl font-semibold text-[#111464]">
          Calculate equitable pay range
        </h1>
        <img src="/nvo_logo.png" alt="Logo" className="h-10" />
      </div>

      {/* Two-column layout */}
      <div className="grid gap-16 md:grid-cols-2">
        {/* Left: form */}
        <div>
          <h2 className="mb-4 text-base font-medium text-[#111464]">
            Select data
          </h2>
          <PayForm
            country={country}
            level={level}
            proficiency={proficiency}
            criticality={criticality}
            onCountryChange={setCountry}
            onLevelChange={setLevel}
            onProficiencyChange={handleProficiencyChange}
            onCriticalityChange={handleCriticalityChange}
            onCalculate={handleCalculate}
          />
        </div>

        {/* Right: result */}
        <div>
          <h2 className="mb-4 text-base font-medium text-[#111464]">
            Recommended pay
          </h2>
          {result ? (
            <div>
              <PayRangeChart
                band={result.band}
                level={result.level}
                proficiency={result.proficiency}
                country={result.country}
              />
              <div className="mt-3 flex items-center gap-4">
                <button
                  onClick={() => generatePdf(result)}
                  className="text-sm font-medium text-[#111464] hover:text-[#0d1050] transition-colors"
                >
                  Export PDF
                </button>
                <button
                  onClick={() => setResult(null)}
                  className="text-sm text-gray-400 hover:text-gray-600 transition-colors"
                >
                  Reset
                </button>
              </div>
            </div>
          ) : (
            <div className="flex h-64 items-center justify-center rounded-lg border border-gray-200 bg-white">
              <p className="text-sm text-gray-400">
                Select parameters and click Calculate
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Comments link */}
      <div className="mt-6 text-right">
        <button
          onClick={() => setShowComments(true)}
          className="text-xs text-gray-400 hover:text-gray-600 transition-colors"
        >
          Phillips comments
        </button>
      </div>
    </div>

    {/* Comments modal */}
    {showComments && (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/30">
        <div className="mx-4 w-full max-w-lg rounded-xl bg-white p-8 shadow-xl">
          <h3 className="text-lg font-semibold text-[#111464]">
            Phillips comments
          </h3>
          <div className="mt-4 space-y-3 text-sm text-gray-600">
            <p>Hi Gitte &amp; S&oslash;ren,</p>
            <p>
              In the prototype I have gone with a simple hierarchical approach.
            </p>
            <p>
              The pay range is sub-segmented in two steps based on (1) an evaluation
              of job proficiency, and (2) the criticality of the role. To help the
              manager decide, scales have been embedded into the form (&ldquo;Help me
              decide&rdquo;). This serves a dual purpose of guiding management decision
              through an easy to use form, while ensuring proper documentation is in
              place to justify that pay setting was bias free (see export function).
            </p>
            <p>
              This documentation can be stored or passed to the HRIS system, thus
              minimizing the risk that pay gaps reoccur, as job proficiency and role
              criticality are high-impact, gender-neutral pay factors.
            </p>
            <p>
              Sorry about the PDF styling - that is a bit of a time robber, and I
              didn&apos;t want to spend more than 1.5-2 hours.
            </p>
          </div>
          <button
            onClick={() => setShowComments(false)}
            className="mt-6 text-sm text-gray-400 hover:text-gray-600 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    )}
    </div>
  );
}
