import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createMetadata({
  title: "Xidmət Şərtləri",
  description: "GLegal platformasının istifadə şərtləri",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="mb-4 text-3xl font-bold tracking-tight font-heading">
        Terms of Service
      </h1>
      <p className="mb-8 text-sm text-muted-foreground">
        Last updated: May 2026
      </p>

      <div className="prose prose-sm max-w-none space-y-6 text-muted-foreground">
        <section>
          <h2 className="text-lg font-semibold text-foreground">1. Acceptance of Terms</h2>
          <p>
            By accessing or using the GLegal platform, you agree to be bound by these Terms of
            Service. If you do not agree to these terms, please do not use our services.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">2. Description of Service</h2>
          <p>
            GLegal provides an online platform connecting clients with licensed lawyers in
            Azerbaijan for legal consultations, appointments, document management, and related
            services.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">3. User Accounts</h2>
          <p>
            You are responsible for maintaining the confidentiality of your account credentials
            and for all activities that occur under your account.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">4. Contact</h2>
          <p>
            For questions about these Terms, please contact us at info@glegal.az.
          </p>
        </section>
      </div>
    </div>
  );
}
