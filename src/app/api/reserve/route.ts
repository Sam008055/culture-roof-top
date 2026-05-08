import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { name, email, phone, date, time, guests, occasion, notes } = await req.json();

    if (!name || !email || !phone || !date || !time || !guests) {
      return NextResponse.json({ error: 'All required fields must be filled.' }, { status: 400 });
    }

    const emailFrom = process.env.EMAIL_FROM || 'Culture Rooftop <onboarding@resend.dev>';
    const emailTo = process.env.EMAIL_TO || 'samarthpasalkar4@gmail.com';

    // Save to Firestore
    const docRef = await adminDb.collection('table_bookings').add({
      name,
      email,
      phone,
      date,
      time,
      guests: Number(guests),
      occasion: occasion || 'Casual Dining',
      notes: notes || '',
      status: 'pending',
      createdAt: FieldValue.serverTimestamp(),
    });

    // Send confirmation email to user
    try {
      await resend.emails.send({
        from: emailFrom,
        to: email,
        subject: `Table Reservation Confirmed — ${date}`,
        html: `
          <div style="font-family:sans-serif;max-width:500px;margin:0 auto;padding:24px;background:#0B0E17;color:#EDEDED;border-radius:12px;">
            <h1 style="color:#D4A853;font-size:24px;margin-bottom:8px;">Culture Rooftop</h1>
            <p style="color:#999;font-size:12px;letter-spacing:2px;text-transform:uppercase;margin-bottom:24px;">Table Reservation</p>
            <hr style="border:none;border-top:1px solid #222;" />
            <div style="margin:20px 0;">
              <p><strong style="color:#D4A853;">Name:</strong> ${name}</p>
              <p><strong style="color:#D4A853;">Date:</strong> ${date}</p>
              <p><strong style="color:#D4A853;">Time:</strong> ${time}</p>
              <p><strong style="color:#D4A853;">Guests:</strong> ${guests}</p>
              <p><strong style="color:#D4A853;">Occasion:</strong> ${occasion}</p>
              ${notes ? `<p><strong style="color:#D4A853;">Notes:</strong> ${notes}</p>` : ''}
            </div>
            <hr style="border:none;border-top:1px solid #222;" />
            <p style="font-size:13px;color:#888;margin-top:16px;">We look forward to seeing you! For changes call +91 74833 92182.</p>
          </div>
        `,
      });
    } catch (emailErr) {
      console.error('Email send failed:', emailErr);
    }

    // Notify admin
    try {
      await resend.emails.send({
        from: emailFrom,
        to: emailTo,
        subject: `New Table Reservation — ${name} (${guests} guests)`,
        html: `<p><strong>${name}</strong> reserved for <strong>${guests} guests</strong> on <strong>${date} at ${time}</strong>.<br/>Phone: ${phone}<br/>Email: ${email}<br/>Occasion: ${occasion}<br/>Notes: ${notes || 'None'}</p>`,
      });
    } catch (adminEmailErr) {
      console.error('Admin email failed:', adminEmailErr);
    }

    return NextResponse.json({ success: true, id: docRef.id });
  } catch (error) {
    console.error('Reservation error:', error);
    return NextResponse.json({ error: 'Failed to create reservation.' }, { status: 500 });
  }
}
