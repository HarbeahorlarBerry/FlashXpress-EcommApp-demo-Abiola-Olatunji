// utils/sendEmail.js
import nodemailer from "nodemailer";
import crypto from "crypto";

// ======================
// SEND EMAIL
// ======================
export const sendMail = async ({ mailFrom, mailTo, subject, body }) => {
  try {
    const sender = mailFrom || process.env.EMAIL_FROM || process.env.EMAIL_USER;

    // Prefer HTTPS API on cloud hosts (such as Render) when RESEND_API_KEY is set
    if (process.env.RESEND_API_KEY) {
      const response = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: sender,
          to: [mailTo],
          subject,
          html: body,
        }),
        signal: AbortSignal.timeout(10000),
      });

      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        throw new Error(data.message || `Resend API error (${response.status})`);
      }

      return data;
    }

    const port = Number(process.env.EMAIL_PORT) || 465;
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port,
      secure: port === 465,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
      connectionTimeout: 10000,
      greetingTimeout: 10000,
      socketTimeout: 15000,
    });

    const info = await transporter.sendMail({
      from: sender,
      to: mailTo,
      subject,
      html: body,
    });

    return info;
  } catch (error) {
    console.error("Email error:", error.message);
    throw error;
  }
};

// ======================
// GENERATE OTP
// ======================
export const generateOTP = () => {
  return {
    otp: Math.floor(100000 + Math.random() * 900000).toString(),
    otpExpires: new Date(Date.now() + 20 * 60 * 1000),
    token: crypto.randomBytes(32).toString("hex"),
  };
};