import React from 'react';
import styles from './ReviewsMarquee.module.css';

const REVIEWS = [
  {
    id: 1,
    text: "The truffle risotto is an absolute masterpiece. Best rooftop view in Yelahanka.",
    author: "Arjun M.",
  },
  {
    id: 2,
    text: "Incredible cocktails and a vibe that feels both exclusive and welcoming.",
    author: "Priya S.",
  },
  {
    id: 3,
    text: "A perfect blend of luxury and warmth. The midnight tandoori platter is a must-try.",
    author: "Rahul V.",
  },
  {
    id: 4,
    text: "Stunning aesthetics, impeccable service. My new favorite weekend spot.",
    author: "Neha K.",
  },
];

export default function ReviewsMarquee() {
  // Duplicate reviews to ensure seamless infinite scroll
  const duplicatedReviews = [...REVIEWS, ...REVIEWS];

  return (
    <section className={styles.reviewsSection}>
      <div className={styles.header}>
        <span className={styles.eyebrow}>Guest Experiences</span>
        <h2 className={`${styles.heading} font-display`}>Word on the <span className="font-accent">Street</span></h2>
      </div>

      <div className={styles.marqueeContainer}>
        <div className={styles.marqueeTrack}>
          {duplicatedReviews.map((review, index) => (
            <div key={`${review.id}-${index}`} className={styles.reviewCard}>
              <div className={styles.stars}>
                ★★★★★
              </div>
              <p className={styles.reviewText}>"{review.text}"</p>
              <p className={styles.author}>— {review.author}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
