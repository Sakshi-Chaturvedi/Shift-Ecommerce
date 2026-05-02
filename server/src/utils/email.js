import { Resend } from "resend";
import dotenv from "dotenv";
dotenv.config();

const resend = new Resend(process.env.RESEND_API_KEY);

export const sendCashbackEmail = async (email, name, amount, upiId) => {
    try {
        const data = await resend.emails.send({
            from: "Acme <onboarding@resend.dev>", // Replace with your verified Resend domain if available
            to: [email],
            subject: "🎉 Cashback Approved!",
            html: `
                <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
                    <h2>Hi ${name},</h2>
                    <p>Great news! Your video review has been <strong>approved</strong>.</p>
                    <p>We are processing your cashback of <strong>₹${amount}</strong> to your UPI ID: <strong>${upiId}</strong>.</p>
                    <p>Thank you for sharing your experience with us!</p>
                    <br/>
                    <p>Best regards,</p>
                    <p>The Team</p>
                </div>
            `,
        });
        return data;
    } catch (error) {
        console.error("Error sending email:", error);
        throw error;
    }
};
