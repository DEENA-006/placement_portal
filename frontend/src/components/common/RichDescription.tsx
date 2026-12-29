import React, { useMemo } from 'react';

/**
 * Strips all HTML tags and unescapes HTML entities.
 * Ideal for short card summaries, snippets, search indexing, and meta tags.
 */
export function stripHtml(rawText?: string | null): string {
  if (!rawText) return '';
  return rawText
    .replace(/<[^>]*>/g, ' ')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .replace(/\s+/g, ' ')
    .trim();
}

interface RichDescriptionProps {
  content?: string | null;
  className?: string;
  fallback?: string;
}

/**
 * High-quality, safe rich text & HTML description renderer.
 * Converts HTML tags into clean, accessible Tailwind React elements.
 * Renders paragraphs, bold highlights, bullet lists, and links without raw tag leakage.
 */
export function RichDescription({
  content,
  className = '',
  fallback = 'No detailed description provided.',
}: RichDescriptionProps) {
  const rendered = useMemo(() => {
    if (!content || !content.trim()) {
      return <p className="text-sm text-slate-500 italic">{fallback}</p>;
    }

    const trimmed = content.trim();

    // If there are no HTML tags, render clean plain text / markdown paragraphs
    if (!/<[a-z][\s\S]*>/i.test(trimmed)) {
      const paragraphs = trimmed.split(/\n\s*\n/);
      return (
        <div className={`space-y-3.5 ${className}`}>
          {paragraphs.map((p, idx) => {
            const cleanP = p.trim();
            if (!cleanP) return null;
            // Handle simple bullet points like - or •
            if (cleanP.startsWith('- ') || cleanP.startsWith('• ') || cleanP.startsWith('* ')) {
              const items = cleanP.split('\n').filter((l) => l.trim());
              return (
                <ul key={idx} className="my-3 space-y-1.5 list-disc list-outside pl-5 text-slate-700 text-sm sm:text-base leading-relaxed">
                  {items.map((item, itemIdx) => (
                    <li key={itemIdx} className="pl-1">
                      {item.replace(/^[-•*]\s*/, '')}
                    </li>
                  ))}
                </ul>
              );
            }
            return (
              <p key={idx} className="text-sm sm:text-base text-slate-700 leading-relaxed font-normal">
                {cleanP}
              </p>
            );
          })}
        </div>
      );
    }

    // Parse HTML string in browser DOM
    try {
      const parser = new DOMParser();
      const doc = parser.parseFromString(trimmed, 'text/html');

      const renderNode = (node: Node, key: string | number): React.ReactNode => {
        if (node.nodeType === Node.TEXT_NODE) {
          const val = node.textContent;
          return val;
        }

        if (node.nodeType === Node.ELEMENT_NODE) {
          const el = node as HTMLElement;
          const tagName = el.tagName.toLowerCase();
          const children = Array.from(el.childNodes).map((child, idx) =>
            renderNode(child, `${key}-${idx}`)
          );

          switch (tagName) {
            case 'p':
              // Avoid empty paragraph tags
              if (!el.textContent?.trim() && el.children.length === 0) return null;
              return (
                <p key={key} className="mb-3.5 text-sm sm:text-base text-slate-700 leading-relaxed font-normal last:mb-0">
                  {children}
                </p>
              );
            case 'strong':
            case 'b':
              return (
                <strong key={key} className="font-extrabold text-slate-900">
                  {children}
                </strong>
              );
            case 'em':
            case 'i':
              return (
                <em key={key} className="italic text-slate-800">
                  {children}
                </em>
              );
            case 'ul':
              return (
                <ul key={key} className="my-3 space-y-1.5 list-disc list-outside pl-5 text-slate-700 text-sm sm:text-base leading-relaxed">
                  {children}
                </ul>
              );
            case 'ol':
              return (
                <ol key={key} className="my-3 space-y-1.5 list-decimal list-outside pl-5 text-slate-700 text-sm sm:text-base leading-relaxed">
                  {children}
                </ol>
              );
            case 'li':
              return (
                <li key={key} className="pl-1 text-slate-700 leading-relaxed">
                  {children}
                </li>
              );
            case 'br':
              return <br key={key} />;
            case 'h1':
            case 'h2':
            case 'h3':
              return (
                <h3 key={key} className="text-base sm:text-lg font-bold text-slate-900 mt-5 mb-2.5 tracking-tight border-b border-slate-100 pb-1">
                  {children}
                </h3>
              );
            case 'h4':
            case 'h5':
            case 'h6':
              return (
                <h4 key={key} className="text-sm sm:text-base font-bold text-slate-900 mt-4 mb-2">
                  {children}
                </h4>
              );
            case 'a':
              const href = el.getAttribute('href') || '#';
              return (
                <a
                  key={key}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-700 hover:text-emerald-800 underline font-semibold transition-colors"
                >
                  {children}
                </a>
              );
            case 'blockquote':
              return (
                <blockquote key={key} className="my-3 border-l-4 border-emerald-600 pl-4 py-1.5 bg-emerald-50/60 rounded-r-xl text-slate-700 italic">
                  {children}
                </blockquote>
              );
            default:
              return <span key={key}>{children}</span>;
          }
        }
        return null;
      };

      return (
        <div className={`space-y-1 ${className}`}>
          {Array.from(doc.body.childNodes).map((child, idx) => renderNode(child, idx))}
        </div>
      );
    } catch {
      return (
        <div className={`text-sm sm:text-base text-slate-700 leading-relaxed whitespace-pre-wrap ${className}`}>
          {stripHtml(trimmed)}
        </div>
      );
    }
  }, [content, className, fallback]);

  return <>{rendered}</>;
}
