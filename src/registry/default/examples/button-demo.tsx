import * as React from "react"
import { ArrowRight, Plus } from "lucide-react"
import { Button } from "@/registry/default/ui/button"

// Stands in for a server action that answers after `ms`.
function FakeSend({ label, ms, field = false }: { label: string; ms: number; field?: boolean }) {
  const [count, setCount] = React.useState(0)
  const [pending, setPending] = React.useState(false)
  return (
    <form
      className="flex flex-wrap items-center gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        setCount((n) => n + 1)
        setPending(true)
        setTimeout(() => setPending(false), ms)
      }}
    >
      {field && (
        <input
          aria-label={`${label} note`}
          placeholder="Note"
          className="h-8 w-32 rounded-lg border border-input bg-transparent px-2.5 text-sm"
        />
      )}
      <Button type="submit" variant="outline" pending={pending}>
        {label}
      </Button>
      <output aria-label={`${label} count`} className="text-sm text-muted-foreground tabular-nums">
        {count}
      </output>
    </form>
  )
}

export default function ButtonDemo() {
  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Button>Save changes</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="outline">Outline</Button>
        <Button variant="ghost">Ghost</Button>
        <Button variant="link">Link</Button>
        <Button size="icon" variant="outline" aria-label="Add">
          <Plus />
        </Button>
        <Button size="lg">
          Continue <ArrowRight data-icon="inline-end" />
        </Button>
        <Button disabled>Disabled</Button>
      </div>
      <FakeSend label="Quick send" ms={100} />
      <FakeSend label="Slow send" ms={1500} field />
    </div>
  )
}
