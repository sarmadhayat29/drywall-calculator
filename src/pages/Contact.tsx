// src/pages/Contact.tsx
import React, { useState } from 'react';

const inputClass =
  'w-full p-3 rounded-lg bg-slate-800 border border-slate-700 text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors';

const labelClass = 'block text-sm font-semibold text-slate-200 mb-2';

const Contact: React.FC = () => {
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold text-white mb-6">Contact Us</h1>

      {/* Info banner */}
      <div className="bg-blue-900/40 border-l-4 border-blue-500 p-4 mb-8 rounded-r-lg">
        <p className="text-blue-300">
          For support or feature requests, email us directly at:
          <br />
          <a
            href="mailto:hello@drywall-calculator.vercel.app"
            className="text-blue-400 font-semibold text-lg hover:underline"
          >
            hello@drywall-calculator.vercel.app
          </a>
        </p>
      </div>

      {/* Contact form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div>
          <label htmlFor="contact-name" className={labelClass}>Name</label>
          <input
            id="contact-name"
            type="text"
            required
            placeholder="Your full name"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="contact-email" className={labelClass}>Email</label>
          <input
            id="contact-email"
            type="email"
            required
            placeholder="you@example.com"
            className={inputClass}
          />
        </div>

        <div>
          <label htmlFor="contact-message" className={labelClass}>Message</label>
          <textarea
            id="contact-message"
            rows={5}
            required
            placeholder="Describe your question or feedback…"
            className={inputClass}
          />
        </div>

        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 py-3 rounded-xl transition-colors focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          Send Message
        </button>

        {submitted && (
          <div className="bg-emerald-900/40 border border-emerald-600 text-emerald-300 p-4 rounded-xl">
            ✅ Thanks! We'll get back to you within 24 hours.
          </div>
        )}
      </form>
    </div>
  );
};

export default Contact;