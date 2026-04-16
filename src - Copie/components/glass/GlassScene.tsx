// src/components/glass/GlassScene.tsx
// The animated background that makes glass look real.
// Render ONCE at the root of your app, before all page content.

interface GlassSceneProps {
  className?: string;
  showGrid?: boolean;
  showNoise?: boolean;
}

export function GlassScene({ className = '', showGrid = true, showNoise = true }: GlassSceneProps) {
  return (
    <div className={`glass-scene ${className}`} aria-hidden="true">
      <div className="glass-blob glass-blob-1" />
      <div className="glass-blob glass-blob-2" />
      <div className="glass-blob glass-blob-3" />
      <div className="glass-blob glass-blob-4" />
      <div className="glass-blob glass-blob-5" />
      {showNoise && <div className="glass-scene-noise" />}
      {showGrid  && <div className="glass-scene-grid"  />}
    </div>
  );
}