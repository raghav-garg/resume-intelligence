"use client"

import { Loader2, ArrowRight, Shield, Sparkles } from "lucide-react"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { FileUploader } from "@/components/file-uploader"

interface UploadCardProps {
  onFileSelect: (file: File) => void
  onAnalyze: () => void
  loading: boolean
  error?: string
}

export function UploadCard({
  onFileSelect,
  onAnalyze,
  loading,
  error,
}: UploadCardProps) {
  return (
    <Card className="w-full max-w-lg rounded-2xl border-border/60 shadow-lg shadow-primary/5">
      <CardContent className="flex flex-col gap-6 p-6 sm:p-8">

        {/* File Upload */}
        <FileUploader
          onFileChange={(file) => {
            if (file) {
              onFileSelect(file)
            }
          }}
          accept=".pdf,.docx"
        />

        {/* Analyze Button */}
        <Button
          size="lg"
          className="w-full h-12 rounded-xl text-sm font-semibold tracking-wide gap-2"
          onClick={onAnalyze}
          disabled={loading}
        >
          {loading ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Analyzing...
            </>
          ) : (
            <>
              <Sparkles className="size-4" />
              Analyze Resume
              <ArrowRight className="size-4" />
            </>
          )}
        </Button>

        {/* Error Message */}
        {error && (
          <p className="text-red-500 text-sm text-center">
            {error}
          </p>
        )}

        {/* Privacy Note */}
        <div className="flex items-center justify-center gap-1.5 text-xs text-muted-foreground">
          <Shield className="size-3" />
          <span>Your resume is private and never stored permanently.</span>
        </div>

      </CardContent>
    </Card>
  )
}
