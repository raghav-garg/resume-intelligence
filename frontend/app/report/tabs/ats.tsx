"use client";

import { useEffect, useState } from "react";

export default function ATSTab() {
  const [ats, setATS] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cached = localStorage.getItem("atsReport");

    // ✅ Use cached result if exists
    if (cached) {
      setATS(JSON.parse(cached));
      setLoading(false);
      return;
    }

    const runATSScan = async () => {
      try {
        const storedFile = localStorage.getItem("uploadedFile");

        if (!storedFile) {
          setError("Resume file not found. Please re-upload.");
          setLoading(false);
          return;
        }

        // Convert Base64 → File
        const byteString = atob(storedFile.split(",")[1]);
        const mimeString = storedFile
          .split(",")[0]
          .split(":")[1]
          .split(";")[0];

        const ab = new ArrayBuffer(byteString.length);
        const ia = new Uint8Array(ab);

        for (let i = 0; i < byteString.length; i++) {
          ia[i] = byteString.charCodeAt(i);
        }

        const file = new File([ab], "resume.pdf", {
          type: mimeString,
        });

        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch(
          "http://127.0.0.1:8000/ats-scan",
          {
            method: "POST",
            body: formData,
          }
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "ATS scan failed.");
        }

        setATS(data.ats_report);

        // Cache result
        localStorage.setItem(
          "atsReport",
          JSON.stringify(data.ats_report)
        );
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    runATSScan();
  }, []);

  // ==============================
  // Loading State
  // ==============================
  if (loading) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow mt-6 text-center">
        <h2 className="text-xl font-semibold">
          Running ATS scan...
        </h2>
        <p className="text-gray-500 mt-2">
          Simulating recruiter systems
        </p>
      </div>
    );
  }

  // ==============================
  // Error State
  // ==============================
  if (error || !ats) {
    return (
      <div className="bg-white p-8 rounded-2xl shadow mt-6 text-center">
        <h2 className="text-xl font-semibold text-red-500">
          ATS report not available.
        </h2>
        <p className="text-gray-500 mt-2">
          {error || "Please re-analyze your resume."}
        </p>
      </div>
    );
  }

  // ==============================
  // UI
  // ==============================
  return (
    <div className="space-y-8 mt-6">

      {/* ATS Score */}
      <div className="bg-white rounded-2xl shadow p-6 text-center">
        <h2 className="text-xl font-semibold mb-4">
          ATS Compatibility Score
        </h2>

        <div className="text-5xl font-bold text-indigo-600">
          {ats.ats_score}/100
        </div>

        <p className="text-gray-500 mt-2">
          Likelihood of passing automated screening
        </p>
      </div>

      {/* Score Breakdown */}
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-xl font-semibold mb-6">
          ATS Breakdown
        </h2>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

          <ScoreCard
            label="Parseability"
            value={ats.parseability}
          />

          <ScoreCard
            label="Structure"
            value={ats.structure_score}
          />

          <ScoreCard
            label="Keyword Density"
            value={ats.density_score}
          />

          <ScoreCard
            label="Role Alignment"
            value={ats.role_alignment_score}
          />

        </div>
      </div>

      {/* Role Detection */}
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-xl font-semibold mb-4">
          Detected Role
        </h2>

        <p className="text-lg font-semibold text-indigo-600">
          {ats.role_detection?.primary_role}
        </p>

        <p className="text-gray-500 text-sm mt-1">
          Confidence:{" "}
          {Math.round(
            (ats.role_detection?.confidence || 0) * 100
          )}
          %
        </p>
      </div>

      {/* Missing Keywords */}
      <div className="bg-white rounded-2xl shadow p-6">
        <h2 className="text-xl font-semibold mb-4">
          Missing High-Impact Keywords
        </h2>

        <div className="flex flex-wrap gap-2">
          {ats.missing_clusters.map(
            (skill: string, i: number) => (
              <span
                key={i}
                className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm"
              >
                {skill}
              </span>
            )
          )}
        </div>
      </div>

    </div>
  );
}


// ==============================
// Reusable Score Card
// ==============================
function ScoreCard({
  label,
  value,
}: {
  label: string;
  value: number;
}) {
  return (
    <div className="border rounded-xl p-4 text-center">
      <p className="text-sm text-gray-500">
        {label}
      </p>

      <p className="text-xl font-bold text-indigo-600">
        {value}
      </p>
    </div>
  );
}
