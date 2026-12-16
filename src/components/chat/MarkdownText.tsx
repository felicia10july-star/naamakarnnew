'use client';

import React from 'react';

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const tokens: React.ReactNode[] = [];
  const pattern = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  let lastIdx = 0;
  let match: RegExpExecArray | null;
  let i = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIdx) {
      tokens.push(text.slice(lastIdx, match.index));
    }
    const raw = match[0];
    if (raw.startsWith('**') && raw.endsWith('**')) {
      tokens.push(
        <strong key={`${keyPrefix}-b-${i}`} className="font-extrabold text-[#1f2f46]">
          {raw.slice(2, -2)}
        </strong>
      );
    } else if (raw.startsWith('*') && raw.endsWith('*')) {
      tokens.push(
        <em key={`${keyPrefix}-i-${i}`} className="italic">
          {raw.slice(1, -1)}
        </em>
      );
    } else if (raw.startsWith('`') && raw.endsWith('`')) {
      tokens.push(
        <code
          key={`${keyPrefix}-c-${i}`}
          className="px-1 py-0.5 rounded bg-slate-100 text-[#1f2f46] text-[11px] font-mono"
        >
          {raw.slice(1, -1)}
        </code>
      );
    }
    lastIdx = match.index + raw.length;
    i += 1;
  }

  if (lastIdx < text.length) {
    tokens.push(text.slice(lastIdx));
  }
  return tokens;
}

/**
 * Lightweight, XSS-safe JSX Markdown renderer for Milan's chat messages.
 * Converts headings (`#`), bold (`**`), italic (`*`), inline code (`` ` ``),
 * bullet lists (`•`, `-`, `*`), and numbered lists (`1.`) cleanly without raw asterisks.
 */
export default function MarkdownText({ text }: { text: string }) {
  const lines = text.split(/\r?\n/);
  const blocks: React.ReactNode[] = [];
  let listItems: Array<{ ordered: boolean; content: string }> = [];

  const flushList = (keyIdx: number) => {
    if (!listItems.length) return;
    const isOrdered = listItems[0].ordered;
    const items = listItems.map((item, idx) => (
      <li key={`li-${keyIdx}-${idx}`} className="leading-relaxed">
        {renderInline(item.content, `li-${keyIdx}-${idx}`)}
      </li>
    ));
    blocks.push(
      isOrdered ? (
        <ol key={`ol-${keyIdx}`} className="m-0 pl-4 list-decimal space-y-1">
          {items}
        </ol>
      ) : (
        <ul key={`ul-${keyIdx}`} className="m-0 pl-4 list-disc space-y-1">
          {items}
        </ul>
      )
    );
    listItems = [];
  };

  lines.forEach((rawLine, idx) => {
    const trimmed = rawLine.trim();
    if (!trimmed) {
      flushList(idx);
      return;
    }

    const headingMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      flushList(idx);
      blocks.push(
        <div
          key={`h-${idx}`}
          className="font-extrabold text-[#1f2f46] text-[12.5px] pt-1"
        >
          {renderInline(headingMatch[2], `h-${idx}`)}
        </div>
      );
      return;
    }

    const bulletMatch = trimmed.match(/^(?:[•\-]|\*)\s+(.*)$/);
    if (bulletMatch) {
      if (listItems.length && listItems[0].ordered) flushList(idx);
      listItems.push({ ordered: false, content: bulletMatch[1] });
      return;
    }

    const orderedMatch = trimmed.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      if (listItems.length && !listItems[0].ordered) flushList(idx);
      listItems.push({ ordered: true, content: orderedMatch[1] });
      return;
    }

    flushList(idx);
    // Standalone **Section Title** line renders as crisp section heading
    const isStandaloneBoldHeading = /^\*\*[^*]+\*\*$/.test(trimmed);
    blocks.push(
      <p
        key={`p-${idx}`}
        className={`m-0 leading-relaxed ${
          isStandaloneBoldHeading ? 'font-extrabold text-[#1f2f46] pt-1.5 text-[12.5px]' : ''
        }`}
      >
        {isStandaloneBoldHeading
          ? trimmed.slice(2, -2)
          : renderInline(trimmed, `p-${idx}`)}
      </p>
    );
  });

  flushList(lines.length);

  return <div className="space-y-1.5">{blocks}</div>;
}
