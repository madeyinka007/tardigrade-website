// Enquiry notification (research.md R7): SES in cloud, SMTP (Mailpit) locally, or console log.
// Plain-text body with every field, Africa/Lagos time and the enquiry id; no personal data in logs.
import { serviceLabel, FIELD_LABELS, FIELD_ORDER, type EnquiryInput } from "./schema";

export type Notification = { to: string; replyTo: string; subject: string; text: string };

export function buildNotification(e: EnquiryInput & { id: string; submittedAt: Date }, to: string): Notification {
  const lines = FIELD_ORDER.filter((f) => f !== "consent").map((f) => {
    const v = f === "serviceOfInterest" ? serviceLabel(e[f]) : (e[f] as string | undefined);
    return `${FIELD_LABELS[f]}: ${v && String(v).trim() ? v : "—"}`;
  });
  const when = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeStyle: "short", timeZone: "Africa/Lagos" }).format(e.submittedAt);
  return {
    to,
    replyTo: e.email,
    subject: `New enquiry: ${serviceLabel(e.serviceOfInterest)} – ${e.fullName}`,
    text: [
      "A new enquiry was submitted on the website.",
      "",
      ...lines,
      "",
      `Privacy Policy consent: given`,
      `Submitted: ${when} (Lagos time)`,
      `Enquiry id: ${e.id}`,
      "",
      "Reply to this email to respond to the enquirer.",
    ].join("\n"),
  };
}

export type Mailer = (n: Notification) => Promise<void>;

export function defaultMailer(): Mailer {
  const transport = process.env.MAIL_TRANSPORT ?? "log";
  const from = process.env.MAIL_FROM ?? "Tardigrade Website <no-reply@example.com>";
  if (transport === "ses") {
    return async (n) => {
      const { SESClient, SendEmailCommand } = await import("@aws-sdk/client-ses");
      const ses = new SESClient({ region: process.env.AWS_REGION });
      await ses.send(
        new SendEmailCommand({
          Source: from,
          Destination: { ToAddresses: [n.to] },
          ReplyToAddresses: [n.replyTo],
          Message: { Subject: { Data: n.subject, Charset: "UTF-8" }, Body: { Text: { Data: n.text, Charset: "UTF-8" } } },
        }),
      );
    };
  }
  if (transport.startsWith("smtp://")) {
    return async (n) => {
      const nodemailer = await import("nodemailer");
      const t = nodemailer.createTransport(transport);
      await t.sendMail({ from, to: n.to, replyTo: n.replyTo, subject: n.subject, text: n.text });
    };
  }
  return async (n) => {
    console.info(`[notify] would send "${n.subject.replace(/–.*/, "– …")}" (MAIL_TRANSPORT=log)`);
  };
}
