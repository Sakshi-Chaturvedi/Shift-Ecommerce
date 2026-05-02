import { Resend } from "resend";
import dotenv from "dotenv";

dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

// Safe default for testing
const FROM_EMAIL = process.env.FROM_EMAIL || "Shift <onboarding@resend.dev>";

export const sendSubscriptionEmail = async (email) => {
  try {
    if (!email) {
      throw new Error("Recipient email is required");
    }

    if (!process.env.RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is missing in environment variables");
    }

    console.log("📩 Sending subscription email to:", email);
    console.log("📨 From email:", FROM_EMAIL);

    const response = await resend.emails.send({
      from: FROM_EMAIL,
      to: [email],
      subject: "Welcome to Shift",
      html: `
        <div style="font-family: Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 48px 24px; color: #1a1a1a;">
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="font-size: 20px; letter-spacing: 6px; text-transform: uppercase; font-weight: 400; margin: 0;">
              SHIFT
            </h1>
          </div>

          <div style="border-top: 1px solid #e5e5e5; padding-top: 40px; text-align: center;">
            <h2 style="font-size: 24px; font-weight: 300; margin-bottom: 16px; letter-spacing: 1px;">
              Welcome to The Shift Letter
            </h2>

            <p style="font-size: 14px; line-height: 1.8; color: #666; margin-bottom: 24px;">
              Thank you for subscribing. You'll now receive updates on new arrivals, curated stories, and exclusive drops before anyone else.
            </p>

            <p style="font-size: 14px; line-height: 1.8; color: #666; margin-bottom: 32px;">
              We believe in quality over quantity — expect only what matters.
            </p>

            <a
              href="${process.env.FRONTEND_URL || "https://shift-frontend-rose.vercel.app"}/shop"
              style="display: inline-block; background: #2f3331; color: #fff; padding: 14px 32px; text-decoration: none; font-size: 11px; letter-spacing: 3px; text-transform: uppercase;"
            >
              Explore Collection
            </a>
          </div>

          <div style="border-top: 1px solid #e5e5e5; margin-top: 48px; padding-top: 24px; text-align: center;">
            <p style="font-size: 10px; color: #999; letter-spacing: 2px; text-transform: uppercase;">
              © ${new Date().getFullYear()} Shift. All rights reserved.
            </p>
          </div>
        </div>
      `,
    });

    console.log("✅ Resend success response:", response);

    if (response?.error) {
      console.error("❌ Resend returned an error:", response.error);
      throw new Error(response.error.message || "Failed to send subscription email");
    }

    return {
      success: true,
      message: "Subscription email sent successfully",
      data: response,
    };
  } catch (error) {
    console.error("❌ sendSubscriptionEmail failed:", error);
    throw error;
  }
};

