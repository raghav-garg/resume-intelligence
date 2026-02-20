"use client";

export default function AttentionTab({ report }: any) {

  const attention =
    report?.attention_analysis?.sections ?? [];

  const insights =
    report?.attention_analysis?.insights ?? [];

  if (!attention.length) {
    return (
      <div className="bg-white rounded-2xl shadow p-8 mt-6 text-center">
        <h2 className="text-xl font-semibold text-gray-700">
          No attention data available.
        </h2>
        <p className="text-gray-500 mt-2">
          Please re-analyze your resume.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8 mt-6">

      {/* ===================== */}
      {/* Heatmap Bars */}
      {/* ===================== */}
      <div className="bg-white rounded-2xl shadow p-6">

        <h2 className="text-xl font-semibold mb-6">
          Recruiter Attention Heatmap
        </h2>

        <div className="space-y-5">

          {attention.map((section: any, i: number) => {

            const percent =
              Math.round(section.attention * 100);

            const level =
              percent > 75
                ? "High"
                : percent > 50
                ? "Moderate"
                : "Low";

            const colorClass =
              percent > 75
                ? "bg-green-500"
                : percent > 50
                ? "bg-yellow-500"
                : "bg-red-500";

            return (
              <div key={i}>

                <div className="flex justify-between text-sm mb-2">
                  <span className="font-medium">
                    {section.name}
                  </span>

                  <span className="text-gray-600">
                    {percent}% — {level} Attention
                  </span>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">

                  <div
                    className={`${colorClass} h-3 rounded-full transition-all duration-700`}
                    style={{
                      width: `${percent}%`,
                    }}
                  />

                </div>

              </div>
            );
          })}

        </div>

      </div>

      {/* ===================== */}
      {/* Recruiter Scan Order */}
      {/* ===================== */}
      <div className="bg-white rounded-2xl shadow p-6">

        <h2 className="text-xl font-semibold mb-4">
          Recruiter Scan Pattern
        </h2>

        <ol className="list-decimal pl-6 space-y-2 text-gray-700">

          {[...attention]
            .sort((a: any, b: any) => b.attention - a.attention)
            .map((section: any, index: number) => (
              <li key={index}>
                {section.name}
              </li>
            ))}

        </ol>

        <p className="text-sm text-gray-500 mt-4">
          Sections listed in the order recruiters are most likely to scan.
        </p>

      </div>

      {/* ===================== */}
      {/* Insights */}
      {/* ===================== */}
      <div className="bg-white rounded-2xl shadow p-6">

        <h2 className="text-xl font-semibold mb-4">
          Recruiter Attention Insights
        </h2>

        <ul className="list-disc pl-6 space-y-2 text-gray-700">

          {insights.map(
            (insight: string, i: number) => (
              <li key={i}>{insight}</li>
            )
          )}

        </ul>

      </div>

    </div>
  );
}
