import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createMetadata({
  title: "Gizlilik Siyasəti",
  description: "GLegal platformasının gizlilik siyasəti",
  path: "/privacy",
});

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="mb-4 text-3xl font-bold tracking-tight font-heading">
        Privacy Policy
      </h1>
      <p className="mb-8 text-sm text-muted-foreground">
        Last updated: May 2026
      </p>

      <div className="prose prose-sm max-w-none space-y-6 text-muted-foreground">
        <section>
          <h2 className="text-lg font-semibold text-foreground">1. Information We Collect</h2>
          <p>
            We collect information you provide directly, such as your name, email address,
            phone number, and any information shared during consultations.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">2. How We Use Your Information</h2>
          <p>
            We use collected information to provide and improve our services, facilitate
            lawyer-client connections, process payments, and communicate with you about your
            account and appointments.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">3. Data Security</h2>
          <p>
            We implement appropriate technical and organizational measures to protect your
            personal data against unauthorized access, alteration, or destruction.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">4. Contact</h2>
          <p>
            For privacy-related inquiries, please contact us at info@glegal.az.
          </p>
        </section>
      </div>
    </div>
  );
}
