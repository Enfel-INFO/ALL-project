// src/components/layout/Footer.tsx
export function Footer() {
  return (
    <footer
      className="glass-x px-8 py-12 mt-8"
      style={{ borderRadius: 0, borderLeft: 'none', borderRight: 'none', borderBottom: 'none' }}
    >
      <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-10">
        <div>
          <p
            className="text-2xl font-black mb-3"
            style={{ fontFamily: "'Outfit', sans-serif" }}
          >
            <span className="text-grad-primary">Engi</span>
            <span style={{ color: 'var(--txt)' }}>Dev</span>
          </p>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--txt-2)' }}>
            English for Computer Science students and developers.
          </p>
        </div>

        <div>
          <p className="text-sm font-bold mb-4" style={{ color: 'var(--txt)' }}>Platform</p>
          <ul className="space-y-2 text-sm" style={{ color: 'var(--txt-2)' }}>
            {['Courses', 'Tracks', 'Practice'].map((item) => (
              <li key={item} className="hover:text-white transition-colors cursor-pointer">{item}</li>
            ))}
          </ul>
        </div>

        <div>
          <p className="text-sm font-bold mb-4" style={{ color: 'var(--txt)' }}>Contact</p>
          <ul className="space-y-2 text-sm" style={{ color: 'var(--txt-2)' }}>
            {['Support', 'University Projects', 'Documentation'].map((item) => (
              <li key={item} className="hover:text-white transition-colors cursor-pointer">{item}</li>
            ))}
          </ul>
        </div>
      </div>

      <div
        className="max-w-7xl mx-auto mt-10 pt-6 flex items-center justify-between"
        style={{ borderTop: '1px solid var(--gl-stroke)' }}
      >
        <p className="text-xs" style={{ color: 'var(--txt-3)', fontFamily: "'JetBrains Mono', monospace" }}>
          © 2025 EngiDev — Built for CS learners worldwide
        </p>
        <p className="text-xs" style={{ color: 'var(--txt-3)', fontFamily: "'JetBrains Mono', monospace" }}>
          v1.0.0
        </p>
      </div>
    </footer>
  );
}