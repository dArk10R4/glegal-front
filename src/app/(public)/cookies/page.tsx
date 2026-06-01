import type { Metadata } from "next";
import { createMetadata } from "@/lib/seo/metadata";

export const metadata: Metadata = createMetadata({
  title: "Cookie Siyasəti",
  description: "GLegal platformasının cookie siyasəti",
  path: "/cookies",
});

export default function CookiesPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-16">
      <h1 className="mb-4 text-3xl font-bold tracking-tight font-heading">
        Cookie Policy
      </h1>
      <p className="mb-8 text-sm text-muted-foreground">
        Last updated: May 2026
      </p>

      <div className="prose prose-sm max-w-none space-y-6 text-muted-foreground">
        <section>
          <h2 className="text-lg font-semibold text-foreground">1. What Are Cookies</h2>
          <p>
            Cookies are small text files stored on your device when you visit our website.
            They help us provide a better user experience.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">2. Cookies We Use</h2>
          <p>
            <strong>Essential cookies:</strong> Required for authentication and security
            (session tokens, CSRF protection).
          </p>
          <p>
            <strong>Preference cookies:</strong> Remember your language and theme settings.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">3. Managing Cookies</h2>
          <p>
            You can control cookies through your browser settings. Disabling essential cookies
            may affect the functionality of our platform.
          </p>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-foreground">4. Contact</h2>
          <p>
            For questions about our cookie usage, please contact us at info@glegal.az.
          </p>
        </section>
      </div>
    </div>
  );
}
