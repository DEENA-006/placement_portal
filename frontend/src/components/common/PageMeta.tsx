import { useEffect } from 'react';

interface PageMetaProps {
  title: string;
  description?: string;
}

export function usePageMeta(title: string, description?: string) {
  useEffect(() => {
    const fullTitle = title.includes('Campus360') ? title : `${title} | Campus360`;
    document.title = fullTitle;

    if (description) {
      let metaTag = document.querySelector('meta[name="description"]');
      if (!metaTag) {
        metaTag = document.createElement('meta');
        metaTag.setAttribute('name', 'description');
        document.head.appendChild(metaTag);
      }
      metaTag.setAttribute('content', description);
    }
  }, [title, description]);
}

export function PageMeta({ title, description }: PageMetaProps) {
  usePageMeta(title, description);
  return null;
}
