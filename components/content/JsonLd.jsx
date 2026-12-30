/** Structured data. "<" is escaped so product text can never close the script tag. */
export function JsonLd({ data }) {
  const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': [].concat(data) });
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: json.replace(/</g, '\\u003c') }}
    />
  );
}
