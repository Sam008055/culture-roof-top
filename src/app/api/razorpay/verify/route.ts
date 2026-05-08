import { NextResponse } from 'next/server';
import crypto from 'crypto';
import { adminDb } from '@/lib/firebase/admin';
import { FieldValue } from 'firebase-admin/firestore';
import { Resend } from 'resend';

import { generateTicketPDF } from '@/app/api/ticket/[id]/route';

const resend = new Resend(process.env.RESEND_API_KEY);

export async function POST(req: Request) {
  try {
    const { 
      razorpay_order_id, 
      razorpay_payment_id, 
      razorpay_signature,
      bookingData 
    } = await req.json();

    const secret = process.env.RAZORPAY_KEY_SECRET!;

    // Verify Signature
    const generated_signature = crypto
      .createHmac('sha256', secret)
      .update(razorpay_order_id + '|' + razorpay_payment_id)
      .digest('hex');

    if (generated_signature !== razorpay_signature) {
      return NextResponse.json({ error: 'Invalid signature. Payment verification failed.' }, { status: 400 });
    }
    
    // Verify Price & Event on Backend via Firestore
    const eventDoc = await adminDb.collection('events').doc(bookingData.eventId).get();
    if (!eventDoc.exists) {
      return NextResponse.json({ error: 'Event not found on server.' }, { status: 400 });
    }
    const event = eventDoc.data()!;
    const expectedAmount = event.price * bookingData.guests;
    if (expectedAmount !== bookingData.totalAmount) {
      return NextResponse.json({ error: 'Price mismatch detected.' }, { status: 400 });
    }

    // Payment is valid. Save the booking to Firestore
    const bookingRef = adminDb.collection('bookings').doc(razorpay_payment_id);
    
    await bookingRef.set({
      ...bookingData,
      orderId: razorpay_order_id,
      paymentId: razorpay_payment_id,
      status: 'confirmed',
      createdAt: FieldValue.serverTimestamp(),
    });

    // Send Premium Confirmation Email with E-Ticket
    try {
      const ticketHtml = `
<!DOCTYPE html>
<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
<body style="margin:0;padding:0;background:#0B0E17;font-family:'Segoe UI',Roboto,sans-serif;">
<table width="100%" cellpadding="0" cellspacing="0" style="background:#0B0E17;padding:24px 16px;">
<tr><td align="center">
<table width="100%" style="max-width:480px;background:linear-gradient(155deg,#141628,#1C1E34);border:1px solid rgba(212,168,83,0.25);border-radius:16px;overflow:hidden;">
  <!-- Header -->
  <tr><td style="background:linear-gradient(135deg,#D4A853,#B8922E);padding:24px 28px;text-align:center;">
    <h1 style="margin:0;font-size:22px;color:#0B0E17;letter-spacing:3px;font-weight:800;">CULTURE ROOFTOP</h1>
    <p style="margin:6px 0 0;font-size:11px;color:rgba(11,14,23,0.7);letter-spacing:2px;text-transform:uppercase;">E-Ticket · Event Pass</p>
  </td></tr>

  <!-- Status -->
  <tr><td style="padding:28px 28px 8px;text-align:center;">
    <div style="display:inline-block;width:48px;height:48px;background:#2ecc71;border-radius:50%;line-height:48px;text-align:center;font-size:24px;color:#fff;">✓</div>
    <h2 style="color:#EDEDED;font-size:20px;margin:14px 0 4px;">Booking Confirmed</h2>
    <p style="color:#8C8FA3;font-size:14px;margin:0;">Hi ${bookingData.userName}, your reservation is secured.</p>
  </td></tr>

  <!-- Ticket Details -->
  <tr><td style="padding:20px 28px;">
    <table width="100%" style="background:rgba(0,0,0,0.25);border:1px solid rgba(255,255,255,0.06);border-radius:12px;" cellpadding="0" cellspacing="0">
      <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
        <td style="padding:14px 16px;color:#8C8FA3;font-size:11px;text-transform:uppercase;letter-spacing:1px;width:35%;">Event</td>
        <td style="padding:14px 16px;color:#EDEDED;font-size:14px;font-weight:600;text-align:right;">${bookingData.eventTitle}</td>
      </tr>
      <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
        <td style="padding:14px 16px;color:#8C8FA3;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Date & Time</td>
        <td style="padding:14px 16px;color:#EDEDED;font-size:14px;font-weight:600;text-align:right;">${bookingData.eventDate}</td>
      </tr>
      <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
        <td style="padding:14px 16px;color:#8C8FA3;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Guests</td>
        <td style="padding:14px 16px;color:#EDEDED;font-size:14px;font-weight:600;text-align:right;">${bookingData.guests}</td>
      </tr>
      <tr style="border-bottom:1px solid rgba(255,255,255,0.06);">
        <td style="padding:14px 16px;color:#8C8FA3;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Amount Paid</td>
        <td style="padding:14px 16px;color:#2ecc71;font-size:16px;font-weight:700;text-align:right;">₹${bookingData.totalAmount.toLocaleString('en-IN')}</td>
      </tr>
      <tr>
        <td style="padding:14px 16px;color:#8C8FA3;font-size:11px;text-transform:uppercase;letter-spacing:1px;">Booking ID</td>
        <td style="padding:14px 16px;color:#D4A853;font-size:12px;font-weight:600;text-align:right;word-break:break-all;">${razorpay_payment_id}</td>
      </tr>
    </table>
  </td></tr>

  <!-- Venue -->
  <tr><td style="padding:0 28px 20px;text-align:center;">
    <div style="background:rgba(212,168,83,0.08);border:1px dashed rgba(212,168,83,0.3);border-radius:8px;padding:14px;">
      <p style="margin:0;color:#D4A853;font-size:12px;letter-spacing:1px;text-transform:uppercase;">📍 Venue</p>
      <p style="margin:6px 0 0;color:#EDEDED;font-size:14px;">Culture Rooftop Bar & Kitchen</p>
      <p style="margin:2px 0 0;color:#8C8FA3;font-size:12px;">Major Sandeep Unnikrishnan Rd, Yelahanka, Bengaluru</p>
    </div>
  </td></tr>

  <!-- Footer -->
  <tr><td style="padding:16px 28px 24px;text-align:center;border-top:1px solid rgba(255,255,255,0.06);">
    <p style="margin:0;color:#555;font-size:11px;">Show this e-ticket at the entrance</p>
    <p style="margin:4px 0 0;color:#444;font-size:11px;">For queries call +91 74833 92182</p>
  </td></tr>
</table>
</td></tr></table>
</body></html>`;

      // Generate PDF ticket for email attachment
      const bookingForPdf = {
        ...bookingData,
        paymentId: razorpay_payment_id,
      };
      const pdfBuffer = generateTicketPDF(bookingForPdf);

      const emailFrom = process.env.EMAIL_FROM || 'Culture Rooftop Bookings <onboarding@resend.dev>';

      await resend.emails.send({
        from: emailFrom,
        to: [bookingData.userEmail],
        subject: `🎫 E-Ticket: ${bookingData.eventTitle} — Booking Confirmed`,
        html: ticketHtml,
        attachments: [
          {
            filename: `Culture_Rooftop_Ticket_${razorpay_payment_id.slice(0, 8)}.pdf`,
            content: pdfBuffer,
          }
        ],
      });
      console.log(`✅ Ticket email + PDF sent to ${bookingData.userEmail}`);
    } catch (emailError) {
      console.error("Failed to send confirmation email:", emailError);
    }

    return NextResponse.json({ success: true, message: 'Payment verified and booking confirmed.' }, { status: 200 });

  } catch (error: any) {
    console.error('Error verifying payment:', error);
    return NextResponse.json(
      { error: 'Failed to verify payment', details: error.message },
      { status: 500 }
    );
  }
}
