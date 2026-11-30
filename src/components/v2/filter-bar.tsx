'use client';
// v2 FilterBar (docs/v2/02-components.md): filters a server-rendered IndexList in place. Rows carry
// data-search, data-category, data-severity, data-year, data-date and data-title; this island only
// hides, shows and reorders them, so without JavaScript every entry is listed. The count is a
// polite live region, as in v1.
import { useEffect, useState } from 'react';

type Option = { value: string; label: string };

const SORTS: Option[] = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'title', label: 'Title A to Z' },
];

export function FilterBar({
  listId,
  categories,
  severities,
  years,
  searchLabel = 'Search research',
  placeholder = 'Title, CVE, product or tag',
  noun = ['entry', 'entries'],
}: {
  listId: string;
  categories: string[];
  severities: Option[];
  years: string[];
  searchLabel?: string;
  placeholder?: string;
  noun?: [string, string];
}) {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('');
  const [severity, setSeverity] = useState('');
  const [year, setYear] = useState('');
  const [sort, setSort] = useState('newest');
  const [shown, setShown] = useState<number | null>(null);

  useEffect(() => {
    const list = document.getElementById(listId);
    if (!list) return;
    const rows = Array.from(list.querySelectorAll<HTMLLIElement>(':scope > li'));
    const q = query.trim().toLowerCase();
    let count = 0;
    for (const row of rows) {
      const d = row.dataset;
      const match =
        (!category || d.category === category) &&
        (!severity || d.severity === severity) &&
        (!year || d.year === year) &&
        (!q || (d.search || '').includes(q));
      row.hidden = !match;
      if (match) count++;
    }
    const byDate = (a: HTMLLIElement, b: HTMLLIElement) =>
      (Date.parse(a.dataset.date || '') || 0) - (Date.parse(b.dataset.date || '') || 0);
    const sorted = [...rows].sort((a, b) =>
      sort === 'title'
        ? (a.dataset.title || '').localeCompare(b.dataset.title || '')
        : sort === 'oldest'
          ? byDate(a, b)
          : byDate(b, a)
    );
    sorted.forEach((row) => list.appendChild(row));
    setShown(count);
  }, [listId, query, category, severity, year, sort]);

  const clear = () => {
    setQuery('');
    setCategory('');
    setSeverity('');
    setYear('');
  };
  const total = shown ?? 0;

  return (
    <div className="v2-filters">
      <div className="v2-filter-controls">
        <label className="v2-filter-search">
          {searchLabel}
          <input
            type="search"
            placeholder={placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        <label>
          Category
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            <option value="">All categories</option>
            {categories.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        {severities.length > 0 && (
          <label>
            Severity
            <select value={severity} onChange={(e) => setSeverity(e.target.value)}>
              <option value="">All severities</option>
              {severities.map((x) => (
                <option key={x.value} value={x.value}>
                  {x.label}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Year
          <select value={year} onChange={(e) => setYear(e.target.value)}>
            <option value="">All years</option>
            {years.map((x) => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>
        <label>
          Sort
          <select value={sort} onChange={(e) => setSort(e.target.value)}>
            {SORTS.map((x) => (
              <option key={x.value} value={x.value}>
                {x.label}
              </option>
            ))}
          </select>
        </label>
      </div>
      <p className="v2-filter-count" role="status">
        {shown === null ? '' : `${total} ${total === 1 ? noun[0] : noun[1]}`}
      </p>
      {shown === 0 && (
        <div className="v2-filter-empty">
          <p>No entries match these filters.</p>
          <button type="button" className="v2-link v2-link-standalone" onClick={clear}>
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
