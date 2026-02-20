"use client"

import { useCallback, useState } from "react"
import { Upload, FileText, X, FileCheck } from "lucide-react"
import { cn } from "@/lib/utils"

interface FileUploaderProps {
  file: File | null
  onFileChange: (file: File | null) => void
  accept?: string
}

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

export function FileUploader({ file, onFileChange, accept }: FileUploaderProps) {
  const [isDragOver, setIsDragOver] = useState(false)

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(true)
  }, [])

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    e.stopPropagation()
    setIsDragOver(false)
  }, [])

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragOver(false)

      const droppedFile = e.dataTransfer.files[0]
      if (droppedFile) {
        const ext = droppedFile.name.toLowerCase()
        if (ext.endsWith(".pdf") || ext.endsWith(".docx")) {
          onFileChange(droppedFile)
        }
      }
    },
    [onFileChange]
  )

  const handleFileInput = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const selectedFile = e.target.files?.[0]
      if (selectedFile) {
        onFileChange(selectedFile)
      }
    },
    [onFileChange]
  )

  if (file) {
    return (
      <div className="flex items-center gap-4 rounded-xl border border-primary/20 bg-primary/5 p-4">
        <div className="flex size-12 shrink-0 items-center justify-center rounded-lg bg-primary/10">
          <FileCheck className="size-6 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="truncate font-medium text-foreground text-sm">
            {file.name}
          </p>
          <p className="text-xs text-muted-foreground mt-0.5">
            {formatFileSize(file.size)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => onFileChange(null)}
          className="flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
          aria-label="Remove file"
        >
          <X className="size-4" />
        </button>
      </div>
    )
  }

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "group relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 transition-all cursor-pointer",
        isDragOver
          ? "border-primary bg-primary/5 scale-[1.01]"
          : "border-border hover:border-primary/40 hover:bg-accent/50"
      )}
    >
      <input
        type="file"
        accept={accept}
        onChange={handleFileInput}
        className="absolute inset-0 cursor-pointer opacity-0"
        aria-label="Upload resume file"
      />
      <div
        className={cn(
          "flex size-14 items-center justify-center rounded-2xl transition-colors mb-4",
          isDragOver ? "bg-primary/15 text-primary" : "bg-muted text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
        )}
      >
        <Upload className="size-6" />
      </div>
      <p className="text-sm font-medium text-foreground">
        {"Drop your resume here or "}
        <span className="text-primary underline underline-offset-4">browse</span>
      </p>
      <p className="mt-1.5 text-xs text-muted-foreground">
        {"PDF or DOCX, up to 10 MB"}
      </p>
    </div>
  )
}
