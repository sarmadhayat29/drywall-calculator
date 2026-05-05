// src/pages/Privacy.tsx
import React from 'react';

const Privacy: React.FC = () => {
  return (
    <div className="max-w-4xl mx-auto px-4 py-12">
      <h1 className="text-4xl font-bold mb-6">Privacy Policy</h1>
      <p className="text-gray-600 mb-8">Last updated: May 5, 2026</p>

      <div className="prose prose-lg">
        <h2 className="text-2xl font-semibold mt-6 mb-3">1. Information We Collect</h2>
        <p>We do not collect personal information. All calculations happen in your browser and are never sent to our servers.</p>

        <h2 className="text-2xl font-semibold mt-6 mb-3">2. Cookies & Analytics</h2>
        <p>We use Google Analytics to understand how visitors use our calculator. This helps us improve the tool.</p>

        <h2 className="text-2xl font-semibold mt-6 mb-3">3. Third-Party Services</h2>
        <p>We use Vercel for hosting. They may collect standard server logs (IP addresses, browser types).</p>

        <h2 className="text-2xl font-semibold mt-6 mb-3">4. Your Rights</h2>
        <p>You can disable cookies in your browser settings. No personal data is stored long-term.</p>

        <h2 className="text-2xl font-semibold mt-6 mb-3">5. Contact</h2>
        <p>Questions? Email us at: <a href="mailto:privacy@drywall-calculator.vercel.app" className="text-blue-600 hover:underline">privacy@drywall-calculator.vercel.app</a></p>
      </div>
    </div>
  );
};

export default Privacy;
