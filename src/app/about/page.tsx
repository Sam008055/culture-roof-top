"use client";

import React, { useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import styles from './page.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

const STATS = [
  { number: '2023', label: 'Established' },
  { number: '50+', label: 'Signature Cocktails' },
  { number: '200+', label: 'Seats' },
  { number: '4.5★', label: 'Avg Rating' },
];

const VALUES = [
  {
    icon: '🍷',
    title: 'Crafted Cocktails',
    desc: 'Every drink is a work of art — mixed with premium spirits, fresh ingredients, and a dash of creativity.',
  },
  {
    icon: '🎵',
    title: 'Live Entertainment',
    desc: 'From acoustic sets to electrifying DJ nights, our lineup keeps the rooftop alive every weekend.',
  },
  {
    icon: '🍽️',
    title: 'Culinary Excellence',
    desc: 'Our kitchen blends global flavours with local soul — dishes designed to complement every sip.',
  },
  {
    icon: '🌃',
    title: 'Rooftop Views',
    desc: 'Perched above Yelahanka, enjoy panoramic night skies and the city\'s glittering horizon.',
  },
];

export default function AboutPage() {
  const heroRef = useRef<HTMLDivElement>(null);
  const storyRef = useRef<HTMLDivElement>(null);
  const statsRef = useRef<HTMLDivElement>(null);
  const valuesRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Hero parallax text
      gsap.fromTo(
        `.${styles.heroTitle}`,
        { y: 60, opacity: 0 },
        { y: 0, opacity: 1, duration: 1.2, ease: 'power3.out', delay: 0.2 }
      );
      gsap.fromTo(
        `.${styles.heroSubtitle}`,
        { y: 40, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out', delay: 0.5 }
      );

      // Story section reveal
      gsap.fromTo(
        storyRef.current,
        { y: 80, opacity: 0 },
        {
          y: 0, opacity: 1, duration: 1.2, ease: 'power3.out',
          scrollTrigger: { trigger: storyRef.current, start: 'top 80%' },
        }
      );

      // Stats counter animation
      const statNumbers = document.querySelectorAll(`.${styles.statNumber}`);
      statNumbers.forEach((el) => {
        gsap.fromTo(el, { y: 30, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.8, ease: 'power3.out',
          scrollTrigger: { trigger: statsRef.current, start: 'top 85%' },
          stagger: 0.15,
        });
      });

      // Values cards stagger
      const cards = document.querySelectorAll(`.${styles.valueCard}`);
      gsap.fromTo(cards, { y: 50, opacity: 0 }, {
        y: 0, opacity: 1, duration: 0.8, stagger: 0.12, ease: 'power3.out',
        scrollTrigger: { trigger: valuesRef.current, start: 'top 80%' },
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <div className={styles.pageWrapper}>
      {/* Hero Banner */}
      <div className={styles.heroBanner} ref={heroRef}>
        <Image
          src="https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?q=80&w=2000&auto=format&fit=crop"
          alt="Culture Rooftop Interior"
          fill
          priority
          sizes="100vw"
          className={styles.heroImage}
        />
        <div className={styles.heroOverlay} />
        <div className={styles.heroContent}>
          <span className={styles.heroEyebrow}>Our Story</span>
          <h1 className={`${styles.heroTitle} font-display`}>
            Where <span className="font-accent">Culture</span> Meets the Sky
          </h1>
          <p className={styles.heroSubtitle}>
            A rooftop sanctuary in the heart of Yelahanka, Bengaluru
          </p>
        </div>
      </div>

      {/* Story Section */}
      <section className={styles.storySection}>
        <div className={styles.container}>
          <div className={styles.storyGrid} ref={storyRef}>
            <div className={styles.storyImageWrap}>
              <Image
                src="https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=1974&auto=format&fit=crop"
                alt="Culture Rooftop Atmosphere"
                fill
                sizes="(max-width: 1024px) 100vw, 50vw"
                className={styles.storyImage}
              />
            </div>
            <div className={styles.storyText}>
              <span className={styles.eyebrow}>The Beginning</span>
              <h2 className={`${styles.sectionHeading} font-display`}>
                Born from a Love of <span className="font-accent">Good Nights</span>
              </h2>
              <p className={styles.paragraph}>
                Culture Rooftop Bar & Kitchen was born from a simple idea — that Yelahanka 
                deserved a place where great food, expertly crafted cocktails, and unforgettable 
                atmospheres come together under the open sky.
              </p>
              <p className={styles.paragraph}>
                Located on Major Sandeep Unnikrishnan Road, we&apos;ve become the neighbourhood&apos;s 
                go-to destination for celebrations, date nights, and those spontaneous 
                &quot;let&apos;s go out tonight&quot; moments. Our eclectic menu features cuisines from 
                around the world, paired with our signature cocktails and the finest brews.
              </p>
              <p className={styles.paragraph}>
                Whether it&apos;s an intimate gathering or a grand celebration, every detail at 
                Culture is designed to elevate your experience — from the carefully curated 
                playlist to the last garnish on your cocktail.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className={styles.statsSection} ref={statsRef}>
        <div className={styles.container}>
          <div className={styles.statsGrid}>
            {STATS.map((stat) => (
              <div key={stat.label} className={styles.statItem}>
                <span className={styles.statNumber}>{stat.number}</span>
                <span className={styles.statLabel}>{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className={styles.valuesSection}>
        <div className={styles.container}>
          <div className={styles.valuesHeader}>
            <span className={styles.eyebrow}>What We Stand For</span>
            <h2 className={`${styles.sectionHeading} font-display`}>
              The <span className="font-accent">Culture</span> Experience
            </h2>
          </div>
          <div className={styles.valuesGrid} ref={valuesRef}>
            {VALUES.map((v) => (
              <div key={v.title} className={styles.valueCard}>
                <span className={styles.valueIcon}>{v.icon}</span>
                <h3 className={styles.valueTitle}>{v.title}</h3>
                <p className={styles.valueDesc}>{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className={styles.ctaSection}>
        <div className={styles.container}>
          <div className={styles.ctaContent}>
            <h2 className={`${styles.ctaHeading} font-display`}>
              Ready to Experience <span className="font-accent">Culture</span>?
            </h2>
            <p className={styles.ctaText}>
              Join us on the rooftop for an evening you won&apos;t forget.
            </p>
            <div className={styles.ctaButtons}>
              <Link href="/events" className={styles.ctaPrimary}>VIEW EVENTS</Link>
              <Link href="/contact" className={styles.ctaSecondary}>GET IN TOUCH</Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
