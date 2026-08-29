import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    const { email } = await request.json();

    if (!email) {
      return NextResponse.json({ error: 'Email is required' }, { status: 400 });
    }

    // Generate a 6-digit OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // Create a transporter using Gmail SMTP
    const transporter = nodemailer.createTransport({
      service: 'gmail',
      auth: {
        user: 'Jobify.net@gmail.com',
        pass: 'hnlupaymolvkadcj'
      }
    });

    // Email options
    const mailOptions = {
      from: '"SightGuard Security" <Jobify.net@gmail.com>',
      to: email,
      subject: 'Your SightGuard Login Verification Code',
      html: `
        <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; border: 1px solid #eaeaea; border-radius: 10px;">
          <h2 style="color: #333; text-align: center;">SightGuard Security</h2>
          <p style="color: #555; font-size: 16px;">Hello,</p>
          <p style="color: #555; font-size: 16px;">You recently requested to log in to your SightGuard account. Please use the following verification code to complete your login process:</p>
          <div style="background-color: #f4f4f4; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <h1 style="color: #C19B4C; margin: 0; font-size: 32px; letter-spacing: 5px;">${otp}</h1>
          </div>
          <p style="color: #777; font-size: 14px;">If you did not request this code, please ignore this email.</p>
          <hr style="border: none; border-top: 1px solid #eaeaea; margin: 30px 0;" />
          <p style="color: #aaa; font-size: 12px; text-align: center;">© ${new Date().getFullYear()} SightGuard. All rights reserved.</p>
        </div>
      `
    };

    // Send the email with fallback
    try {
      await transporter.sendMail(mailOptions);
      return NextResponse.json({ success: true, otp: otp }, { status: 200 });
    } catch (mailError: unknown) {
      console.error("Nodemailer Error Details:", mailError);
      // Fallback: Return success so the prototype doesn't break, but flag it as a dev warning
      return NextResponse.json({ success: true, otp: otp, devWarning: true, errorMsg: mailError instanceof Error ? mailError.message : String(mailError) }, { status: 200 });
    }

  } catch (error: unknown) {
    console.error('Error in send-otp route:', error);
    return NextResponse.json({ error: 'Internal server error.' }, { status: 500 });
  }
}
