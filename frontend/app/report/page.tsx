"use client";

import { useEffect, useState } from "react";
import html2canvas from "html2canvas";

import {
  Radar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
} from "recharts";

import {
  Tabs,
  TabsList,
  TabsTrigger,
  TabsContent,
} from "@/components/ui/tabs";

// Tabs
import OverviewTab from "./tabs/overview";
import AttentionTab from "./tabs/attention";
import JobMatchTab from "./tabs/jobmatch";
import SalaryTab from "./tabs/salary";
import ATSTab from "./tabs/ats";


export default function ReportPage() {
  const [report, setReport] = useState<any>(null);

  useEffect(() => {
    const stored = localStorage.getItem("roastReport");
    if (stored) {
      setReport(JSON.parse(stored));
    }
  }, []);

  if (!report) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <p className="text-gray-500">Loading report...</p>
      </main>
    );
  }

  const dimensionScores = report?.dimension_scores || {};

  // Radar Data
  const radarData = [
  { subject: "Impact", score: dimensionScores.impact_metrics || 0 },
  { subject: "Tech", score: dimensionScores.technical_depth || 0 },
  { subject: "Leadership", score: dimensionScores.leadership_ownership || 0 },
  { subject: "Progression", score: dimensionScores.career_progression || 0 },
  { subject: "ATS", score: dimensionScores.ats_optimization || 0 },
  { subject: "Clarity", score: dimensionScores.resume_clarity || 0 },
  { subject: "Innovation", score: dimensionScores.projects_innovation || 0 },
];

  // Share Card Download
  const handleDownloadImage = async () => {
    const element = document.getElementById("share-card");
    if (!element) return;

    const iframe = document.createElement("iframe");
    iframe.style.position = "fixed";
    iframe.style.left = "-9999px";
    iframe.style.width = "600px";
    iframe.style.height = "400px";
    document.body.appendChild(iframe);

    const iframeDoc =
      iframe.contentDocument || iframe.contentWindow?.document;

    if (!iframeDoc) return;

    iframeDoc.open();
    iframeDoc.write(`
      <html>
        <body style="
          margin:0;
          display:flex;
          align-items:center;
          justify-content:center;
          height:100vh;
          background:#ffffff;
        ">
          <div style="
            background:linear-gradient(135deg,#4f46e5,#7c3aed);
            color:white;
            padding:32px;
            border-radius:16px;
            text-align:center;
            width:500px;
            font-family:sans-serif;
          ">
            ${element.innerHTML}
          </div>
        </body>
      </html>
    `);
    iframeDoc.close();

    const target =
      iframeDoc.body.firstElementChild as HTMLElement;

    const canvas = await html2canvas(target);

    const link = document.createElement("a");
    link.download = "resume-roast-score.png";
    link.href = canvas.toDataURL("image/png");
    link.click();

    document.body.removeChild(iframe);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-white to-indigo-50 p-8">

      <div className="max-w-6xl mx-auto flex flex-col gap-8">

        {/* Header */}
        <div className="bg-white rounded-2xl shadow p-8 text-center">
          <h1 className="text-3xl font-bold mb-2">
            Resume Roast Report
          </h1>

          <p className="text-gray-500 mb-6">
            AI Career Intelligence Dashboard
          </p>

          <div className="text-5xl font-bold text-indigo-600">
            {report?.hireability_score || 0}/100
          </div>

          <p className="text-lg text-gray-600 mt-2">
            {report.hireability_label}
          </p>
        </div>

        {/* Share Card */}
        <div className="flex flex-col items-center gap-4">

          <div
            id="share-card"
            className="text-white rounded-2xl p-8 text-center w-full max-w-xl"
            style={{
              background:
                "linear-gradient(135deg,#4f46e5,#7c3aed)",
            }}
          >
            <h2 className="text-xl font-semibold mb-2">
              Resume Roast AI Score
            </h2>

            <div className="text-6xl font-bold my-4">
              {report.hireability_score}/100
            </div>

            <p className="text-lg opacity-90">
              {report.hireability_label}
            </p>

          </div>

          <button
            onClick={handleDownloadImage}
            className="bg-indigo-600 text-white px-6 py-3 rounded-xl hover:bg-indigo-700 transition"
          >
            Download Share Image
          </button>

        </div>

        {/* Radar */}
        <div className="bg-white rounded-2xl shadow p-6">
          <h2 className="text-xl font-semibold mb-4">
            Hiring Strength Radar
          </h2>

          <div className="w-full h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarData}>
                <PolarGrid />
                <PolarAngleAxis dataKey="subject" />
                <PolarRadiusAxis angle={30} domain={[0, 25]} />
                <Radar
                  dataKey="score"
                  stroke="#6366f1"
                  fill="#6366f1"
                  fillOpacity={0.4}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Tabs */}
        <Tabs defaultValue="overview" className="w-full">

          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="attention">Recruiter Attention</TabsTrigger>
            <TabsTrigger value="jobmatch">Job Match</TabsTrigger>
            <TabsTrigger value="salary">Salary Insights</TabsTrigger>
            <TabsTrigger value="ats">ATS Scan</TabsTrigger>

          </TabsList>

          <TabsContent value="overview">
            <OverviewTab report={report} />
          </TabsContent>

          <TabsContent value="attention">
            <AttentionTab report={report} />
          </TabsContent>

          <TabsContent value="jobmatch">
            <JobMatchTab report={report} />
          </TabsContent>

          <TabsContent value="salary">
            <SalaryTab report={report} />
          </TabsContent>

          <TabsContent value="ats">
            <ATSTab report={report} />
          </TabsContent>

        </Tabs>

      </div>
    </main>
  );
}