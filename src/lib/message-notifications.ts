import "server-only";
import { db } from "./db";
import { siteUrl } from "./http";
export function mailConfigured() {
  return !!(
    process.env.SMTP_HOST &&
    process.env.SMTP_USER &&
    process.env.SMTP_PASSWORD &&
    process.env.NOTIFICATION_FROM
  );
}
async function sendOwnerMail(
  subject: string,
  text: string,
  replyTo?: string,
  messageId?: string,
) {
  const settings = await db.contentEntry.findFirst({
    where: { kind: "settings", status: "published" },
  });
  if (
    !(settings?.data as { emailNotifications?: boolean })?.emailNotifications ||
    !mailConfigured()
  )
    return false;
  const contact = await db.contentEntry.findFirst({
    where: { kind: "contact", status: "published" },
  });
  const to =
    process.env.NOTIFICATION_TO || (contact?.data as { email?: string })?.email;
  if (!to) return false;
  const port = Number(process.env.SMTP_PORT || 465);
  if (![465, 587].includes(port)) throw Error("SMTP_PORT must be 465 or 587");
  const { default: nodemailer } = await import("nodemailer");
  const transport = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    requireTLS: true,
    auth: {
      user: process.env.SMTP_USER,
      pass:
        process.env.SMTP_HOST === "smtp.gmail.com"
          ? process.env.SMTP_PASSWORD?.replace(/\s/g, "")
          : process.env.SMTP_PASSWORD,
    },
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
    disableFileAccess: true,
    disableUrlAccess: true,
    logger: false,
    debug: false,
  });
  try {
    const info = await transport.sendMail({
      from: process.env.NOTIFICATION_FROM,
      to,
      replyTo: replyTo || undefined,
      subject,
      text,
      messageId,
    });
    if (!info.accepted?.length) throw Error("Email was not accepted");
    return true;
  } finally {
    transport.close();
  }
}
export async function notifySubmission(id: string) {
  const claim = await db.contactSubmission.updateMany({
    where: {
      id,
      OR: [
        { notificationStatus: { in: ["pending", "failed", "not_configured"] } },
        { notificationStatus: null },
        { notificationStatus: { isSet: false } },
        {
          notificationStatus: "sending",
          notificationAttemptAt: { lt: new Date(Date.now() - 5 * 60 * 1000) },
        },
      ],
    },
    data: { notificationStatus: "sending", notificationAttemptAt: new Date() },
  });
  if (!claim.count) return;
  const m = await db.contactSubmission.findUniqueOrThrow({ where: { id } });
  try {
    const text = [
      `New ${m.kind || "contact"} message`,
      m.subject,
      `From: ${m.name || "Anonymous"}${m.email ? ` <${m.email}>` : ""}`,
      m.category,
      m.projectType && `Project: ${m.projectType}`,
      m.budget && `Budget: ${m.budget}`,
      m.timeline && `Timeline: ${m.timeline}`,
      m.preferredTime &&
        `Requested time: ${m.preferredTime} (${m.timeZone}) — not confirmed`,
      "",
      m.message,
      "",
      `Manage in your inbox: ${siteUrl()}/admin/inbox`,
    ]
      .filter((v) => v !== null && v !== undefined)
      .join("\n");
    const accepted = await sendOwnerMail(
      `Portfolio: new ${m.kind || "contact"} message`,
      text,
      m.email,
      `<portfolio-${m.id}@${new URL(siteUrl()).hostname}>`,
    );
    await db.contactSubmission.update({
      where: { id },
      data: {
        notificationStatus: accepted ? "accepted" : "not_configured",
        notificationError: null,
        ...(accepted ? { notifiedAt: new Date() } : {}),
      },
    });
  } catch {
    await db.contactSubmission.update({
      where: { id },
      data: {
        notificationStatus: "failed",
        notificationError:
          "Provider did not confirm acceptance. Check SMTP configuration or retry from the inbox.",
      },
    });
  }
}
export async function sendDueReminders() {
  if (!mailConfigured()) return { sent: 0, configured: false };
  const due = await db.contactSubmission.findMany({
    where: {
      status: { not: "archived" },
      followUpAt: { lte: new Date() },
      OR: [{ reminderSentAt: null }, { reminderSentAt: { isSet: false } }],
    },
    orderBy: { followUpAt: "asc" },
    take: 20,
  });
  if (!due.length) return { sent: 0, configured: true };
  const accepted = await sendOwnerMail(
    "Portfolio: follow-ups due",
    due
      .map(
        (m) =>
          `${m.subject} — ${m.name || "Anonymous"}\nDue: ${m.followUpAt?.toISOString()}\n${siteUrl()}/admin/inbox`,
      )
      .join("\n\n"),
  );
  if (accepted)
    await db.contactSubmission.updateMany({
      where: { id: { in: due.map((m) => m.id) } },
      data: { reminderSentAt: new Date() },
    });
  return { sent: accepted ? due.length : 0, configured: accepted };
}
