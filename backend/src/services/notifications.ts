import nodemailer from "nodemailer";
import { env } from "../config/env";

interface OrderNotificationData {
  orderCode: string;
  customerName: string;
  phone: string;
  email: string;
  neededDate: string;
  deliveryType: "pickup" | "delivery";
  deliveryAddress: string;
  note: string;
  items: { name: string; qty: number; price: number }[];
  total: number;
}

interface EnrollmentNotificationData {
  programTitle: string;
  fullName: string;
  phone: string;
  email: string;
  preferredStart: string;
  experienceLevel: string;
  note: string;
}

interface EmailPayload {
  to: string;
  subject: string;
  text: string;
  replyTo?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function formatNaira(n: number): string {
  return n > 0 ? `₦${n.toLocaleString("en-NG")}` : "Price on request";
}

  function parseSender(raw: string): { name: string; email: string } {
    const match = raw.match(/^(.*?)\s*<([^>]+)>$/);
    if (match) {
      return {
        name: match[1].replace(/^["']|["']$/g, "").trim() || "RV Cakes & Pastries",
        email: match[2].trim(),
      };
    }
    return { name: "RV Cakes & Pastries", email: raw.trim() };
  }

  function createSmtpMailer() {
    if (!env.smtpHost || !env.smtpUser || !env.smtpPass) return null;
    return nodemailer.createTransport({
      host: env.smtpHost,
      port: env.smtpPort,
      secure: env.smtpSecure,
      auth: {
        user: env.smtpUser,
        pass: env.smtpPass,
      },
    });
  }

  async function sendEmail(payload: EmailPayload): Promise<void> {
    if (!env.notifyEmailFrom) {
      console.info("[Email] Skipped (NOTIFY_EMAIL_FROM not configured).");
      return;
    }

    // Prefer Brevo Transactional Email API when BREVO_API_KEY is configured
    if (env.brevoApiKey) {
      const sender = parseSender(env.notifyEmailFrom);
      const body: Record<string, unknown> = {
        sender,
        to: [{ email: payload.to }],
        subject: payload.subject,
        textContent: payload.text,
      };
      if (payload.replyTo) {
        body.replyTo = { email: payload.replyTo };
      }

      const res = await fetch("https://api.brevo.com/v3/smtp/email", {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          "api-key": env.brevoApiKey,
        },
        body: JSON.stringify(body),
      });

      if (!res.ok) {
        const errText = await res.text().catch(() => "");
        throw new Error(`Brevo API ${res.status}: ${errText}`);
      }
      return;
    }

    // Fallback to SMTP (e.g., Brevo SMTP relay smtp-relay.brevo.com)
    const mailer = createSmtpMailer();
    if (!mailer) {
      console.info("[Email] Skipped (BREVO_API_KEY and SMTP settings not configured).");
      return;
    }

    await mailer.sendMail({
      from: env.notifyEmailFrom,
      to: payload.to,
      replyTo: payload.replyTo,
      subject: payload.subject,
      text: payload.text,
    });
  }

  async function sendTelegram(htmlText: string): Promise<void> {
    if (!env.telegramBotToken || !env.telegramChatId) {
      console.info("[Telegram] Skipped (TELEGRAM_BOT_TOKEN or TELEGRAM_CHAT_ID not configured).");
      return;
    }
    const url = `https://api.telegram.org/bot${env.telegramBotToken}/sendMessage`;
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: env.telegramChatId,
        text: htmlText,
        parse_mode: "HTML",
        disable_web_page_preview: true,
      }),
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      throw new Error(`Telegram API ${res.status}: ${body}`);
    }
  }

  export async function notifyNewOrder(order: OrderNotificationData): Promise<void> {
    const itemLines = order.items
      .map((i) => `• ${i.qty} × ${i.name} (${formatNaira(i.price * i.qty)})`)
      .join("\n");

    const telegramText = [
      `<b>🎂 New Order: ${escapeHtml(order.orderCode)}</b>`,
      `<b>Customer:</b> ${escapeHtml(order.customerName)}`,
      `<b>Phone:</b> ${escapeHtml(order.phone)}`,
      order.email ? `<b>Email:</b> ${escapeHtml(order.email)}` : "",
      `<b>Needed:</b> ${escapeHtml(order.neededDate)} (${escapeHtml(order.deliveryType)})`,
      order.deliveryAddress ? `<b>Address:</b> ${escapeHtml(order.deliveryAddress)}` : "",
      `\n<b>Items:</b>\n${escapeHtml(itemLines)}`,
      `\n<b>Total:</b> ${escapeHtml(formatNaira(order.total))}`,
      order.note ? `<b>Note:</b> ${escapeHtml(order.note)}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const tasks: Promise<unknown>[] = [sendTelegram(telegramText)];

      if (env.notifyEmailTo) {
        tasks.push(
            sendEmail({
              to: env.notifyEmailTo,
            replyTo: order.email || undefined,
            subject: `New Order ${order.orderCode} — ${order.customerName}`,
            text: [
              `New order received: ${order.orderCode}`,
              `Customer: ${order.customerName} (${order.phone})`,
              `Email: ${order.email || "N/A"}`,
              `Needed date: ${order.neededDate} (${order.deliveryType})`,
              order.deliveryAddress ? `Address: ${order.deliveryAddress}` : "",
              "",
              "Items:",
              itemLines,
              "",
              `Total: ${formatNaira(order.total)}`,
              order.note ? `Note: ${order.note}` : "",
            ]
              .filter(Boolean)
              .join("\n"),
          })
        );
      }

      if (order.email) {
        tasks.push(
          sendEmail({
            to: order.email,
            subject: `RV Cakes & Pastries — Order ${order.orderCode} Received`,
            text: [
              `Hello ${order.customerName},`,
              "",
              `Thank you for your order with RV Cakes & Pastries!`,
              `Your order code is: ${order.orderCode}`,
              `Needed date: ${order.neededDate} (${order.deliveryType})`,
              "",
              "Items:",
              itemLines,
              "",
              `Total: ${formatNaira(order.total)}`,
              "",
              "You can track your order progress anytime using your order code and phone number on our website.",
            ].join("\n"),
          })
        );
      }

      const results = await Promise.allSettled(tasks);
      for (const r of results) {
        if (r.status === "rejected") {
          console.error("[Notification error - order]", r.reason);
        }
      }
    }

    export async function notifyNewEnrollment(enr: EnrollmentNotificationData): Promise<void> {
      const telegramText = [
        `<b>🎓 New Academy Application</b>`,
        `<b>Program:</b> ${escapeHtml(enr.programTitle)}`,
        `<b>Applicant:</b> ${escapeHtml(enr.fullName)}`,
        `<b>Phone:</b> ${escapeHtml(enr.phone)}`,
        `<b>Email:</b> ${escapeHtml(enr.email)}`,
        enr.preferredStart ? `<b>Preferred Start:</b> ${escapeHtml(enr.preferredStart)}` : "",
        enr.experienceLevel ? `<b>Experience:</b> ${escapeHtml(enr.experienceLevel)}` : "",
        enr.note ? `<b>Notes:</b> ${escapeHtml(enr.note)}` : "",
      ]
        .filter(Boolean)
        .join("\n");

      const tasks: Promise<unknown>[] = [sendTelegram(telegramText)];

        if (env.notifyEmailTo) {
          tasks.push(
              sendEmail({
                to: env.notifyEmailTo,
              replyTo: enr.email,
              subject: `New Academy Application — ${enr.fullName} (${enr.programTitle})`,
              text: [
                `New RV Academy application`,
                `Program: ${enr.programTitle}`,
                `Applicant: ${enr.fullName}`,
                `Phone: ${enr.phone}`,
                `Email: ${enr.email}`,
                `Preferred Start: ${enr.preferredStart || "Not specified"}`,
                `Experience: ${enr.experienceLevel || "Not specified"}`,
                enr.note ? `Notes: ${enr.note}` : "",
              ]
                .filter(Boolean)
                .join("\n"),
            })
          );
        }

        if (enr.email) {
          tasks.push(
            sendEmail({
              to: enr.email,
              subject: `RV Baking Academy — Application Received (${enr.programTitle})`,
              text: [
                `Hello ${enr.fullName},`,
                "",
                `Thank you for applying to RV Baking & Pastry Academy for: ${enr.programTitle}.`,
                `Our training coordinator has received your application and will contact you shortly.`,
              ].join("\n"),
            })
          );
        }

        const results = await Promise.allSettled(tasks);
        for (const r of results) {
          if (r.status === "rejected") {
            console.error("[Notification error - enrollment]", r.reason);
          }
        }
      }
