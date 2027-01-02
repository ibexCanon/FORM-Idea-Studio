import React, { useEffect, useRef } from 'react';
import { ArrowLeft, X, ShieldCheck, FileText, Cookie, RotateCcw } from 'lucide-react';
import { BUSINESS_INFO, LEGAL_NAV_ITEMS, LegalDocId } from '../lib/legal.ts';

interface LegalDocumentContentProps {
  docId: LegalDocId;
  onSelectDoc: (id: LegalDocId) => void;
}

const DOC_META: Record<LegalDocId, { title: string; subtitle: string; icon: React.ReactNode }> = {
  privacy: {
    title: 'Privacy Policy',
    subtitle: 'How FORM: Idea Studio handles local browser storage, payments, and your privacy rights.',
    icon: <ShieldCheck className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
  },
  terms: {
    title: 'Terms & Conditions',
    subtitle: 'Terms governing use of FORM: Idea Studio, subscriptions, ownership, and AI disclaimers.',
    icon: <FileText className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
  },
  cookies: {
    title: 'Cookie Policy',
    subtitle: 'Essential browser storage only — no advertising or cross-site tracking cookies.',
    icon: <Cookie className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
  },
  refund: {
    title: 'Refund & Cancellation Policy',
    subtitle: 'How recurring monthly subscriptions are billed, cancelled, and refunded.',
    icon: <RotateCcw className="h-5 w-5 text-[#1D4ED8]" aria-hidden="true" />
  }
};

