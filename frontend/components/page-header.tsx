import { Badge } from "@/components/ui/badge"
import { Zap } from "lucide-react"

export function PageHeader() {
  return (
    <header className="flex flex-col items-center gap-5 text-center">
      <Badge variant="outline" className="gap-1.5 rounded-full px-3 py-1 text-xs font-medium border-primary/20 text-primary bg-primary/5">
        <Zap className="size-3" />
        AI-Powered Feedback
      </Badge>
      <div className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl text-balance">
          Resume Roast AI
        </h1>
        <p className="text-base text-muted-foreground max-w-md text-pretty leading-relaxed">
          Get brutally honest hiring feedback in 60 seconds
        </p>
      </div>
      <p className="text-xs text-muted-foreground/70 tracking-wide uppercase">
        Used by engineers targeting FAANG & top startups
      </p>
    </header>
  )
}
