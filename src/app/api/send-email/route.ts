import { NextRequest, NextResponse } from 'next/server';
import { Resend } from 'resend';
import { EmailNotificationData } from '@/types';
import { getEmailTemplate } from '@/lib/email-templates';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(request: NextRequest) {
  try {
    const data: EmailNotificationData = await request.json();

    // Get the email template
    const { subject, html } = getEmailTemplate(data);

    // Send email using Resend
    const emailResponse = await resend.emails.send({
      from: process.env.EMAIL_FROM || 'Social Media Manager <onboarding@resend.dev>',
      to: [data.to],
      subject,
      html,
    });

    return NextResponse.json(
      { success: true, id: emailResponse.data?.id },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error sending email:', error);
    return NextResponse.json(
      { success: false, error: 'Failed to send email' },
      { status: 500 }
    );
  }
}
