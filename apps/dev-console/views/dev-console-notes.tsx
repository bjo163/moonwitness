"use client"

import { ScrollText } from "lucide-react"
import { Badge, Panel, PanelHeader } from "@workspace/ui"
import { useDevConsoleContext } from "./dev-console-provider"

export function DevConsoleNotesView() {
  const { state } = useDevConsoleContext()
  const notes = state?.notes ?? []

  return (
    <Panel padding="lg">
      <PanelHeader
        title="Notes"
        subtitle={`${notes.length} recorded`}
        icon={ScrollText}
        status="ACTIVE"
      />

      {notes.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          No note recorded yet. Add one with{" "}
          <code className="font-mono">node cli/mw.mjs dev brain add</code>.
        </p>
      ) : (
        <ul className="space-y-3">
          {notes.map((note) => (
            <li key={note.slug} className="border-b border-border/40 pb-3 last:border-0 last:pb-0">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm font-medium text-foreground">{note.title}</span>
                <Badge variant="outline">{note.status}</Badge>
              </div>
              <p className="mt-1 font-mono text-xs text-muted-foreground">
                .dev/brain/{note.slug}.md
              </p>
              {note.tags.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1">
                  {note.tags.map((tag) => (
                    <Badge key={tag} variant="secondary">
                      {tag}
                    </Badge>
                  ))}
                </div>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
