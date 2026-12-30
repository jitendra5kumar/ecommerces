import Link from 'next/link';
import { JsonLd } from '@/components/content/JsonLd';
import { absoluteUrl } from '@/lib/site';

/** items: [{ name, href }], last one is the current page. Visible trail and schema stay in step. */
export function Breadcrumbs({ items }) {
  const trail = [{ name: 'Home', href: '/' }, ...items];
  return (
    <>
      <JsonLd
        data={{
          '@type': 'BreadcrumbList',
          itemListElement: trail.map((item, i) => ({
            '@type': 'ListItem',
            position: i + 1,
            name: item.name,
            item: absoluteUrl(item.href),
          })),
        }}
      />
      <nav aria-label="Breadcrumb" className="text-xs text-muted">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1">
          {trail.map((item, i) => (
            <li key={item.href} className="flex items-center gap-2 min-w-0">
              {i > 0 && <span aria-hidden="true">/</span>}
              {i === trail.length - 1 ? (
                <span aria-current="page" className="text-charcoal truncate max-w-[60vw] sm:max-w-md">
                  {item.name}
                </span>
              ) : (
                <Link href={item.href} className="hover:text-charcoal py-1">
                  {item.name}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </>
  );
}
