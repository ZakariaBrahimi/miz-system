// The theme sets shadcn's color variables, so you use plain Tailwind classes.
const colors = [
  { name: "primary", className: "bg-primary text-primary-foreground" },
  { name: "secondary", className: "bg-secondary text-secondary-foreground" },
  { name: "muted", className: "bg-muted text-muted-foreground" },
  { name: "accent", className: "bg-accent text-accent-foreground" },
  { name: "success", className: "bg-success text-success-foreground" },
  { name: "warning", className: "bg-warning text-warning-foreground" },
  { name: "destructive", className: "bg-destructive text-white" },
  { name: "card", className: "bg-card text-card-foreground" },
]

export default function MizThemeExample() {
  return (
    <div className="grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
      {colors.map((c) => (
        <div key={c.name} className={`flex h-20 items-end rounded-xl border p-3 text-sm font-medium ${c.className}`}>
          {c.name}
        </div>
      ))}
    </div>
  )
}
