import React from 'react';

export function StatusHistory({ history = [] }) {
  if (!history.length) return null;
  return (
    <ol className="mt-4 border-l border-gold pl-5 space-y-4">
      {history.map((step) => (
        <li key={`${step.status}-${step.at}`} className="text-sm">
          <p className="font-medium">{step.status}</p>
          <time dateTime={step.at} className="text-muted">
            {new Date(step.at).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
          </time>
        </li>
      ))}
    </ol>
  );
}
