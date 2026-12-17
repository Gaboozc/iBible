interface SkeletonBlockProps {
  width?: string;
  height?: string;
  className?: string;
}

export function SkeletonBlock({
  width = '100%',
  height = '1rem',
  className = '',
}: SkeletonBlockProps) {
  return (
    <div
      className={`animate-pulse rounded bg-gray-200 ${className}`}
      style={{ width, height }}
      aria-hidden="true"
    />
  );
}
