import React from 'react';

interface Props {
  content: string;
  className?: string;
  isUser?: boolean;
}

/** Parse and render markdown as rich HTML with emerald campus styling */
function renderMarkdown(rawText: string): React.ReactNode[] {
  // Normalize line endings
  const text = (rawText || '').replace(/\r\n/g, '\n').replace(/\r/g, '\n');
  const lines = text.split('\n');
  const result: React.ReactNode[] = [];
  let i = 0;

  const parseInline = (str: string, key: string): React.ReactNode => {
    const parts: React.ReactNode[] = [];
    // Matches: bold-italic, bold, italic, code, del, markdown links
    const regex = /(\*\*\*(.+?)\*\*\*|\*\*(.+?)\*\*|\*(.+?)\*|`([^`]+)`|~~(.+?)~~|\[(.+?)\]\((https?:\/\/[^\s)]+)\))/g;
    let last = 0;
    let m: RegExpExecArray | null;
    let idx = 0;

    while ((m = regex.exec(str)) !== null) {
      if (m.index > last) {
        parts.push(str.slice(last, m.index));
      }
      if (m[2]) {
        // bold italic
        parts.push(
          <strong key={`${key}-bi-${idx}`} className="font-black text-emerald-950">
            <em>{m[2]}</em>
          </strong>
        );
      } else if (m[3]) {
        // bold
        parts.push(
          <strong key={`${key}-b-${idx}`} className="font-black text-emerald-950">
            {m[3]}
          </strong>
        );
      } else if (m[4]) {
        // italic
        parts.push(
          <em key={`${key}-i-${idx}`} className="italic text-slate-700">
            {m[4]}
          </em>
        );
      } else if (m[5]) {
        // inline code
        parts.push(
          <code
            key={`${key}-c-${idx}`}
            className="px-1.5 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-mono text-[11px] font-bold border border-emerald-200"
          >
            {m[5]}
          </code>
        );
      } else if (m[6]) {
        // strikethrough
        parts.push(
          <del key={`${key}-s-${idx}`} className="text-gray-400">
            {m[6]}
          </del>
        );
      } else if (m[7] && m[8]) {
        // link [text](url)
        parts.push(
          <a
            key={`${key}-a-${idx}`}
            href={m[8]}
            target="_blank"
            rel="noopener noreferrer"
            className="text-emerald-700 hover:text-emerald-900 underline font-semibold transition-colors"
          >
            {m[7]}
          </a>
        );
      }
      last = m.index + m[0].length;
      idx++;
    }
    if (last < str.length) {
      parts.push(str.slice(last));
    }
    return parts.length === 1 && typeof parts[0] === 'string' ? parts[0] : <>{parts}</>;
  };

  while (i < lines.length) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // Fenced code block
    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim();
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      result.push(
        <div key={`code-${i}`} className="my-3 rounded-2xl bg-slate-900 border border-slate-800 overflow-hidden shadow-sm">
          {lang && (
            <div className="px-3 py-1 text-[10px] font-bold text-emerald-400 bg-slate-800 border-b border-slate-700 uppercase tracking-widest">
              {lang}
            </div>
          )}
          <pre className="p-4 text-emerald-300 font-mono text-xs overflow-x-auto leading-relaxed">
            <code>{codeLines.join('\n')}</code>
          </pre>
        </div>
      );
      i++;
      continue;
    }

    // Headings (supports ####, ###, ##, #)
    const h4 = rawLine.match(/^\s*#{4}\s+(.*)/);
    const h3 = rawLine.match(/^\s*#{3}\s+(.*)/);
    const h2 = rawLine.match(/^\s*#{2}\s+(.*)/);
    const h1 = rawLine.match(/^\s*#{1}\s+(.*)/);

    if (h4) {
      result.push(
        <h4
          key={`h4-${i}`}
          className="text-xs font-bold text-emerald-800 uppercase tracking-wider mt-4 mb-2 flex items-center gap-1.5"
        >
          <span className="w-1.5 h-3.5 rounded-full bg-emerald-500 inline-block shrink-0" />
          <span>{parseInline(h4[1].trim(), `h4-${i}`)}</span>
        </h4>
      );
    } else if (h3) {
      result.push(
        <h3
          key={`h3-${i}`}
          className="text-sm sm:text-base font-black text-emerald-950 mt-4 mb-2 pb-1 border-b border-emerald-100 flex items-center gap-2"
        >
          <span className="w-2 h-4 rounded-full bg-emerald-600 inline-block shrink-0" />
          <span>{parseInline(h3[1].trim(), `h3-${i}`)}</span>
        </h3>
      );
    } else if (h2) {
      result.push(
        <h2
          key={`h2-${i}`}
          className="text-base sm:text-lg font-black text-emerald-950 mt-5 mb-2.5 pb-1 border-b-2 border-emerald-200"
        >
          {parseInline(h2[1].trim(), `h2-${i}`)}
        </h2>
      );
    } else if (h1) {
      result.push(
        <h1
          key={`h1-${i}`}
          className="text-lg sm:text-xl font-black text-emerald-950 mt-5 mb-3 pb-1.5 border-b-2 border-emerald-300"
        >
          {parseInline(h1[1].trim(), `h1-${i}`)}
        </h1>
      );
    }
    // Horizontal rule
    else if (/^---+$/.test(trimmed) || /^\*\*\*+$/.test(trimmed)) {
      result.push(<hr key={`hr-${i}`} className="my-4 border-t-2 border-emerald-100" />);
    }
    // Blockquote
    else if (trimmed.startsWith('> ')) {
      result.push(
        <blockquote
          key={`bq-${i}`}
          className="my-3 pl-4 pr-3 py-2.5 rounded-r-2xl bg-emerald-50 border-l-4 border-emerald-500 text-xs sm:text-sm text-emerald-950 font-medium italic"
        >
          {parseInline(trimmed.slice(2), `bq-${i}`)}
        </blockquote>
      );
    }
    // Unordered list item
    else if (/^\s*[-*+]\s/.test(rawLine)) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && /^\s*[-*+]\s/.test(lines[i])) {
        const itemText = lines[i].replace(/^\s*[-*+]\s/, '').trim();
        items.push(
          <li key={`li-${i}`} className="flex items-start gap-2.5 leading-relaxed text-xs sm:text-sm text-slate-800">
            <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
            <div className="flex-1">{parseInline(itemText, `li-${i}`)}</div>
          </li>
        );
        i++;
      }
      result.push(
        <ul key={`ul-${i}`} className="space-y-2 my-2.5 pl-1">
          {items}
        </ul>
      );
      continue;
    }
    // Ordered list item
    else if (/^\s*\d+\.\s/.test(rawLine)) {
      const items: React.ReactNode[] = [];
      let num = 1;
      while (i < lines.length && /^\s*\d+\.\s/.test(lines[i])) {
        const itemText = lines[i].replace(/^\s*\d+\.\s/, '').trim();
        items.push(
          <li key={`ol-${i}`} className="flex items-start gap-2.5 leading-relaxed text-xs sm:text-sm text-slate-800">
            <span className="mt-0.5 h-5 w-5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-black flex items-center justify-center shrink-0 border border-emerald-300">
              {num}
            </span>
            <div className="flex-1">{parseInline(itemText, `ol-${i}`)}</div>
          </li>
        );
        num++;
        i++;
      }
      result.push(
        <ol key={`ol-${i}`} className="space-y-2.5 my-2.5 pl-1">
          {items}
        </ol>
      );
      continue;
    }
    // Empty line
    else if (trimmed === '') {
      // spacing handled by parent container
    }
    // Normal paragraph
    else {
      result.push(
        <p key={`p-${i}`} className="text-xs sm:text-sm text-slate-800 leading-relaxed my-1.5">
          {parseInline(trimmed, `p-${i}`)}
        </p>
      );
    }

    i++;
  }

  return result;
}

export function MarkdownRenderer({ content, className = '', isUser = false }: Props) {
  if (isUser) {
    return <div className={`text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${className}`}>{content}</div>;
  }

  return (
    <div className={`space-y-1 text-slate-800 text-xs sm:text-sm leading-relaxed ${className}`}>
      {renderMarkdown(content)}
    </div>
  );
}

export default MarkdownRenderer;
