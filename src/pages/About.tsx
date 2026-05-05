// src/pages/About.tsx
import React from 'react';

const About: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">

      {/* ── Page heading ── */}
      <h1 className="text-4xl font-extrabold text-white mb-3">
        About Drywall Calculator Pro
      </h1>
      <p className="text-slate-400 text-lg mb-10">
        Helping contractors and DIYers estimate drywall materials accurately since 2026.
      </p>

      {/* ── Trust badges ── */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-12">
        {[
          { icon: '📐', label: 'ASTM C840', sub: 'Industry standard' },
          { icon: '🏗️', label: 'Pro Tested', sub: 'By contractors' },
          { icon: '🆓', label: '100% Free', sub: 'No hidden fees' },
          { icon: '📅', label: '2026 Codes', sub: 'Up to date' },
        ].map(({ icon, label, sub }) => (
          <div
            key={label}
            className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-4 text-center"
          >
            <div className="text-2xl mb-1">{icon}</div>
            <div className="text-white font-semibold text-sm">{label}</div>
            <div className="text-slate-400 text-xs">{sub}</div>
          </div>
        ))}
      </div>

      {/* ── Sections ── */}
      <div className="space-y-8">

        {/* Our Mission */}
        <section className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-3 flex items-center gap-2">
            🎯 Our Mission
          </h2>
          <p className="text-slate-300 leading-relaxed">
            Drywall estimation is traditionally done with pen, paper, and guesswork.
            We built this free tool to eliminate waste, save money, and make every
            drywall project more profitable — whether you're a seasoned contractor
            or tackling your first DIY renovation.
          </p>
        </section>

        {/* Why Trust Us */}
        <section className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
            ✅ Why Trust Our Calculator?
          </h2>
          <ul className="space-y-3">
            {[
              'Based on industry-standard formulas (ASTM C840)',
              'Tested and validated by professional drywall contractors',
              '100% free with no hidden fees or sign-ups',
              'Updated for 2026 building codes and material sizes',
            ].map((item) => (
              <li key={item} className="flex items-start gap-3 text-slate-300">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-blue-600/30 border border-blue-500/50 flex items-center justify-center flex-shrink-0 text-blue-400 text-xs">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </section>

        {/* Our Expertise */}
        <section className="bg-slate-800/60 border border-slate-700/50 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-3 flex items-center gap-2">
            🔧 Our Expertise
          </h2>
          <p className="text-slate-300 leading-relaxed">
            Built by construction technology specialists with over 10 years of
            experience in material estimation and construction software. Every
            formula has been cross-referenced with supplier data and real project
            outcomes to ensure commercial-grade accuracy.
          </p>
        </section>

        {/* Contact card */}
        <section className="bg-blue-900/30 border border-blue-700/40 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-white mb-3 flex items-center gap-2">
            ✉️ Get In Touch
          </h2>
          <p className="text-slate-300 mb-1">
            Questions or feedback? We respond within 24 hours.
          </p>
          <a
            href="mailto:hello@drywall-calculator.vercel.app"
            className="text-blue-400 hover:text-blue-300 font-semibold transition-colors"
          >
            hello@drywall-calculator.vercel.app
          </a>
        </section>

      </div>
    </div>
  );
};

export default About;