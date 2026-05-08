import { NextResponse } from 'next/server';
import { Resend } from 'resend';
import { adminDb } from '@/lib/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { name, email, subject, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json({ error: 'Name, email, and message are required.' }, { status: 400 });
    }

    // 1. Save to Firestore 'inquiries' collection
    await adminDb.collection('inquiries').add({
      name,
      email,
      subject: subject || 'General Inquiry',
      message,
      createdAt: FieldValue.serverTimestamp(),
      status: 'unread'
    });

    // 2. Send Email via Resend to the Admin (uses env vars)
    const emailFrom = process.env.EMAIL_FROM || 'Culture Rooftop <onboarding@resend.dev>';
    const emailTo = process.env.EMAIL_TO || 'samarthpasalkar4@gmail.com';

    await resend.emails.send({
      from: emailFrom,
      to: [emailTo],
      replyTo: email,
      subject: `New Inquiry from ${name}: ${subject || 'General'}`,
      text: `You have received a new message from the Culture Rooftop website.\n\nName: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
    });

    return NextResponse.json({ success: true, message: 'Message sent successfully.' }, { status: 200 });
  } catch (error: any) {
    console.error('Contact API error:', error);
    return NextResponse.json({ error: 'Failed to send message.', details: error.message }, { status: 500 });
  }
}
