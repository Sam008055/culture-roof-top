"use client";

import React, { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import { useAuth } from '@/context/AuthContext';
import styles from './page.module.css';

export default function ProfilePage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [fetching, setFetching] = useState(true);

  useEffect(() => {
    if (!loading && !user) {
      router.push('/');
    }
  }, [user, loading, router]);

  useEffect(() => {
    const fetchBookings = async () => {
      if (!user || !db) return;
      try {
        const q = query(
          collection(db, 'bookings'),
          where('userId', '==', user.uid),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        const fetchedBookings = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setBookings(fetchedBookings);
      } catch (error) {
        console.error("Error fetching bookings:", error);
      } finally {
        setFetching(false);
      }
    };

    if (user) {
      fetchBookings();
    }
  }, [user]);

  if (loading || !user) {
    return <div className={styles.loadingScreen}>Loading profile...</div>;
  }

  return (
    <div className={styles.page}>
      <div className={styles.header}>
        <div className={styles.container}>
          <div className={styles.profileInfo}>
            {user.photoURL ? (
              <img src={user.photoURL} alt="User Avatar" className={styles.avatar} />
            ) : (
              <div className={styles.avatarFallback}>{user.email?.[0].toUpperCase()}</div>
            )}
            <div>
              <h1 className={styles.name}>{user.displayName || 'Guest'}</h1>
              <p className={styles.email}>{user.email}</p>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.container}>
        <h2 className={styles.sectionTitle}>My Bookings</h2>

        {fetching ? (
          <p className={styles.loadingText}>Fetching your bookings...</p>
        ) : bookings.length === 0 ? (
          <div className={styles.emptyState}>
            <p>You have no upcoming bookings.</p>
            <button className={styles.exploreBtn} onClick={() => router.push('/events')}>
              EXPLORE EVENTS
            </button>
          </div>
        ) : (
          <div className={styles.bookingsGrid}>
            {bookings.map((booking) => (
              <div key={booking.id} className={styles.bookingCard}>
                <div className={styles.bookingHeader}>
                  <h3 className={styles.eventTitle}>{booking.eventTitle}</h3>
                  <span className={styles.statusBadge}>{booking.status}</span>
                </div>
                <div className={styles.bookingDetails}>
                  <p><strong>Date:</strong> {booking.eventDate}</p>
                  <p><strong>Guests:</strong> {booking.guests}</p>
                  <p><strong>Amount Paid:</strong> ₹{booking.totalAmount}</p>
                  <p className={styles.orderId}>Order ID: {booking.orderId}</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
