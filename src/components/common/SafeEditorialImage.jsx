import React, { useState, useEffect } from 'react';
import { isValidSafeImageUrl, sanitizeText } from '../../utils/security.js';
import TextileSwatchSVG from './TextileSwatchSVG.jsx';

export default function SafeEditorialImage({
  src,
  alt,
  className = 'w-full h-full object-cover object-top',
  fallbackCategory = 'Lace',
  fallbackColor = '#1E3A63',
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  const allowed = isValidSafeImageUrl(src) && !failed;

  if (!allowed) {
    return (
      <div className={`relative w-full h-full bg-[#EBF0F6] flex flex-col items-center justify-center ${className}`}>
        <TextileSwatchSVG
          category={fallbackCategory}
          color={fallbackColor}
          className="w-full h-full"
        />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={sanitizeText(alt, 140)}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}