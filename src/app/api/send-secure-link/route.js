import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request) {
  try {
    const { toEmail, secureLink, message, expiryHours } = await request.json();

    // Configure your email provider credentials using environment variables
    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_SERVER_HOST, 
      port: Number(process.env.EMAIL_SERVER_PORT),
      auth: {
        user: process.env.EMAIL_SERVER_USER,
        pass: process.env.EMAIL_SERVER_PASSWORD,
      },
    });

    const mailOptions = {
      from: '"Secure Portal" <noreply@yourdomain.com>',
      to: toEmail,
      subject: '🔒 Secure Expiring Access Link Received',
      text: `${message}\n\nAccess Link: ${secureLink}\n\nNote: This link will expire in ${expiryHours} hours and requires login configuration authentication.`,
      html: `
        <div style="font-family: serif; background-color: #f5f0e6; padding: 40px; color: #000000;">
          <div style="background-color: #FFFDD0; padding: 30px; border: 1px solid rgba(0,0,0,0.1); max-width: 500px; margin: 0 auto; border-radius: 8px;">
            <h2 style="color: #123d2b; margin-bottom: 20px;">Secure Workspace Entry Granted</h2>
            <p style="font-size: 14px; line-height: 1.6; color: #333333;">${message}</p>
            
            <div style="margin: 30px 0; text-align: center;">
              <a href="${secureLink}" style="background-color: #000000; color: #FFFDD0; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; text-transform: uppercase; letter-spacing: 1px; font-size: 12px; display: inline-block;">
                Verify Identity & Enter Portal
              </a>
            </div>
            
            <hr style="border: 0; border-top: 1px solid rgba(0,0,0,0.1); margin-top: 30px;" />
            <p style="font-size: 11px; color: #666666; font-style: italic;">
              Security Notice: This pathway is only accessible to ${toEmail}. This authorization window terminates automatically in ${expiryHours} hours.
            </p>
          </div>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}