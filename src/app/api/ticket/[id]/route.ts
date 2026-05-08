import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebase/admin';
import { jsPDF } from 'jspdf';

/**
 * Generates a premium PDF ticket — same logic used for both
 * the download endpoint AND the email attachment.
 */
export function generateTicketPDF(booking: any): Buffer {
  const doc = new jsPDF();

  // ── Header band ───────────────────────────────────────
  doc.setFillColor(11, 14, 23);              // dark navy
  doc.rect(0, 0, 210, 55, 'F');

  doc.setTextColor(212, 168, 83);            // gold
  doc.setFontSize(26);
  doc.text('CULTURE ROOFTOP', 105, 22, { align: 'center' });
  doc.setFontSize(11);
  doc.setTextColor(255, 255, 255);
  doc.text('OFFICIAL EVENT ENTRY PASS', 105, 33, { align: 'center' });

  // gold divider
  doc.setDrawColor(212, 168, 83);
  doc.setLineWidth(0.5);
  doc.line(30, 42, 180, 42);

  doc.setFontSize(9);
  doc.setTextColor(212, 168, 83);
  const bookingId = booking.paymentId || booking.id || 'N/A';
  doc.text(`Booking ID: ${bookingId}`, 105, 50, { align: 'center' });

  // ── Event Title ───────────────────────────────────────
  doc.setTextColor(30, 30, 30);
  doc.setFontSize(24);
  doc.text(booking.eventTitle || 'Event', 20, 75);

  // ── Event details ─────────────────────────────────────
  doc.setFontSize(12);
  doc.setTextColor(80, 80, 80);
  doc.text(`Date & Time:  ${booking.eventDate || 'N/A'}`, 20, 92);
  doc.text(`Venue:  Culture Rooftop Bar & Kitchen, Yelahanka`, 20, 102);

  // ── Attendee box ──────────────────────────────────────
  doc.setDrawColor(212, 168, 83);
  doc.setFillColor(248, 248, 248);
  doc.roundedRect(20, 115, 170, 55, 4, 4, 'FD');

  doc.setTextColor(13, 26, 15);
  doc.setFontSize(14);
  doc.text('Attendee Details', 28, 130);

  doc.setFontSize(12);
  doc.setTextColor(60, 60, 60);
  doc.text(`Name:  ${booking.userName || 'N/A'}`, 28, 142);
  doc.text(`Email:  ${booking.userEmail || 'N/A'}`, 28, 152);
  doc.text(`Phone:  ${booking.userPhone || 'N/A'}`, 28, 162);

  // ── Summary bar ───────────────────────────────────────
  doc.setFillColor(11, 14, 23);
  doc.roundedRect(20, 180, 170, 35, 4, 4, 'F');

  doc.setTextColor(212, 168, 83);
  doc.setFontSize(13);
  doc.text(`Guests: ${booking.guests}`, 30, 196);
  doc.text(`Amount Paid:  Rs. ${booking.totalAmount}`, 100, 196);

  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text(`Payment Ref: ${bookingId}`, 30, 208);

  // ── Footer ────────────────────────────────────────────
  doc.setFontSize(9);
  doc.setTextColor(170, 170, 170);
  doc.text('This is a computer-generated ticket. Please present at the venue entrance.', 105, 240, { align: 'center' });
  doc.text('© Culture Rooftop Bar & Kitchen', 105, 248, { align: 'center' });
  doc.text('Major Sandeep Unnikrishnan Rd, Yelahanka, Bengaluru', 105, 255, { align: 'center' });

  // Return as Node Buffer
  const arrayBuffer = doc.output('arraybuffer');
  return Buffer.from(arrayBuffer);
}

/**
 * GET /api/ticket/[id]
 * Downloads the PDF e-ticket for a given booking (paymentId).
 */
export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    // Strip .pdf extension if present
    const bookingId = id.replace(/\.pdf$/, '');

    const docSnap = await adminDb.collection('bookings').doc(bookingId).get();

    if (!docSnap.exists) {
      return NextResponse.json({ error: 'Ticket not found' }, { status: 404 });
    }

    const booking = { id: docSnap.id, ...docSnap.data() };
    const pdfBuffer = generateTicketPDF(booking);

    return new Response(new Uint8Array(pdfBuffer), {
      status: 200,
      headers: {
        'Content-Type': 'application/pdf',
        'Content-Disposition': `attachment; filename="Culture_Rooftop_Ticket_${bookingId.slice(0, 8)}.pdf"`,
      },
    });
  } catch (error: any) {
    console.error('Download Ticket Error:', error);
    return NextResponse.json({ error: 'Error generating ticket' }, { status: 500 });
  }
}
