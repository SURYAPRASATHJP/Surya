interface PageHeaderProps {
  eyebrow?: string;
  title: string;
  description?: string;
}

export function PageHeader({ eyebrow, title, description }: PageHeaderProps) {
  return (
    <div className="animate-fade-up border-b border-hairline py-14 sm:py-20">
      <div className="container-page">
        {eyebrow && <p className="label-mono mb-3">{eyebrow}</p>}
        <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
        {description && (
          <p className="mt-4 max-w-prose text-content-muted">{description}</p>
        )}
      </div>
    </div>
  );
}
