"use client";

import React, { useRef, useEffect, useState } from 'react';
import { motion, useScroll, useTransform } from 'framer-motion';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
import ReservationModal from './ReservationModal';
import styles from './Hero.module.css';

// Register GSAP plugins
if (typeof window !== 'undefined') {
  gsap.registerPlugin(ScrollTrigger);
}

export default function Hero() {
  const heroRef = useRef<HTMLDivElement>(null);
  const wordmarkRef = useRef<HTMLHeadingElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { scrollY } = useScroll();
  const y = useTransform(scrollY, [0, 1000], [0, 400]);
  const opacity = useTransform(scrollY, [0, 500], [1, 0]);

  useEffect(() => {
    // Basic GSAP reveal on mount
    const ctx = gsap.context(() => {
      // Reveal wordmark characters
      gsap.fromTo(
        '.hero-char',
        { y: 100, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 1.2,
          stagger: 0.05,
          ease: 'power4.out',
          delay: 0.2,
        }
      );

      // Fade in reservation bar
      gsap.fromTo(
        `.${styles.reservationBar}`,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out', delay: 1 }
      );
    }, heroRef);

    return () => ctx.revert();
  }, []);

  return (
    <>
      <section className={styles.heroSection} ref={heroRef}>
        {/* Video Background */}
        <motion.div 
          className={styles.videoContainer}
          style={{ y }}
        >
          <div className={styles.overlay}></div>
          <video 
            ref={videoRef}
            autoPlay 
            loop 
            muted 
            playsInline 
            className={styles.video}
            poster="/images/hero-poster.jpg"
          >
            <source src="https://res.cloudinary.com/domdxlhra/video/upload/v1777801194/spicegardenland_wk1hvk.mov" type="video/mp4" />
            {/* Add WebM source when available */}
          </video>
        </motion.div>

        {/* Cinematic Wordmark */}
        <motion.div className={styles.wordmarkContainer} style={{ opacity }}>
          <h1 className={`${styles.wordmark} font-display`} ref={wordmarkRef}>
            {'CULTURE'.split('').map((char, index) => (
              <span key={index} className="hero-char" style={{ display: 'inline-block' }}>
                {char}
              </span>
            ))}
          </h1>
          <motion.p 
            className={styles.subtitle}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 1 }}
          >
            ROOFTOP BAR & KITCHEN
          </motion.p>
        </motion.div>

        {/* Floating Reservation Bar */}
        <div className={styles.reservationBar}>
          <div className={styles.resContainer}>
            <div className={styles.resItem}>
              <span className={styles.resLabel}>LOCATION</span>
              <span className={styles.resValue}>Yelahanka, Bengaluru</span>
            </div>
            <div className={styles.resDivider}></div>
            <div className={styles.resItem}>
              <span className={styles.resLabel}>HOURS</span>
              <span className={styles.resValue}>Open Until 1 AM</span>
            </div>
            <button 
              className={styles.resButton}
              onClick={() => setIsModalOpen(true)}
            >
              BOOK A TABLE
            </button>
          </div>
        </div>
      </section>

      <ReservationModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </>
  );
}
