/**
 * Temporary marker for routes that exist but are not built yet.
 * Delete each one as its phase lands. See PROJECT_SPEC.md section 13.
 */
export function PhasePlaceholder({ phase }: { phase: string }) {
  return (
    <div className="container-page py-16">
      <div className="surface-card max-w-prose p-6">
        <p className="label-mono mb-2 text-accent">{phase}</p>
        <p className="text-sm text-content-muted">
          This route is scaffolded but not built yet. The layout, data layer and
          design tokens behind it are in place.
        </p>
      </div>
    </div>
  );
}
