import { SkeletonBlock } from '@/components/ui/SkeletonBlock';

export default function Loading() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 space-y-4" aria-label="Cargando">
      <SkeletonBlock height="2rem" width="55%" />
      <SkeletonBlock height="1rem" width="35%" />
      <div className="space-y-3 pt-4">
        <SkeletonBlock height="5rem" width="100%" />
        <SkeletonBlock height="5rem" width="100%" />
        <SkeletonBlock height="5rem" width="100%" />
      </div>
    </div>
  );
}
