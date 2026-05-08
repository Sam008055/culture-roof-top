"use client";

import React, { useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import styles from './EventsPreview.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const EVENTS = [
  {
    id: 1,
    date: 'OCT 24',
    title: 'Midnight Jazz & Cocktails',
    image: 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?q=80&w=2069&auto=format&fit=crop',
    link: '/events/1',
  },
  {
    id: 2,
    date: 'OCT 31',
    title: 'Halloween Masquerade',
    image: 'https://images.unsplash.com/photo-1509347528160-9a9e33742cdb?q=80&w=2070&auto=format&fit=crop',
    link: '/events/2',
  },
  {
    id: 3,
    date: 'NOV 05',
    title: 'Chef\'s Tasting Menu',
    image: 'https://images.unsplash.com/photo-1559339352-11d035aa65de?q=80&w=1974&auto=format&fit=crop',
    link: '/events/3',
  },
];

export default function EventsPreview() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLAnchorElement | null)[]>([]);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        `.${styles.headerContainer}`,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );

      gsap.fromTo(
        cardsRef.current,
        { y: 100, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: `.${styles.grid}`,
            start: 'top 75%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className={styles.eventsSection} ref={sectionRef}>
      <div className={styles.container}>
        <div className={styles.headerContainer}>
          <div className={styles.titleWrapper}>
            <span className={styles.eyebrow}>What's On</span>
            <h2 className={`${styles.heading} font-display`}>
              Upcoming <span className="font-accent">Nights</span>
            </h2>
          </div>
          <Link href="/events" className={styles.viewAllBtn}>
            ALL EVENTS
          </Link>
        </div>

        <div className={styles.grid}>
          {EVENTS.map((event, index) => (
            <Link 
              href={event.link} 
              key={event.id} 
              className={styles.card}
              ref={(el) => { cardsRef.current[index] = el; }}
            >
              <div className={styles.imageWrapper}>
                <Image
                  src={event.image}
                  alt={event.title}
                  fill
                  sizes="(max-width: 1024px) 100vw, 33vw"
                  className={styles.image}
                />
                <div className={styles.imageOverlay}></div>
                <div className={styles.dateBadge}>
                  {event.date.split(' ').map((part, i) => (
                    <span key={i} className={i === 0 ? styles.month : styles.day}>{part}</span>
                  ))}
                </div>
              </div>
              <div className={styles.cardContent}>
                <h3 className={styles.cardTitle}>{event.title}</h3>
                <div className={styles.arrowIcon}>
                  <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="5" y1="12" x2="19" y2="12"></line>
                    <polyline points="12 5 19 12 12 19"></polyline>
                  </svg>
                </div>
              </div>
            </Link>
          ))}
        </div>
        
        {/* Mobile-only CTA */}
        <Link href="/events" className={styles.mobileViewAllBtn}>
          ALL EVENTS
        </Link>
      </div>
    </section>
  );
}
