// src/sections/StatsSection.tsx
import { CounterStat } from "@/components/effects/CounterStat";

const stats = [
  { value: 10000, suffix: '+', label: 'Students',     gradient: 'var(--grad-primary)'   },
  { value: 500,   suffix: '+', label: 'Lessons',      gradient: 'var(--grad-secondary)' },
  { value: 95,    suffix: '%', label: 'Success Rate', gradient: 'var(--grad-accent)'    },
  { value: 50,    suffix: '+', label: 'Countries',    gradient: 'var(--grad-violet)'    },
];

export function StatsSection() {
  return (
    <section className="px-8 py-20">
      <div className="max-w-6xl mx-auto">
        <div className="glass-xx p-10 md:p-14">
          <p
            className="text-center text-xs uppercase tracking-widest mb-4"
            style={{ fontFamily: "'JetBrains Mono', monospace", color: 'var(--txt-3)' }}
          >
            Our Impact
          </p>
          <h2
            className="text-4xl font-black text-center mb-12"
            style={{ color: 'var(--txt)', letterSpacing: '-0.03em', fontFamily: "'Outfit', sans-serif" }}
          >
            Numbers that <span className="text-grad-primary">speak</span>
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {stats.map((s, i) => (
              <CounterStat
                key={i}
                value={s.value}
                suffix={s.suffix}
                label={s.label}
                gradient={s.gradient}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}