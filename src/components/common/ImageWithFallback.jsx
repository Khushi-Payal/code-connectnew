import { useState } from 'react';
import { cx } from '../../utils/helpers';
import { ImageIcon } from 'lucide-react';

/**
 * Images are served from Unsplash. If a URL ever fails to load we fall back
 * to a themed gradient placeholder so the UI never shows a broken image.
 */
export default function ImageWithFallback({
  src,
  alt = '',
  className = '',
  imgClassName = 'h-full w-full object-cover',
  fallbackIcon: Icon = ImageIcon,
  gradient = 'from-violet-600 via-indigo-600 to-blue-600',
  gradientStyle, // style object for dynamic brand gradients
  children,
}) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        style={gradientStyle}
        className={cx(
          'flex items-center justify-center text-white/80',
          gradientStyle ? '' : 'bg-gradient-to-br',
          gradientStyle ? '' : gradient,
          className,
        )}
      >
        {children ?? <Icon size={30} className="opacity-70" />}
      </div>
    );
  }

  return (
    <div className={cx('overflow-hidden', className)}>
      <img
        src={src}
        alt={alt}
        loading="lazy"
        onError={() => setFailed(true)}
        className={cx('transition-transform duration-500', imgClassName)}
      />
    </div>
  );
}
