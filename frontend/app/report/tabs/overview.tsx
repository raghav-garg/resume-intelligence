"use client";

export default function OverviewTab({ report }: any) {
  if (!report || !report.dimension_scores) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow mt-6 text-center">
        <h2 className="text-xl font-semibold text-red-500">
          Failed to generate resume report.
        </h2>
        <p className="text-gray-500 mt-2">
          Please re-analyze your resume.
        </p>
      </div>
    );
  }

  const dimensionScores = report.dimension_scores;
  const signaling = report.signaling_analysis;
  const redFlags = report.red_flags || [];
  const elite = report.elite_benchmark;

  const getVerdictColor = (verdict: string) => {
    if (verdict === "Under-signaling") return "text-red-600";
    if (verdict === "Over-signaling") return "text-yellow-600";
    if (verdict === "Well-aligned") return "text-green-600";
    return "text-gray-600";
  };

  const getGapColor = (gap: string) => {
    if (gap === "Low") return "text-green-600";
    if (gap === "Moderate") return "text-yellow-600";
    if (gap === "Significant") return "text-red-600";
    return "text-gray-600";
  };

  return (
    <div className="space-y-10 mt-6">

      {/* ========================= */}
      {/* Under-Signaling Section */}
      {/* ========================= */}
      {signaling && signaling.verdict !== "Unavailable" && (
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-semibold mb-6">
            Experience vs Resume Signal
          </h2>

          <div className="grid md:grid-cols-3 gap-6 text-center">
            <div className="border rounded-xl p-4">
              <p className="text-sm text-gray-500">Experience</p>
              <p className="text-2xl font-bold text-indigo-600">
                {signaling.experience_years} yrs
              </p>
            </div>

            <div className="border rounded-xl p-4">
              <p className="text-sm text-gray-500">Expected Level</p>
              <p className="text-2xl font-bold text-indigo-600">
                {signaling.expected_level}
              </p>
            </div>

            <div className="border rounded-xl p-4">
              <p className="text-sm text-gray-500">Resume Signals</p>
              <p className="text-2xl font-bold text-indigo-600">
                {signaling.signal_level}
              </p>
            </div>
          </div>

          <div className="mt-6 text-center">
            <p className={`text-lg font-semibold ${getVerdictColor(signaling.verdict)}`}>
              {signaling.verdict}
            </p>

            {signaling.gap < 0 && (
              <p className="text-gray-600 mt-2">
                Your resume signals below your experience level.
                This may reduce interview shortlisting probability.
              </p>
            )}

            {signaling.gap > 0 && (
              <p className="text-gray-600 mt-2">
                Your resume signals above your experience.
                This may increase scrutiny in interviews.
              </p>
            )}

            {signaling.gap === 0 && (
              <p className="text-gray-600 mt-2">
                Your resume accurately reflects your level.
              </p>
            )}

            {signaling.explanation && (
              <p className="text-gray-500 mt-4 text-sm">
                {signaling.explanation}
              </p>
            )}
          </div>
        </div>
      )}

      {/* ========================= */}
      {/* 🚩 Red Flag Detection */}
      {/* ========================= */}
      {redFlags.length > 0 && (
        <div className="bg-white rounded-2xl shadow p-6 border border-red-200">
          <h2 className="text-xl font-semibold mb-6 text-red-600">
            Recruiter Red Flags
          </h2>

          <div className="space-y-4">
            {redFlags.map((flag: string, i: number) => (
              <div
                key={i}
                className="flex items-start gap-3 p-4 rounded-xl bg-red-50 border border-red-100"
              >
                <span className="text-red-600 font-bold">🚩</span>
                <p className="text-gray-800 text-sm">{flag}</p>
              </div>
            ))}
          </div>

          <p className="text-xs text-gray-500 mt-4">
            These are shortlisting risks recruiters may notice.
          </p>
        </div>
      )}

      {/* ========================= */}
      {/* 🏆 Elite Benchmark */}
      {/* ========================= */}
      {elite && (
        <div className="rounded-2xl shadow p-6 bg-gradient-to-br from-slate-900 to-indigo-900 text-white">
          <h2 className="text-xl font-semibold mb-6">
            Elite Benchmark Analysis
          </h2>

          <div className="mb-6">
            <p className="text-sm opacity-80">Experience Band</p>
            <p className="text-2xl font-bold">
              {elite.experience_band}
            </p>
          </div>

          <div className="mb-6">
            <p className={`text-lg font-semibold ${getGapColor(elite.gap_level)}`}>
              Gap Level: {elite.gap_level}
            </p>
            {elite.gap_analysis && (
              <p className="text-sm opacity-80 mt-2">
                {elite.gap_analysis}
              </p>
            )}
          </div>

          {elite.benchmark_profile && (
            <div className="mb-6">
              <h3 className="font-semibold mb-2">
                What Top 1% Typically Demonstrate
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-sm opacity-90">
                {elite.benchmark_profile.map((item: string, i: number) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}

          {elite.action_plan && (
            <div>
              <h3 className="font-semibold mb-2">
                Upgrade Action Plan
              </h3>
              <ul className="list-disc pl-5 space-y-1 text-sm opacity-90">
                {elite.action_plan.map((item: string, i: number) => (
                  <li key={i}>{item}</li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      {/* ========================= */}
      {/* Projected Score */}
      {/* ========================= */}
      {report.projected_score && (
        <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-2xl shadow p-6 text-center">
          <h2 className="text-lg font-semibold mb-2">
            Projected Hireability Score
          </h2>
          <div className="text-4xl font-bold">
            {report.projected_score}/100
          </div>
          <p className="mt-2 opacity-90">
            Potential gain: +{report.potential_gain}
          </p>
        </div>
      )}

      {/* ========================= */}
      {/* Dimension Breakdown */}
      {/* ========================= */}
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-xl font-semibold mb-6">
          Dimension Breakdown
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Object.entries(dimensionScores).map(
            ([key, value]: any) => (
              <div key={key} className="border rounded-xl p-4 text-center">
                <p className="text-sm text-gray-500 capitalize">
                  {key.replace("_", " ")}
                </p>
                <p className="text-2xl font-bold text-indigo-600">
                  {value}
                </p>
              </div>
            )
          )}
        </div>
      </div>

      {/* ========================= */}
      {/* Improvement Areas */}
      {/* ========================= */}
      {report.improvement_areas && (
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-semibold mb-6">
            Top Improvement Areas
          </h2>
          <ul className="space-y-4">
            {report.improvement_areas.map(
              (area: string, i: number) => (
                <li key={i} className="flex items-start gap-3">
                  <span className="text-indigo-600 font-bold">
                    {i + 1}.
                  </span>
                  <span className="text-gray-700">{area}</span>
                </li>
              )
            )}
          </ul>
        </div>
      )}

      {/* ========================= */}
      {/* Recruiter Rewrite Suggestions */}
      {/* ========================= */}
      {report.rewrite_suggestions && (
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-semibold mb-6">
            Recruiter Rewrite Suggestions
          </h2>
          <div className="space-y-6">
            {report.rewrite_suggestions.map(
              (item: any, i: number) => (
                <div key={i} className="border p-4 rounded-xl">
                  <p className="text-red-500 text-sm">
                    {item.original}
                  </p>
                  <p className="text-green-600 text-sm mt-3">
                    {item.rewrite}
                  </p>
                </div>
              )
            )}
          </div>
        </div>
      )}

    </div>
  );
}