export const sendContactEmail = async ({ name, email, phone, subject, message }) => {
  try {
    if (!name || !email || !message) {
      throw new Error("Missing required contact details");
    }

    if (!process.env.RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is missing in environment variables");
    }

    const RECEIVER_EMAIL = process.env.CONTACT_RECEIVER_EMAIL || "support@shift.com";

    const response = await resend.emails.send({
      from: FROM_EMAIL, // We must send from our verified domain
      to: [RECEIVER_EMAIL],
      subject: `New Contact Request: ${subject || "General Inquiry"}`,
      replyTo: email, // This allows the company to hit 'Reply' directly to the user
      html: `
        <div style="font-family: Helvetica, Arial, sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;">
          <h2 style="color: #1a1a1a; border-bottom: 1px solid #eaeaea; padding-bottom: 12px;">New Contact Form Submission</h2>
          <table style="width: 100%; border-collapse: collapse; margin-top: 24px;">
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #eaeaea; color: #666; width: 120px;"><strong>Name</strong></td>
              <td style="padding: 8px 0; border-bottom: 1px solid #eaeaea; color: #1a1a1a;">${name}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #eaeaea; color: #666;"><strong>Email</strong></td>
              <td style="padding: 8px 0; border-bottom: 1px solid #eaeaea; color: #1a1a1a;"><a href="mailto:${email}">${email}</a></td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #eaeaea; color: #666;"><strong>Phone</strong></td>
              <td style="padding: 8px 0; border-bottom: 1px solid #eaeaea; color: #1a1a1a;">${phone || "Not provided"}</td>
            </tr>
            <tr>
              <td style="padding: 8px 0; border-bottom: 1px solid #eaeaea; color: #666;"><strong>Subject</strong></td>
              <td style="padding: 8px 0; border-bottom: 1px solid #eaeaea; color: #1a1a1a;">${subject || "No subject provided"}</td>
            </tr>
          </table>
          <div style="margin-top: 32px;">
            <p style="color: #666; font-weight: bold; margin-bottom: 8px;">Message:</p>
            <div style="background-color: #f9f9f9; padding: 16px; border-radius: 4px; color: #1a1a1a; white-space: pre-wrap;">${message}</div>
          </div>
          <p style="margin-top: 32px; font-size: 12px; color: #999;">Sent from the Shift Website Contact Form</p>
        </div>
      `,
    });

    if (response?.error) {
      console.error("❌ Resend returned an error:", response.error);
      throw new Error(response.error.message || "Failed to send contact email");
    }

    return { success: true, data: response };
  } catch (error) {
    console.error("❌ sendContactEmail failed:", error);
    throw error;
  }
};

export const sendPasswordResetEmail = async (email, resetUrl) => {
  try {
    if (!email || !resetUrl) {
      throw new Error("Recipient email and reset URL are required");
    }

    if (!process.env.RESEND_API_KEY) {
      throw new Error("RESEND_API_KEY is missing in environment variables");
    }

    console.log("📩 Sending password reset email to:", email);

    const response = await resend.emails.send({
      from: FROM_EMAIL,
      to: [email],
      subject: "Reset Your Password - Shift",
      html: `
        <div style="font-family: Helvetica, Arial, sans-serif; max-width: 560px; margin: 0 auto; padding: 48px 24px; color: #1a1a1a; background-color: #faf9f7;">
          <div style="text-align: center; margin-bottom: 40px;">
            <h1 style="font-size: 20px; letter-spacing: 6px; text-transform: uppercase; font-weight: 400; margin: 0; color: #5f5e5e;">
              SHIFT
            </h1>
          </div>

          <div style="border: 1px solid #e0e3e0; background-color: #ffffff; padding: 40px; text-align: center;">
            <h2 style="font-size: 24px; font-weight: 400; margin-bottom: 24px; letter-spacing: 1px; color: #2f3331;">
              Reset Your Password
            </h2>

            <p style="font-size: 14px; line-height: 1.8; color: #5c605d; margin-bottom: 32px;">
              You recently requested to reset your password for your Shift account. Click the button below to proceed. This link will expire in 30 minutes.
            </p>

            <a
              href="${resetUrl}"
              style="display: inline-block; background: #5f5e5e; color: #faf7f6; padding: 16px 36px; text-decoration: none; font-size: 11px; letter-spacing: 3px; text-transform: uppercase; font-weight: 600; transition: all 0.3s ease;"
            >
              Reset Password
            </a>

            <p style="font-size: 13px; line-height: 1.8; color: #777c79; margin-top: 32px;">
              If you did not request this, please ignore this email or contact support if you have concerns.
            </p>
          </div>

          <div style="margin-top: 48px; padding-top: 24px; text-align: center; border-top: 1px solid #e0e3e0;">
            <p style="font-size: 10px; color: #afb3b0; letter-spacing: 2px; text-transform: uppercase;">
              © ${new Date().getFullYear()} Shift. The Digital Atelier.
            </p>
          </div>
        </div>
      `,
    });

    if (response?.error) {
      console.error("❌ Resend returned an error:", response.error);
      throw new Error(response.error.message || "Failed to send reset email");
    }

    return {
      success: true,
      message: "Password reset email sent successfully",
      data: response,
    };
  } catch (error) {
    console.error("❌ sendPasswordResetEmail failed:", error);
    throw error;
  }
};