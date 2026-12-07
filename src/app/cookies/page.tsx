import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = pageMetadata({
  path: "/cookies",
  title: "Cookie Policy",
  description:
    "The few cookies Verve Run Club uses, and why no cookie banner is needed.",
  image: null,
});

export default function CookiesPage() {
  return (
    <LegalPage
      title="Cookie Policy"
      intro="Cookies are small files a site stores in your browser. We keep this to the minimum needed to make the site work."
    >
      <section>
        <h2>What we use</h2>
        <ul>
          <li>
            <strong>Sign-in session (essential):</strong> set by our
            authentication provider (Supabase) when you sign in, so you stay
            logged in as you move between pages. It is removed when you sign out
            or it expires.
          </li>
          <li>
            <strong>Google Sign-In (essential, only on the sign-in page):</strong>{" "}
            if you choose to sign in with Google, Google loads its own script
            and may set cookies to complete that login.
          </li>
          <li>
            <strong>Razorpay checkout (essential, only when paying):</strong>{" "}
            Razorpay may set cookies to process the payment and prevent fraud.
          </li>
        </ul>
      </section>

      <section>
        <h2>What we do not use</h2>
        <p>
          No analytics, advertising, retargeting or social-media tracking
          cookies. We do not build profiles of you across websites.
        </p>
      </section>

      <section>
        <h2>Why there is no cookie banner</h2>
        <p>
          Because we only use cookies that are strictly necessary to provide the
          service you ask for, we do not ask you to accept cookies. If we ever
          add analytics or marketing cookies, we will add a choice to accept or
          reject them first, and update this page.
        </p>
      </section>

      <section>
        <h2>Your control</h2>
        <p>
          You can block or delete cookies in your browser settings, but signing
          in will not work without the session cookie. More about how we handle
          personal data is in our <Link href="/privacy">Privacy Policy</Link>.
          Questions:{" "}
          <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>.
        </p>
      </section>
    </LegalPage>
  );
}
