import React from 'react';
import Link from 'next/link';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.topSection}>
          <div className={styles.logoSection}>
            <h2 className={`${styles.logo} font-display`}>CULTURE</h2>
            <p className={styles.tagline}>Rooftop Bar & Kitchen</p>
          </div>
          
          <div className={styles.linksGrid}>
            <div className={styles.linkGroup}>
              <h3 className={styles.groupTitle}>Explore</h3>
              <ul className={styles.linkList}>
                <li><Link href="/" className={styles.link}>Home</Link></li>
                <li><Link href="/menu" className={styles.link}>Menu</Link></li>
                <li><Link href="/events" className={styles.link}>Events</Link></li>
                <li><Link href="/gallery" className={styles.link}>Gallery</Link></li>
              </ul>
            </div>
            
            <div className={styles.linkGroup}>
              <h3 className={styles.groupTitle}>Visit</h3>
              <ul className={styles.linkList}>
                <li><span className={styles.textBlock}>Major Sandeep Unnikrishnan Rd</span></li>
                <li><span className={styles.textBlock}>Yelahanka, Bengaluru 560064</span></li>
                <li><a href="tel:+917483392182" className={styles.link}>+91 74833 92182</a></li>
                <li><span className={styles.textBlock}>Open Until 1 AM</span></li>
              </ul>
            </div>
            
            <div className={styles.linkGroup}>
              <h3 className={styles.groupTitle}>Connect</h3>
              <ul className={styles.linkList}>
                <li><a href="#" className={styles.link}>Instagram</a></li>
                <li><a href="#" className={styles.link}>Facebook</a></li>
                <li><Link href="/contact" className={styles.link}>Contact Us</Link></li>
              </ul>
            </div>
          </div>
        </div>
        
        <div className={styles.bottomSection}>
          <p className={styles.copyright}>&copy; {new Date().getFullYear()} Culture Rooftop Bar & Kitchen. All Rights Reserved.</p>
          <div className={styles.legalLinks}>
            <Link href="/privacy" className={styles.legalLink}>Privacy Policy</Link>
            <Link href="/terms" className={styles.legalLink}>Terms of Service</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
