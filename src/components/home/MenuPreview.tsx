"use client";

import React, { useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import styles from './MenuPreview.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const FEATURED_ITEMS = [
  {
    id: 1,
    name: 'Truffle Mushroom Risotto',
    description: 'Wild arborio rice, shaved black truffle, aged parmesan crisp',
    price: '₹750',
    image: 'https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?q=80&w=2070&auto=format&fit=crop',
    isSpecial: false,
  },
  {
    id: 2,
    name: 'Midnight Tandoori Platter',
    description: 'Signature spiced lamb chops, malai broccoli, mint air',
    price: '₹1200',
    image: 'https://images.unsplash.com/photo-1544025162-811114a849b2?q=80&w=2070&auto=format&fit=crop',
    isSpecial: true,
  },
  {
    id: 3,
    name: 'Culture Signature Cocktail',
    description: 'Gin, elderflower, blue pea tea, edible gold leaf',
    price: '₹650',
    image: 'https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?q=80&w=2070&auto=format&fit=crop',
    isSpecial: false,
  },
];

export default function MenuPreview() {
  const sectionRef = useRef<HTMLElement>(null);
  const cardsRef = useRef<(HTMLDivElement | null)[]>([]);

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
        { y: 80, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1,
          stagger: 0.15,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: `.${styles.grid}`,
            start: 'top 85%',
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className={styles.menuSection} ref={sectionRef}>
      <div className={styles.container}>
        <div className={styles.headerContainer}>
          <div className={styles.titleWrapper}>
            <span className={styles.eyebrow}>Curated Selection</span>
            <h2 className={`${styles.heading} font-display`}>
              Culinary <span className="font-accent">Mastery</span>
            </h2>
          </div>
          <Link href="/menu" className={styles.viewAllBtn}>
            VIEW FULL MENU
          </Link>
        </div>

        <div className={styles.grid}>
          {FEATURED_ITEMS.map((item, index) => (
            <div 
              key={item.id} 
              className={styles.card}
              ref={(el) => { cardsRef.current[index] = el; }}
            >
              <div className={styles.imageWrapper}>
                <Image
                  src={item.image}
                  alt={item.name}
                  fill
                  sizes="(max-width: 768px) 80vw, (max-width: 1200px) 33vw, 400px"
                  className={styles.image}
                />
                {item.isSpecial && (
                  <div className={styles.starburst}>
                    <svg viewBox="0 0 100 100" className={styles.starburstSvg}>
                      <path d="M50 0 L55 35 L90 20 L65 50 L90 80 L55 65 L50 100 L45 65 L10 80 L35 50 L10 20 L45 35 Z" fill="var(--amber)" />
                      <text x="50" y="52" dominantBaseline="middle" textAnchor="middle" className={styles.starburstText}>CHEF'S</text>
                      <text x="50" y="62" dominantBaseline="middle" textAnchor="middle" className={styles.starburstText}>PICK</text>
                    </svg>
                  </div>
                )}
              </div>
              <div className={styles.cardContent}>
                <div className={styles.cardHeader}>
                  <h3 className={styles.cardTitle}>{item.name}</h3>
                  <span className={styles.cardPrice}>{item.price}</span>
                </div>
                <p className={styles.cardDescription}>{item.description}</p>
              </div>
            </div>
          ))}
        </div>
        
        {/* Mobile-only CTA */}
        <Link href="/menu" className={styles.mobileViewAllBtn}>
          VIEW FULL MENU
        </Link>
      </div>
    </section>
  );
}
