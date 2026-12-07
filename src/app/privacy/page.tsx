import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = pageMetadata({
  path: "/privacy",
  title: "Privacy Policy",
  description:
    "What personal data Verve Run Club collects, why, who it is shared with, and how to exercise your rights under India's DPDP Act, 2023.",
  image: null,
});

export default function PrivacyPage() {
  return (
    <LegalPage
      title="Privacy Policy"
      intro={`${LEGAL.name} (“Verve”, “we”, “us”) is a running community based in ${LEGAL.location}. This policy explains what personal data we collect, why, and the choices you have. It is written to follow India's Digital Personal Data Protection Act, 2023 (DPDP Act). We are the “Data Fiduciary” for the data described here.`}
    >
      <section>
        <h2>1. What we collect</h2>
        <p>We only collect what we need to run the club and its events.</p>
        <ul className="mt-2">
          <li>
            <strong>Account:</strong> your full name, email address and a
            password (stored hashed by our authentication provider; we never see
            it). If you use Google Sign-In, Google shares your name, email
            address and profile picture with us.
          </li>
          <li>
            <strong>Profile photo (optional):</strong> a picture you choose to
            upload.
          </li>
          <li>
            <strong>Event registration:</strong> the run you register for, your
            bib number, the distance you pick, payment status, payment
            reference IDs, and your check-in, start and finish times.
          </li>
          <li>
            <strong>Progress screenshots (optional):</strong> images and notes
            you upload for the team to verify your running stats.
          </li>
          <li>
            <strong>Comments:</strong> anything you post in community comments.
          </li>
          <li>
            <strong>Technical data:</strong> IP address, browser and device
            details and error logs, collected automatically by our hosting and
            database providers for security and reliability.
          </li>
        </ul>
        <p className="mt-3">
          <strong>Payments:</strong> card, UPI and bank details are entered on
          Razorpay&apos;s checkout and are never collected or stored by us. We
          only receive an order ID, payment ID and success or failure status.
        </p>
        <p className="mt-3">
          We do not use analytics, advertising or tracking tools, and we do not
          collect your phone number, address, date of birth, precise location or
          health records.
        </p>
      </section>

      <section>
        <h2>2. Why we use it</h2>
        <ul>
          <li>To create and secure your account and sign you in.</li>
          <li>
            To register you for runs, issue your ticket and bib, run check-in
            and timing, and publish results.
          </li>
          <li>
            To take payments, confirm them, and resolve payment issues or
            refunds.
          </li>
          <li>
            To send transactional emails such as registration confirmations and
            race-day updates. We do not send marketing emails without your
            separate opt-in.
          </li>
          <li>To verify progress submissions and show your stats and streaks.</li>
          <li>
            To keep the site safe, prevent misuse, and comply with legal
            obligations.
          </li>
        </ul>
        <p className="mt-3">
          We process your data on the basis of your consent, which you give when
          you create an account, register for a run or upload something, and for
          certain legitimate uses the DPDP Act permits (such as fulfilling a
          registration you asked for, or complying with the law). You can
          withdraw consent at any time (see section 7).
        </p>
      </section>

      <section>
        <h2>3. What is public</h2>
        <p>
          Your <strong>name and profile photo</strong> can be seen by anyone
          visiting the site. If you check in to a run, your name, photo,
          distance and finish time can appear on public leaderboards and
          results. Comments you post are visible to other users. Your email
          address, payment details and screenshots are <strong>not</strong>{" "}
          public; they are visible only to you and Verve admins.
        </p>
      </section>

      <section>
        <h2>4. Who we share it with</h2>
        <p>
          We do not sell your data. We use these service providers (data
          processors) only to run the site:
        </p>
        <ul className="mt-2">
          <li>
            <strong>Supabase</strong>: database, sign-in and file storage
            (servers in Tokyo, Japan).
          </li>
          <li>
            <strong>Vercel</strong>: website hosting.
          </li>
          <li>
            <strong>Razorpay</strong>: payment processing.
          </li>
          <li>
            <strong>Resend</strong>: sending transactional email.
          </li>
          <li>
            <strong>Google</strong>: optional Google Sign-In.
          </li>
        </ul>
        <p className="mt-3">
          Some of these providers store or process data outside India. We may
          also disclose data if the law or a court requires it.
        </p>
      </section>

      <section>
        <h2>5. Cookies</h2>
        <p>
          We use only the cookies needed to keep you signed in. See our{" "}
          <Link href="/cookies">Cookie Policy</Link>.
        </p>
      </section>

      <section>
        <h2>6. How long we keep it</h2>
        <p>
          We keep account and registration data while your account is active.
          You can delete your account yourself at any time from the bottom of
          your Profile page, or by emailing us. Deletion permanently erases your
          profile, photo, registrations, results, screenshots and comments from
          our systems. Payment records are held by our payment processor
          (Razorpay) for as long as Indian law requires, and are not affected by
          deleting your account here.
        </p>
      </section>

      <section>
        <h2>7. Your rights</h2>
        <p>Under the DPDP Act you can:</p>
        <ul className="mt-2">
          <li>ask for a summary of the personal data we hold about you;</li>
          <li>ask us to correct or update inaccurate data;</li>
          <li>ask us to erase your data and delete your account;</li>
          <li>withdraw your consent at any time;</li>
          <li>
            nominate someone to exercise these rights if you die or become
            incapacitated;
          </li>
          <li>
            raise a grievance with us and, if unresolved, complain to the Data
            Protection Board of India.
          </li>
        </ul>
        <p className="mt-3">
          Email <a href={`mailto:${LEGAL.contactEmail}`}>{LEGAL.contactEmail}</a>{" "}
          from the address on your account. We will respond within 30 days.
          Withdrawing consent may mean we can no longer provide your account or
          registrations.
        </p>
      </section>

      <section>
        <h2>8. Children</h2>
        <p>
          Verve is for people aged 18 and over. We do not knowingly collect
          personal data of anyone under 18. If you believe a child has signed
          up, email us and we will delete the account.
        </p>
      </section>

      <section>
        <h2>9. Security and breaches</h2>
        <p>
          Data is encrypted in transit, access to admin tools is restricted, and
          the database enforces row-level access rules. No system is perfectly
          secure. If a breach affects your data, we will notify you and the Data
          Protection Board of India as the law requires.
        </p>
      </section>

      <section>
        <h2>10. Grievance Officer</h2>
        <p>
          <strong>{LEGAL.officerName}</strong>, {LEGAL.officerTitle},{" "}
          {LEGAL.name}, {LEGAL.location}.
          <br />
          Email: <a href={`mailto:${LEGAL.officerEmail}`}>{LEGAL.officerEmail}</a>
        </p>
      </section>

      <section>
        <h2>11. Changes</h2>
        <p>
          If we change this policy in a material way we will update the date
          above and, where needed, ask for your consent again.
        </p>
      </section>
    </LegalPage>
  );
}