export const LegalDocumentContent: React.FC<LegalDocumentContentProps> = ({
  docId,
  onSelectDoc
}) => {
  const meta = DOC_META[docId];

  return (
    <div className="space-y-8">
      {/* Navigation tabs between the 4 policies */}
      <nav aria-label="Legal documents" className="flex flex-wrap gap-2 border-b border-[#E6E6E3] pb-4">
        {LEGAL_NAV_ITEMS.map(item => {
          const active = item.id === docId;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelectDoc(item.id)}
              aria-current={active ? 'page' : undefined}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                active
                  ? 'bg-[#121211] text-white'
                  : 'border border-[#D8D8D4] bg-white text-[#525650] hover:bg-[#F0F0EE] hover:text-[#121211]'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Header */}
      <header className="space-y-2 border-b border-[#E6E6E3] pb-6">
        <div className="flex items-center gap-2.5">
          {meta.icon}
          <span className="font-mono text-[11px] uppercase tracking-wider text-[#5C5A55]">
            {BUSINESS_INFO.name}
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-[#121211]">{meta.title}</h1>
        <p className="text-sm text-[#525650] leading-relaxed max-w-2xl">{meta.subtitle}</p>
        <p className="font-mono text-[11px] text-[#5C5A55]">
          Last updated: {BUSINESS_INFO.lastUpdated}
        </p>
      </header>

      {/* Policy Body */}
      <div className="space-y-6 text-sm text-[#2B2A27] leading-relaxed">
        {docId === 'privacy' && (
          <>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">1. Overview</h2>
              <p>
                {BUSINESS_INFO.name} respects your privacy. This policy explains what information is stored when you use the application, how payments are processed, and what privacy rights apply to you.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">2. Client-Side Storage (`localStorage` &amp; `sessionStorage`)</h2>
              <p>
                In the static web experience, FORM stores application state directly in your browser rather than sending it to an external tracking database:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-[#33322E]">
                <li>
                  <strong>`localStorage`</strong> stores your subscription unlock flag (`form_subscribed`), optional sign-in session token (`form_auth_token`) when using a server-backed instance, and Form Guide checklist progress and exercise notes.
                </li>
                <li>
                  <strong>`sessionStorage`</strong> stores temporary client-side demo workspace data (`form_demo_mode`, `form_demo_data_v1`) when you explore the built-in demo. It clears automatically when your browser tab closes or when you sign out of demo mode.
                </li>
              </ul>
              <p>
                You can inspect or remove all locally stored data at any time through your browser settings.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">3. Payment Processing (Stripe)</h2>
              <p>
                Paid subscriptions are processed securely by <strong>Stripe</strong>, which acts as the payment processor and Merchant of Record handling billing, payment method storage, invoicing, and applicable sales/VAT tax calculation. {BUSINESS_INFO.name} does not collect, process, or store your full credit card number, CVV, or bank details. Please review Stripe&apos;s own Privacy Policy for details on how Stripe handles billing data.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">4. Information You Submit</h2>
              <p>
                When you enter project ideas, assumptions, decisions, or email details in a server-connected deployment, that information is used solely to provide your workspace features and generate structured reflection prompts via the configured server-side AI service. We do not sell your personal information to third parties.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">5. Your CCPA/CPRA &amp; GDPR Rights</h2>
              <p>
                Depending on where you live (including California under the CCPA/CPRA and the European Economic Area / UK under the GDPR), you have the right to:
              </p>
              <ul className="list-disc pl-5 space-y-1.5 text-[#33322E]">
                <li>Request access to or a copy of personal data we hold about you.</li>
                <li>Request correction of inaccurate personal data.</li>
                <li>Request deletion of your personal data (subject to legal record-keeping requirements for billing via Stripe).</li>
                <li>Object to or restrict certain processing, and withdraw consent where processing relies on consent.</li>
                <li>Not be discriminated against for exercising your privacy rights.</li>
              </ul>
              <p>
                {BUSINESS_INFO.name} does not sell or share personal data for cross-context behavioral advertising.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">6. Contact Us</h2>
              <p>
                To exercise any privacy right or ask questions about this policy, contact:
              </p>
              <address className="not-italic rounded-lg border border-[#E6E6E3] bg-[#FAF9F6] p-4 text-xs text-[#2B2A27] space-y-1">
                <div className="font-bold text-[#121211]">{BUSINESS_INFO.name}</div>
                <div>Mailing Address: {BUSINESS_INFO.mailingAddress}</div>
                <div>Support Email: {BUSINESS_INFO.supportEmail}</div>
              </address>
            </section>
          </>
        )}

        {docId === 'terms' && (
          <>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">1. Acceptance of Terms</h2>
              <p>
                By accessing or using {BUSINESS_INFO.name}, you agree to be bound by these Terms &amp; Conditions and our Privacy Policy. If you do not agree, do not use the service.
              </p>
            </section>

            <section
              className="rounded-xl border border-amber-300 bg-amber-50 p-5 space-y-2"
              role="note"
              aria-label="AI Disclaimer"
            >
              <h2 className="text-base font-bold text-amber-950">2. AI Disclaimer — Ideation Only</h2>
              <p className="text-amber-950">
                All AI-generated prompts, questions, stress-tests, readiness evaluations, suggested decisions, and roadmap outputs in {BUSINESS_INFO.name} are provided strictly for <strong>ideation, educational reflection, and structured planning purposes only</strong>. They do <strong>not</strong> constitute legal, financial, tax, investment, medical, engineering, regulatory, or other professional advice.
              </p>
              <p className="text-amber-950">
                AI outputs may contain errors, omissions, or incomplete reasoning. You are solely responsible for verifying assumptions, reviewing recommendations, and consulting qualified licensed professionals before making real-world, legal, or financial decisions.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">3. Subscriptions &amp; Auto-Renewal</h2>
              <p>
                Optional paid plans are billed as a <strong>monthly recurring subscription via Stripe</strong>. Subscriptions automatically renew each billing cycle unless cancelled before the next renewal date. You may cancel anytime through Stripe. Please review our Refund &amp; Cancellation Policy for details.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">4. Intellectual Property &amp; Your Content</h2>
              <p>
                You retain ownership of the original ideas, notes, decisions, and exported project dossiers you create in {BUSINESS_INFO.name}. The {BUSINESS_INFO.name} brand, interface, guide structure, and software remain the property of {BUSINESS_INFO.name}.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">5. Acceptable Use</h2>
              <p>
                You agree not to use {BUSINESS_INFO.name} for unlawful activities, to attempt to interfere with or reverse-engineer service security, or to submit malicious code or content that violates the rights of others.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">6. Limitation of Liability</h2>
              <p>
                To the maximum extent permitted by law, {BUSINESS_INFO.name} is provided &ldquo;as is&rdquo; without warranties of any kind. {BUSINESS_INFO.name} shall not be liable for any indirect, incidental, consequential, or business losses arising from your use of the service or reliance on any ideation output.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">7. Contact Information</h2>
              <address className="not-italic rounded-lg border border-[#E6E6E3] bg-[#FAF9F6] p-4 text-xs text-[#2B2A27] space-y-1">
                <div className="font-bold text-[#121211]">{BUSINESS_INFO.name}</div>
                <div>Mailing Address: {BUSINESS_INFO.mailingAddress}</div>
                <div>Support Email: {BUSINESS_INFO.supportEmail}</div>
              </address>
            </section>
          </>
        )}

        {docId === 'cookies' && (
          <>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">1. Essential Browser Storage Only</h2>
              <p>
                {BUSINESS_INFO.name} does <strong>not</strong> use advertising cookies, behavioral retargeting pixels, or third-party analytics tracking cookies.
              </p>
              <p>
                Instead, the app relies strictly on essential browser storage (`localStorage` and `sessionStorage`) necessary for core functionality to work in your browser.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-base font-bold text-[#121211]">2. Storage Keys Used</h2>
              <div className="overflow-x-auto rounded-lg border border-[#E6E6E3] bg-white">
                <table className="w-full text-left text-xs">
                  <thead className="border-b border-[#E6E6E3] bg-[#FAF9F6] font-mono text-[11px] text-[#525650]">
                    <tr>
                      <th scope="col" className="px-4 py-2.5">Key</th>
                      <th scope="col" className="px-4 py-2.5">Storage</th>
                      <th scope="col" className="px-4 py-2.5">Purpose</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#F0F0EE] text-[#2B2A27]">
                    <tr>
                      <td className="px-4 py-2.5 font-mono">form_subscribed</td>
                      <td className="px-4 py-2.5">localStorage</td>
                      <td className="px-4 py-2.5">Remembers unlocked subscription access after Stripe redirect.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-mono">form_auth_token</td>
                      <td className="px-4 py-2.5">localStorage</td>
                      <td className="px-4 py-2.5">Keeps you signed in when connected to an authenticated server.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-mono">form_guide_progress_*</td>
                      <td className="px-4 py-2.5">localStorage</td>
                      <td className="px-4 py-2.5">Saves your Form Guide checklist marks and scratchpad notes locally.</td>
                    </tr>
                    <tr>
                      <td className="px-4 py-2.5 font-mono">form_demo_mode / form_demo_data_v1</td>
                      <td className="px-4 py-2.5">sessionStorage</td>
                      <td className="px-4 py-2.5">Holds temporary client-side demo workspace state for the current tab session.</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">3. Third-Party Requests</h2>
              <p>
                When you open the site, your browser requests web fonts from Google Fonts (`fonts.googleapis.com` and `fonts.gstatic.com`). When you click <strong>Subscribe Monthly</strong>, you are navigated directly to Stripe (`buy.stripe.com`), which may set its own strictly necessary checkout and fraud-prevention cookies on Stripe&apos;s domain under Stripe&apos;s policies.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">4. Managing Browser Storage</h2>
              <p>
                Because {BUSINESS_INFO.name} uses essential storage only, no advertising consent popup is required. You can clear `localStorage` and `sessionStorage` at any time via your browser&apos;s site data settings. Note that clearing `form_subscribed` will remove the locally unlocked state until you re-open your Stripe confirmation link.
              </p>
            </section>
          </>
        )}

        {docId === 'refund' && (
          <>
            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">1. Refund Policy</h2>
              <div className="rounded-lg border border-[#E6E6E3] bg-[#FAF9F6] p-4 text-[#121211] font-medium">
                {BUSINESS_INFO.refundPolicy}
              </div>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">2. Monthly Recurring Billing &amp; Cancellation</h2>
              <p>
                Subscriptions to {BUSINESS_INFO.name} are billed on a <strong>monthly recurring basis via Stripe</strong>. You can cancel your subscription anytime directly through Stripe (via the management link in your Stripe email receipt or by contacting support below).
              </p>
              <p>
                Once cancelled, your subscription will not renew for subsequent billing cycles.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="text-base font-bold text-[#121211]">3. Questions About Billing</h2>
              <p>
                For billing inquiries, duplicate charges, or cancellation assistance, please contact us:
              </p>
              <address className="not-italic rounded-lg border border-[#E6E6E3] bg-[#FAF9F6] p-4 text-xs text-[#2B2A27] space-y-1">
                <div className="font-bold text-[#121211]">{BUSINESS_INFO.name}</div>
                <div>Mailing Address: {BUSINESS_INFO.mailingAddress}</div>
                <div>Support Email: {BUSINESS_INFO.supportEmail}</div>
              </address>
            </section>
          </>
        )}
      </div>
    </div>
  );
};

interface LegalPageProps {
  docId: LegalDocId;
  onSelectDoc: (id: LegalDocId) => void;
  onBack: () => void;
}

export const LegalPage: React.FC<LegalPageProps> = ({ docId, onSelectDoc, onBack }) => {
  return (
    <main className="mx-auto w-full max-w-4xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-8">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 rounded-md border border-[#D8D8D4] bg-white px-3 py-1.5 text-xs font-semibold text-[#121211] hover:bg-[#F0F0EE] transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Back to FORM</span>
        </button>
      </div>

      <article className="rounded-2xl border border-[#E6E6E3] bg-white p-6 sm:p-10 shadow-xs">
        <LegalDocumentContent docId={docId} onSelectDoc={onSelectDoc} />
      </article>
    </main>
  );
};

interface LegalModalProps {
  docId: LegalDocId | null;
  onSelectDoc: (id: LegalDocId) => void;
  onClose: () => void;
}

export const LegalModal: React.FC<LegalModalProps> = ({ docId, onSelectDoc, onClose }) => {
  const closeBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!docId) return;
    closeBtnRef.current?.focus();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [docId, onClose]);

  if (!docId) return null;

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/50 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-label={DOC_META[docId].title}
      onClick={e => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="relative flex max-h-[88vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#E6E6E3] bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#E6E6E3] bg-[#FAF9F6] px-6 py-3.5">
          <span className="font-mono text-xs font-bold uppercase tracking-wider text-[#121211]">
            {BUSINESS_INFO.name} — Legal
          </span>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={onClose}
            aria-label="Close legal document"
            className="rounded-md p-1.5 text-[#525650] hover:bg-[#E6E6E3] hover:text-[#121211] transition-colors"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
        <div className="overflow-y-auto p-6 sm:p-8">
          <LegalDocumentContent docId={docId} onSelectDoc={onSelectDoc} />
        </div>
        <div className="flex justify-end border-t border-[#E6E6E3] bg-[#FAF9F6] px-6 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md bg-[#121211] px-4 py-1.5 text-xs font-semibold text-white hover:bg-neutral-800 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
