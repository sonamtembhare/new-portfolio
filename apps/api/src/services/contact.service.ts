import nodemailer, { type Transporter } from "nodemailer";
import { env, isMailConfigured } from "../config/env";
import { getContactInfo } from "../models/contact.model";
import { getPortfolio } from "../models/portfolio.model";

export const getContactService = async () => {
    return await getContactInfo();
};

export class MailNotConfiguredError extends Error {
    constructor() {
        super("Email service is not configured");
        this.name = "MailNotConfiguredError";
    }
}

type ContactReplyEmail = {
    to: string;
    recipientName: string;
    originalSubject: string | null;
    originalMessage: string;
    replyMessage: string;
};

function escapeHtml(value: string) {
    return value
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#39;");
}

let transporter: Transporter | null = null;

function getTransporter() {
    if (!isMailConfigured) {
        throw new MailNotConfiguredError();
    }

    if (!transporter) {
        const port = env.SMTP_PORT || 587;
        transporter = nodemailer.createTransport({
            host: env.SMTP_HOST,
            port,
            secure: port === 465,
            auth: {
                user: env.SMTP_USER,
                pass: env.SMTP_PASS,
            },
        });
    }

    return transporter;
}

export async function sendContactReply({
    to,
    recipientName,
    originalSubject,
    originalMessage,
    replyMessage,
}: ContactReplyEmail) {
    const transport = getTransporter();
    const fromAddress = env.SMTP_FROM || env.SMTP_USER;
    const profileRows = await getPortfolio();
    const profile = Array.isArray(profileRows) ? profileRows[0] : profileRows;
    const senderName = profile?.name?.trim() || "Portfolio Admin";
    const senderTitle = profile?.title?.trim() || "Portfolio Owner";
    const from = `"${senderName}" <${fromAddress}>`;
    const originalSubjectText = originalSubject?.trim() || "";
    const subject = `Re: ${originalSubjectText || "Your message"}`;

    const textLines = [
        `Hi ${recipientName},`,
        "",
        replyMessage,
        "",
        "Best regards,",
        senderName,
        senderTitle,
        "",
        "----- Original Message -----",
    ];

    if (originalSubjectText) {
        textLines.push(`Subject: ${originalSubjectText}`);
    }

    textLines.push(originalMessage);
    const text = textLines.join("\n");

    const html = `
        <div style="font-family: Arial, Helvetica, sans-serif; color: #1f2937; line-height: 1.6;">
            <p>Hi ${escapeHtml(recipientName)},</p>
            <div style="white-space: pre-wrap;">${escapeHtml(replyMessage)}</div>
            <p style="margin-top: 24px;">
                Best regards,<br />
                <strong>${escapeHtml(senderName)}</strong><br />
                ${escapeHtml(senderTitle)}
            </p>
            <hr style="border: none; border-top: 1px solid #e5e7eb; margin: 24px 0;" />
            <p style="font-size: 13px; color: #6b7280; margin: 0 0 8px;">
                ----- Original Message -----
            </p>
            ${
                originalSubjectText
                    ? `<p style="font-size: 13px; color: #6b7280; margin: 0 0 8px;"><strong>Subject:</strong> ${escapeHtml(originalSubjectText)}</p>`
                    : ""
            }
            <blockquote style="margin: 0; padding-left: 14px; border-left: 3px solid #e5e7eb; color: #4b5563; white-space: pre-wrap;">${escapeHtml(originalMessage)}</blockquote>
        </div>
    `;

    return await transport.sendMail({
        from,
        to,
        replyTo: fromAddress,
        subject,
        text,
        html,
    });
}