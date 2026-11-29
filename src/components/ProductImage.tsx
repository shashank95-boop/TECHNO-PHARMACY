import { useState } from 'react';
import { Pill, HeartPulse, ShieldCheck, Baby, Leaf, Sparkles } from 'lucide-react';

interface ProductImageProps {
  src: string;
  alt: string;
  category?: string;
  className?: string;
}

export function ProductImage({ src, alt, category, className = '' }: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    const Icon =
      category === 'Devices'
        ? HeartPulse
        : category === 'Baby Care'
          ? Baby
          : category === 'Ayurveda'
            ? Leaf
            : category === 'Personal Care'
              ? Sparkles
              : category === 'Supplements'
                ? ShieldCheck
                : Pill;

    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 to-emerald-50 text-slate-500 p-4 text-center ${className}`}
      >
        <Icon className="w-8 h-8 text-emerald-700 mb-2" />
        <span className="text-xs font-medium text-slate-600 line-clamp-2">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}
