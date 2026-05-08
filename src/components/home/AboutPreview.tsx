"use client";

import React, { useRef, useEffect } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import styles from './AboutPreview.module.css';

if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function AboutPreview() {
  const sectionRef = useRef<HTMLElement>(null);
  const imageRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // Image parallax reveal
      gsap.fromTo(
        imageRef.current,
        { clipPath: 'inset(10% 0 10% 0)', scale: 1.1, opacity: 0 },
        {
          clipPath: 'inset(0% 0 0% 0)',
          scale: 1,
          opacity: 1,
          duration: 1.5,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 80%',
          },
        }
      );

      // Text stagger reveal
      const textElements = textRef.current?.children;
      if (textElements) {
        gsap.fromTo(
          textElements,
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 1,
            stagger: 0.15,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: textRef.current,
              start: 'top 85%',
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section className={styles.aboutSection} ref={sectionRef} id="about">
      <div className={styles.container}>
        <div className={styles.imageWrapper} ref={imageRef}>
          {/* Placeholder image, replace with Cloudinary URL later */}
          <div className={styles.imageContainer}>
            <Image 
              src="https://images.unsplash.com/photo-1514933651103-005eec06c04b?q=80&w=1974&auto=format&fit=crop" 
              alt="Culture Rooftop Atmosphere" 
              fill
              sizes="(max-width: 1024px) 100vw, 60vw"
              className={styles.image}
            />
          </div>
        </div>
        
        <div className={styles.textWrapper} ref={textRef}>
          <span className={styles.eyebrow}>The Culture Experience</span>
          <h2 className={`${styles.heading} font-display`}>
            Elevate Your <br />
            <span className="font-accent">Midnight</span> Senses
          </h2>
          <p className={styles.paragraph}>
            Perched above the vibrant energy of Yelahanka, Culture Rooftop Bar & Kitchen is an oasis of sophisticated indulgence. We blend masterful culinary techniques with a curated aesthetic to create nights that linger long after the final pour.
          </p>
          <p className={styles.paragraph}>
            Whether it's an intimate gathering or a grand celebration, immerse yourself in an atmosphere where every detail is designed to wow.
          </p>
          
          <Link href="/about" className={styles.ctaLink}>
            <span className={styles.ctaText}>Discover Our Story</span>
            <span className={styles.ctaLine}></span>
          </Link>
        </div>
      </div>
    </section>
  );
}
