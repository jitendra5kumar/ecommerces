'use client';

import React, { useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import { inquiryService, newsletterService } from '@/services/api';

const VIEWS = {
  subscribers: { load: async () => (await newsletterService.getAll()).subscribers, empty: 'No subscribers yet.' },
  inquiries: { load: async () => (await inquiryService.getAll()).inquiries, empty: 'No messages yet.' },
};

const formatDate = (value) =>
  value ? new Date(value).toLocaleDateString('en-IN', { dateStyle: 'medium' }) : '';

export function AdminInbox({ view, onExport }) {
  const [state, setState] = useState({ rows: null, error: '' });

  useEffect(() => {
    let live = true;
    setState({ rows: null, error: '' });
    VIEWS[view]
      .load()
      .then((rows) => live && setState({ rows, error: '' }))
      .catch(() => live && setState({ rows: [], error: 'This list could not be loaded.' }));
    return () => {
      live = false;
    };
  }, [view]);

  const { rows, error } = state;
  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
      <div className="p-5 border-b border-slate-100 flex items-center justify-between gap-4">
        <p className="text-sm font-bold">{rows ? `${rows.length} in total` : 'Loading…'}</p>
        {view === 'subscribers' && rows?.length > 0 && (
          <button
            type="button"
            onClick={() =>
              onExport('subscribers', ['Email', 'Joined'], rows.map((r) => [r.email, formatDate(r.createdAt)]))
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" /> Export subscribers
          </button>
        )}
      </div>
      {error && <p role="alert" className="p-5 text-sm text-rose-700">{error}</p>}
      {rows?.length === 0 && !error && <p className="p-5 text-sm text-slate-500">{VIEWS[view].empty}</p>}
      <ul className="divide-y divide-slate-100">
        {rows?.map((row) => (
          <li key={row.id} className="p-5 text-sm">
            <div className="flex flex-wrap justify-between gap-2">
              <p className="font-semibold break-all">
                {row.name && <span className="mr-2">{row.name}</span>}
                <a href={`mailto:${row.email}`} className="text-gold-deep underline">
                  {row.email}
                </a>
              </p>
              <time className="text-xs text-slate-500">{formatDate(row.createdAt)}</time>
            </div>
            {row.message && <p className="mt-2 whitespace-pre-wrap text-slate-700">{row.message}</p>}
          </li>
        ))}
      </ul>
    </div>
  );
}
