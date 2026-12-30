import { Breadcrumbs } from '@/components/content/Breadcrumbs';

export function ContentPage({ title, intro, path, parents = [], children }) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
      <Breadcrumbs items={[...parents, { name: title, href: path }]} />
      <header className="mt-10 mb-8 max-w-3xl">
        <h1 className="font-editorial text-4xl sm:text-5xl font-semibold leading-tight">{title}</h1>
        {intro && <p className="mt-4 text-base text-muted leading-relaxed">{intro}</p>}
      </header>
      {children}
    </div>
  );
}
