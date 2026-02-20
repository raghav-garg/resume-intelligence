import { Bot } from "lucide-react"

export function PageFooter() {
  return (
    <footer className="flex items-center justify-center gap-2 text-xs text-muted-foreground/60">
      <Bot className="size-3.5" />
      <span>AI + FAANG reviewer insights</span>
    </footer>
  )
}
