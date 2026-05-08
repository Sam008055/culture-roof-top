"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useAuth } from '@/context/AuthContext';
import styles from './page.module.css';

interface EventData {
  id: string;
  title: string;
  date: string;
  price: number;
  image: string;
  description?: string;
  status?: string;
}

export default function EventDetail({ params }: { params: Promise<{ id: string }> }) {
  const unwrappedParams = React.use(params);
  const [event, setEvent] = useState<EventData | null>(null);
  const [eventLoading, setEventLoading] = useState(true);
  const [guests, setGuests] = useState(2);
  const [isBooking, setIsBooking] = useState(false);
  const [bookingStatus, setBookingStatus] = useState<'idle' | 'success' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState('');
  const [bookingId, setBookingId] = useState('');
  
  const { user, signInWithGoogle } = useAuth();
  const router = useRouter();

  // Load event from Firestore
  useEffect(() => {
    const fetchEvent = async () => {
      try {
        const docRef = doc(db, 'events', unwrappedParams.id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setEvent({ id: docSnap.id, ...docSnap.data() } as EventData);
        }
      } catch (err) {
        console.error('Failed to load event:', err);
      } finally {
        setEventLoading(false);
      }
    };
    fetchEvent();
  }, [unwrappedParams.id]);

  // Load Razorpay script
  useEffect(() => {
    const loadRazorpay = () => {
      return new Promise((resolve) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.onload = () => resolve(true);
        script.onerror = () => resolve(false);
        document.body.appendChild(script);
      });
    };
    loadRazorpay();
  }, []);

  if (eventLoading) {
    return <div className={styles.pageWrapper}><div style={{color: 'rgba(255,255,255,0.4)', textAlign: 'center', padding: '100px', fontStyle: 'italic'}}>Loading event...</div></div>;
  }

  if (!event) {
    return <div className={styles.pageWrapper}><h1 style={{color: '#fff', textAlign: 'center', padding: '100px'}}>Event Not Found</h1></div>;
  }

  const handleBooking = async () => {
    if (!user) {
      try {
        await signInWithGoogle();
      } catch (error) {
        console.error("Login failed", error);
        return;
      }
    }
    if (!user) return;

    setIsBooking(true);
    setBookingStatus('idle');
    setErrorMsg('');
    
    try {
      const totalAmount = guests * event.price;
      
      // 1. Create order on the server
      const orderRes = await fetch('/api/razorpay/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ eventId: event.id, guests }),
      });
      const orderData = await orderRes.json();
      
      if (!orderData.id) throw new Error(orderData.error || 'Failed to create order');

      // 2. Open Razorpay Checkout
      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID, 
        amount: orderData.amount,
        currency: orderData.currency,
        name: 'Culture Rooftop',
        description: `Booking: ${event.title}`,
        order_id: orderData.id,
        handler: async function (response: any) {
          // 3. Verify payment on the server
          try {
            const verifyRes = await fetch('/api/razorpay/verify', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_order_id: response.razorpay_order_id,
                razorpay_signature: response.razorpay_signature,
                bookingData: {
                  eventId: event.id,
                  eventTitle: event.title,
                  eventDate: event.date,
                  userId: user!.uid,
                  userEmail: user!.email,
                  userName: user!.displayName || 'Guest',
                  guests,
                  totalAmount,
                }
              }),
            });
            
            const verifyData = await verifyRes.json();
            if (verifyData.success) {
              setBookingId(response.razorpay_payment_id);
              setBookingStatus('success');
            } else {
              setErrorMsg(verifyData.error || 'Payment verification failed.');
              setBookingStatus('error');
            }
          } catch (err: any) {
            setErrorMsg('Network error during verification.');
            setBookingStatus('error');
          }
        },
        prefill: {
          name: user?.displayName || '',
          email: user?.email || '',
        },
        theme: {
          color: '#d4af37',
        },
      };

      const rzp = new (window as any).Razorpay(options);
      rzp.on('payment.failed', function (response: any) {
        setErrorMsg(`Payment Failed: ${response.error.description}`);
        setBookingStatus('error');
      });
      rzp.open();

    } catch (error: any) {
      console.error('Checkout error:', error);
      setErrorMsg(error.message || 'Something went wrong during checkout. Please try again.');
      setBookingStatus('error');
    } finally {
      setIsBooking(false);
    }
  };

  const downloadTicket = () => {
    if (!bookingId) return;
    const a = document.createElement('a');
    a.href = `/api/ticket/${bookingId}`;
    a.download = `Culture_Rooftop_Ticket_${bookingId.slice(0, 8)}.pdf`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  if (bookingStatus === 'success') {
    return (
      <div className={styles.pageWrapper}>
        <div className={styles.successContainer}>
          <div className={styles.successCard} id="printable-ticket">
            <div className={styles.successHeader}>
              <div className={styles.successIcon}>✓</div>
              <h1 className={styles.successTitle}>Booking Confirmed!</h1>
              <p className={styles.successSub}>Thank you, {user?.displayName}. Your reservation is secured.</p>
            </div>
            
            <div className={styles.ticketDetails}>
              <div className={styles.ticketRow}>
                <span className={styles.ticketLabel}>Event</span>
                <span className={styles.ticketValue}>{event.title}</span>
              </div>
              <div className={styles.ticketRow}>
                <span className={styles.ticketLabel}>Date &amp; Time</span>
                <span className={styles.ticketValue}>{event.date}</span>
              </div>
              <div className={styles.ticketRow}>
                <span className={styles.ticketLabel}>Guests</span>
                <span className={styles.ticketValue}>{guests}</span>
              </div>
              <div className={styles.ticketRow}>
                <span className={styles.ticketLabel}>Amount Paid</span>
                <span className={styles.ticketValue} style={{ color: '#2ecc71' }}>₹{(guests * event.price).toLocaleString('en-IN')}</span>
              </div>
              <div className={styles.ticketRow}>
                <span className={styles.ticketLabel}>Booking ID</span>
                <span className={styles.ticketValue} style={{ fontSize: '0.78rem' }}>{bookingId}</span>
              </div>
            </div>

            <div className={styles.successActions}>
              <button onClick={downloadTicket} className={styles.downloadBtn}>⬇ Download E-Ticket</button>
              <button onClick={() => router.push('/profile')} className={styles.profileBtn}>View My Bookings</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.pageWrapper}>
      {/* Hero */}
      <div className={styles.hero}>
        <Image 
          src={event.image}
          alt={event.title}
          fill
          priority
          className={styles.heroImage}
        />
        <div className={styles.heroOverlay}></div>
      </div>

      <div className={styles.container}>
        {/* Content */}
        <div className={styles.content}>
          <div className={styles.dateTag}>
            <span className={styles.month}>{event.date.split(' ')[0]?.replace(',', '')}</span>
            <span className={styles.day}>{event.date.split(' ')[1]?.replace(',', '') || ''}</span>
          </div>
          
          <h1 className={`${styles.heading} font-display`}>{event.title}</h1>
          
          <div className={styles.metaInfo}>
            <div className={styles.metaItem}>
              <span className={styles.metaIcon}>🕒</span>
              <span>{event.date}</span>
            </div>
            <div className={styles.metaItem}>
              <span className={styles.metaIcon}>📍</span>
              <span>Culture Rooftop, Yelahanka</span>
            </div>
          </div>

          <div className={styles.description}>
            <p>{event.description || 'Join us for an unforgettable evening at Culture Rooftop. Enjoy our signature cocktails, delicious food, and a vibrant atmosphere tailored just for you.'}</p>
          </div>
        </div>

        {/* Booking Sidebar */}
        <div className={styles.bookingSidebar}>
          <div className={styles.bookingCard}>
            <h2 className={styles.bookingTitle}>Reserve Your Spot</h2>
            
            {bookingStatus === 'error' && (
              <div className={styles.errorBanner}>
                {errorMsg}
              </div>
            )}

            <div className={styles.priceRow}>
              <span className={styles.priceLabel}>Price per guest</span>
              <span className={styles.priceValue}>₹{event.price}</span>
            </div>

            <div className={styles.guestSelector}>
              <span className={styles.guestLabel}>Number of Guests</span>
              <div className={styles.counter}>
                <button 
                  className={styles.counterBtn} 
                  onClick={() => setGuests(Math.max(1, guests - 1))}
                  disabled={guests <= 1 || isBooking}
                >-</button>
                <span className={styles.counterValue}>{guests}</span>
                <button 
                  className={styles.counterBtn} 
                  onClick={() => setGuests(Math.min(10, guests + 1))}
                  disabled={isBooking}
                >+</button>
              </div>
            </div>

            <div className={styles.totalRow}>
              <span className={styles.totalLabel}>Total</span>
              <span className={styles.totalValue}>₹{guests * event.price}</span>
            </div>

            <button 
              className={styles.checkoutBtn}
              onClick={handleBooking}
              disabled={isBooking}
            >
              {isBooking ? 'Processing...' : (!user ? 'LOGIN TO BOOK' : 'PROCEED TO PAYMENT')}
            </button>
            <p className={styles.secureText}>🔒 Secure payment via Razorpay</p>
          </div>
        </div>
      </div>
    </div>
  );
}
