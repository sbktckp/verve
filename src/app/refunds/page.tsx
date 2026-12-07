import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import LegalPage from "@/components/legal/LegalPage";
import { LEGAL } from "@/lib/legal";

export const metadata: Metadata = pageMetadata({
  path: "/refunds",
  title: "Refund Policy",
  description:
    "When Verve Run Club events can be refunded, transferred or cancelled.",
  image: null,
});

export default function RefundsPage() {
  return (
    <LegalPage
      title="Refund Policy"
      intro="Read this before you pay for a run. It applies to every paid registration on this site."
    >
      <section>
        <h2>1. Registration fees are non-refundable</h2>
        <p>
          Once you register and pay for a run, the fee is non-refundable,
          including if you cannot attend, are injured, or change your mind. Your
          fee covers costs we commit to when you sign up.
        </p>
      </section>

      <section>
        <h2>2. You can transfer your spot</h2>
        <p>
          If you cannot attend, you may ask us to transfer your registration to
          another person. Email{" "}
          <a href={`mailto:${LEGAL.officerEmail}`}>{LEGAL.officerEmail}</a> at
          least 24 hours before the start with your bib number and the new
          runner&apos;s name and email. We will confirm the transfer by email.
          The new runner must accept our <Link href="/terms">Terms</Link>.
        </p>
      </section>

      <section>
        <h2>3. Free runs</h2>
        <p>
          Free RSVPs can be cancelled any time by email so your spot can go to
          someone else.
        </p>
      </section>

      <section>
        <h2>4. If we cancel or change the event</h2>
        <ul>
          <li>
            <strong>We cancel:</strong> you get a full refund of the fee paid.
          </li>
          <li>
            <strong>We postpone or reschedule:</strong> your registration stays
            valid for the new date. If you cannot make it, tell us within 7 days
            of the announcement and we will refund you in full.
          </li>
          <li>
            <strong>Minor changes:</strong> {LEGAL.name} has full authority to
            change minor run details, such as timings, route, meeting point,
            format, activities, prizes, perks or giveaways. If the run still goes ahead, no refund is
            due.
          </li>
          <li>
            <strong>Weather or safety:</strong> we may delay, shorten or modify
            a run for safety. If the run still goes ahead, no refund is due.
          </li>
        </ul>
      </section>

      <section>
        <h2>5. Payment problems</h2>
        <p>
          If money left your account but you got no ticket, or you were charged
          twice, email us with your payment reference. After we verify it, we
          will either issue your ticket or refund the amount.
        </p>
      </section>

      <section>
        <h2>6. How refunds are paid</h2>
        <p>
          Approved refunds go back to the original payment method within 5 to 7
          working days. Your bank may take a little longer to show it.
        </p>
      </section>

      <section>
        <h2>7. Contact</h2>
        <p>
          <a href={`mailto:${LEGAL.officerEmail}`}>{LEGAL.officerEmail}</a>.
          Please put your registered email and bib number in the message.
        </p>
      </section>
    </LegalPage>
  );
}
