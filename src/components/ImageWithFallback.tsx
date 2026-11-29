import { useState } from 'react';
import { Globe } from 'lucide-react';

interface ImageWithFallbackProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
}

export function ImageWithFallback({ src, alt, className = '', eager = false }: ImageWithFallbackProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-zinc-950 via-zinc-900 to-zinc-950 text-[#FFFFFF] p-4 ${className}`}
      >
        <Globe className="w-8 h-8 text-[#22C55E] mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-center text-[#FFFFFF] line-clamp-2 max-w-[200px]">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={eager ? 'high' : undefined}
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
