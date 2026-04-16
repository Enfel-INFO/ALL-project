// src/components/ui/SectionTitle.tsx
type Props = {
  title: string;
  subtitle?: string;
};

export function SectionTitle({ title, subtitle }: Props) {
  return (
    <div className="text-center mb-12">
      <p
        className="text-xs uppercase tracking-widest mb-3"
        style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--txt-3)' }}
      >
        {subtitle}
      </p>
      <h2
        className="text-4xl font-black"
        style={{ color: 'var(--txt)', letterSpacing: '-0.03em', fontFamily: "'Outfit', sans-serif" }}
      >
        {title}
      </h2>
    </div>
  );
}