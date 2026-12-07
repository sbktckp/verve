import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = pageMetadata({
  path: "/terms",
  title: "Terms & Conditions",
  description:
    "The rules for using the Verve Run Club website and joining our runs, including the participation risk waiver.",
  image: null,
});

export default function TermsPage() {
  return (
    <LegalPage
      title="Terms & Conditions"
      intro={`These terms govern your use of the ${LEGAL.name} website and your participation in our runs and events. By creating an account, registering for a run or using the site, you agree to them.`}
    >
      <section>
        <h2>1. Who can use Verve</h2>
        <p>
          You must be 18 or older. You must give accurate details and keep your
          password safe. You are responsible for what happens under your
          account.
        </p>
      </section>

      <section>
        <h2>2. Participation, health and risk</h2>
        <p>
          Running and related sports (including Volleyball and Kabaddi at some
          events) carry a real risk of injury, illness and, in rare cases,
          death. By registering you confirm that:
        </p>
        <ul className="mt-2">
          <li>you are medically fit to take part and will not run if unwell;</li>
          <li>
            you understand the risks and take part voluntarily and at your own
            risk;
          </li>
          <li>you will follow instructions from Verve team members and marshals;</li>
          <li>
            you are responsible for your own belongings, hydration, and getting
            to and from the venue.
          </li>
        </ul>
        <p className="mt-3">
          To the extent the law allows, you release Verve Run Club and its team
          from claims for loss or injury arising from your participation, except
          where caused by our gross negligence or wilful misconduct. Nothing in
          these terms limits any right you have that cannot lawfully be limited.
        </p>
      </section>

      <section>
        <h2>3. Registration, payment and refunds</h2>
        <p>
          A registration is confirmed when you get your ticket and bib. Paid
          registrations are processed by Razorpay. Fees, refunds, transfers and
          cancellations are covered in our{" "}
          <Link href="/refunds">Refund Policy</Link>, which forms part of these
          terms. Bibs and tickets are personal; do not sell or share them.
        </p>
      </section>

      <section>
        <h2>4. Photos and video at events</h2>
        <p>
          We take photos and video at events and may show them on this website
          and Verve&apos;s social accounts to promote the club. By attending you
          agree to this. If you do not want to appear, tell a team member on the
          day, or email us to have a photo removed.
        </p>
      </section>

      <section>
        <h2>5. Your content</h2>
        <p>
          You own what you upload (profile photos, screenshots, comments). You
          give us a non-exclusive licence to display it on the site for the
          purposes described in our{" "}
          <Link href="/privacy">Privacy Policy</Link>. Only post things you have
          the right to share. Do not post anything unlawful, abusive, hateful,
          sexually explicit, or that infringes someone&apos;s rights or privacy.
          We may remove content and suspend accounts that break these rules.
        </p>
      </section>

      <section>
        <h2>6. Fair use of the site</h2>
        <p>
          Do not attempt to break, overload or scrape the site, access other
          people&apos;s data, or submit false results or screenshots. Timing and
          results are recorded by our team and our decision on them is final,
          subject to correction of genuine errors.
        </p>
      </section>

      <section>
        <h2>7. Our content</h2>
        <p>
          The Verve name, logo, design and original content belong to Verve Run
          Club. Photos of team members and runners appear with their consent. If
          you believe something on the site infringes your rights, email{" "}
          <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a> and
          we will review and act promptly.
        </p>
      </section>

      <section>
        <h2>8. Changes to events and to the site</h2>
        <p>
          We may change, reschedule or cancel events, and update the site, for
          safety, weather, venue or other reasons. Consequences for your payment
          are set out in the <Link href="/refunds">Refund Policy</Link>.
        </p>
        <p className="mt-3">
          {LEGAL.name} has full authority to change minor details of any run at
          any time, such as timings, route, meeting point, format, activities,
          prizes, perks or giveaways, with or without prior notice. We will try to update the run page and
          let registered runners know where we can. Minor changes do not entitle
          you to a refund.
        </p>
      </section>

      <section>
        <h2>9. Disclaimer and liability</h2>
        <p>
          The site is provided “as is”. To the extent the law allows, our total
          liability to you for any claim connected with the site or an event is
          limited to the fee you paid for that event, and we are not liable for
          indirect or consequential loss.
        </p>
      </section>

      <section>
        <h2>10. Governing law</h2>
        <p>
          These terms are governed by the laws of India. Courts at Bhubaneswar,
          Odisha have jurisdiction, subject to any mandatory consumer rights you
          have.
        </p>
      </section>

      <section>
        <h2>11. Contact</h2>
        <p>
          {LEGAL.name}, {LEGAL.location}.{" "}
          <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>.
          Also see our <Link href="/privacy">Privacy Policy</Link> and{" "}
          <Link href="/cookies">Cookie Policy</Link>.
        </p>
      </section>
    </LegalPage>
  );
}
