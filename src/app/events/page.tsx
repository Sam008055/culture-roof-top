"use client";

import React, { useRef, useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import styles from './page.module.css';

interface EventItem {
  id: string;
  title: string;
  date: string;
  price: number;
  description: string;
  image: string;
  status?: string;
}

export default function EventsPage() {
  const headerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch events from Firestore
  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const snap = await getDocs(collection(db, 'events'));
        const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as EventItem));
        setEvents(data);
      } catch (err) {
        console.error('Failed to load events:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  useEffect(() => {
    if (loading || events.length === 0) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }
      );
      if (listRef.current) {
        gsap.fromTo(
          listRef.current.children,
          { y: 80, opacity: 0 },
          { y: 0, opacity: 1, duration: 1, stagger: 0.2, ease: 'power3.out', delay: 0.3 }
        );
      }
    });
    return () => ctx.revert();
  }, [loading, events]);

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        <div className={styles.header} ref={headerRef}>
          <span className={styles.eyebrow}>Curated Experiences</span>
          <h1 className={`${styles.heading} font-display`}>
            Upcoming <span className="font-accent">Nights</span>
          </h1>
          <p className={styles.subtitle}>
            Join us for exclusive events, live performances, and tasting menus designed to elevate your evening.
          </p>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>Loading events...</div>
        ) : events.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>No upcoming events at the moment. Check back soon!</div>
        ) : (
          <div className={styles.eventsList} ref={listRef}>
            {events.map(event => (
              <div key={event.id} className={styles.eventCard}>
                <div className={styles.imageWrapper}>
                  <Image 
                    src={event.image}
                    alt={event.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className={styles.image}
                  />
                  <div className={styles.dateBadge}>
                    <span className={styles.month}>{event.date.split(' ')[0]?.replace(',', '')}</span>
                    <span className={styles.day}>{event.date.split(' ')[1]?.replace(',', '') || ''}</span>
                  </div>
                </div>
                
                <div className={styles.eventInfo}>
                  <div className={styles.statusWrapper}>
                    <span className={`${styles.statusBadge} ${event.status === 'Waitlist' ? styles.statusWaitlist : ''}`}>
                      {event.status || 'Available'}
                    </span>
                    <span className={styles.price}>₹{event.price} per person</span>
                  </div>
                  
                  <h2 className={styles.eventTitle}>{event.title}</h2>
                  <p className={styles.eventDesc}>{event.description}</p>
                  
                  <Link href={`/events/${event.id}`} className={styles.ctaBtn}>
                    {event.status === 'Waitlist' ? 'JOIN WAITLIST' : 'BOOK EXPERIENCE'}
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
