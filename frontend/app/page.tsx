"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { PageHeader } from "@/components/page-header";
import { UploadCard } from "@/components/upload-card";
import { PageFooter } from "@/components/page-footer";

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const router = useRouter();

  // ==============================
  // File Select
  // ==============================
  const handleFileSelect = (selectedFile: File) => {
    setFile(selectedFile);
    setError("");
  };

  // ==============================
  // Analyze Resume
  // ==============================
  const handleAnalyze = async () => {
    if (!file) {
      setError("Please upload a resume first.");
      return;
    }

    setLoading(true);
    setError("");

    try {
      // =======================================
      // Convert file → Base64 for reuse (ATS/Salary)
      // =======================================
      const base64 = await convertFileToBase64(file);

      localStorage.setItem("uploadedFile", base64);

      // Clear old cached reports
      localStorage.removeItem("atsReport");
      localStorage.removeItem("salaryReport");

      // =======================================
      // Roast API Call
      // =======================================
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(
        "http://127.0.0.1:8000/analyze",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.error || "Analysis failed."
        );
      }

      // Store roast report
      localStorage.setItem(
        "roastReport",
        JSON.stringify(data.roast_report)
      );

      // Navigate to report page
      router.push("/report");

    } catch (err: any) {
      setError(
        err.message || "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==============================
  // Helper: Convert File → Base64
  // ==============================
  const convertFileToBase64 = (file: File) => {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        resolve(reader.result as string);
      };

      reader.onerror = reject;

      reader.readAsDataURL(file);
    });
  };

  return (
    <main className="flex min-h-svh flex-col items-center justify-center px-4 py-16 bg-gradient-to-b from-white to-indigo-50">

      <div className="flex w-full max-w-lg flex-col items-center gap-10">

        <PageHeader />

        <UploadCard
          onFileSelect={handleFileSelect}
          onAnalyze={handleAnalyze}
          loading={loading}
          error={error}
        />

        <PageFooter />

      </div>
    </main>
  );
}
