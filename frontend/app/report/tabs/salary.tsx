"use client";

import { useEffect, useState } from "react";

export default function SalaryTab({ report }: any) {

  const [salary, setSalary] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {

    const cached = localStorage.getItem("salaryInsights");

    // =========================
    // If cached → use it
    // =========================
    if (cached) {
      setSalary(JSON.parse(cached));
      return;
    }

    // =========================
    // Else → call API
    // =========================
    const fetchSalaryInsights = async () => {

      try {
        setLoading(true);

        const storedFile =
          sessionStorage.getItem("uploadedResume");

        if (!storedFile) {
          setError(
            "Resume file not available. Please re-upload."
          );
          return;
        }

        const fileBlob = await fetch(storedFile)
          .then(r => r.blob());

        const formData = new FormData();
        formData.append(
          "file",
          fileBlob,
          "resume.pdf"
        );

        const res = await fetch(
          "http://127.0.0.1:8000/salary-insights",
          {
            method: "POST",
            body: formData,
          }
        );

        const data = await res.json();

        if (!res.ok) {
          throw new Error(
            "Salary analysis failed"
          );
        }

        // Cache result
        localStorage.setItem(
          "salaryInsights",
          JSON.stringify(
            data.salary_insights
          )
        );

        setSalary(data.salary_insights);

      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSalaryInsights();

  }, []);

  // =========================
  // Loading
  // =========================
  if (loading) {
    return (
      <div className="bg-white rounded-2xl shadow p-8 mt-6 text-center">
        <p className="text-gray-500">
          Predicting salary insights...
        </p>
      </div>
    );
  }

  // =========================
  // Error
  // =========================
  if (error) {
    return (
      <div className="bg-white rounded-2xl shadow p-8 mt-6 text-center">
        <p className="text-red-500">
          {error}
        </p>
      </div>
    );
  }

  // =========================
  // No Data
  // =========================
  if (!salary) {
    return (
      <div className="bg-white rounded-2xl shadow p-8 mt-6 text-center">
        <p className="text-gray-500">
          Salary insights unavailable.
        </p>
      </div>
    );
  }

  // =========================
  // UI
  // =========================
  return (
    <div className="space-y-8 mt-6">

      {/* Salary Range */}
      <div className="bg-white rounded-2xl shadow p-6 text-center">

        <h2 className="text-xl font-semibold mb-4">
          Estimated Market Salary
        </h2>

        <div className="text-4xl font-bold text-indigo-600">
          {salary.estimated_range}
        </div>

        <p className="text-gray-500 mt-2">
          Based on experience, company brands & seniority
        </p>

      </div>

      {/* Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

        <div className="bg-white rounded-2xl shadow p-6 text-center">
          <h3 className="font-semibold mb-2">
            Market Position
          </h3>
          <p className="text-lg text-gray-700">
            {salary.market_position}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow p-6 text-center">
          <h3 className="font-semibold mb-2">
            FAANG Level Mapping
          </h3>
          <p className="text-lg text-gray-700">
            {salary.faang_level}
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow p-6 text-center">
          <h3 className="font-semibold mb-2">
            Growth Potential
          </h3>
          <p className="text-lg text-gray-700">
            {salary.growth_potential}
          </p>
        </div>

      </div>

      {/* Advice */}
      <div className="bg-white rounded-2xl shadow p-6">

        <h2 className="text-xl font-semibold mb-4">
          Negotiation Advice
        </h2>

        <ul className="list-disc pl-6 space-y-2 text-gray-700">

          {salary.negotiation_advice?.map(
            (tip: string, i: number) => (
              <li key={i}>{tip}</li>
            )
          )}

        </ul>

      </div>

    </div>
  );
}
