"use client";

import React, { useState } from 'react';
import styles from './page.module.css';

const SUBJECTS = [
  { value: 'General Inquiry', icon: '💬' },
  { value: 'Table Reservation', icon: '🍽️' },
  { value: 'Private Event', icon: '🎉' },
  { value: 'Corporate Booking', icon: '🏢' },
  { value: 'Feedback', icon: '⭐' },
];

export default function ContactPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{ type: 'success' | 'error', message: string } | null>(null);
  const [selectedSubject, setSelectedSubject] = useState('General Inquiry');
  const [subjectOpen, setSubjectOpen] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSubmitStatus(null);
    
    const formData = new FormData(e.currentTarget);
    const data = {
      name: formData.get('name'),
      email: formData.get('email'),
      subject: selectedSubject,
      message: formData.get('message'),
    };

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (res.ok) {
        setSubmitStatus({ type: 'success', message: 'Thank you! Your message has been sent successfully.' });
        (e.target as HTMLFormElement).reset();
        setSelectedSubject('General Inquiry');
      } else {
        setSubmitStatus({ type: 'error', message: result.error || 'Failed to send message.' });
      }
    } catch (error) {
      setSubmitStatus({ type: 'error', message: 'An unexpected error occurred. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        <div className={styles.header}>
          <span className={styles.eyebrow}>Get in Touch</span>
          <h1 className={`${styles.heading} font-display`}>
            Reach <span className="font-accent">Out</span>
          </h1>
        </div>

        <div className={styles.contentGrid}>
          {/* Info Side */}
          <div className={styles.infoCol}>
            <div className={styles.infoBlock}>
              <h3 className={styles.infoTitle}>Location</h3>
              <p className={styles.infoText}>
                Major Sandeep Unnikrishnan Rd,<br />
                Yelahanka, Bengaluru,<br />
                Karnataka 560064
              </p>
            </div>

            <div className={styles.infoBlock}>
              <h3 className={styles.infoTitle}>Hours of Operation</h3>
              <ul className={styles.hoursList}>
                <li><span>Monday - Thursday</span><span>4:00 PM - 12:00 AM</span></li>
                <li><span>Friday - Sunday</span><span>12:00 PM - 1:00 AM</span></li>
              </ul>
            </div>

            <div className={styles.infoBlock}>
              <h3 className={styles.infoTitle}>Direct Contact</h3>
              <p className={styles.infoText}>
                <a href="tel:+917483392182" className={styles.link}>+91 74833 92182</a><br />
                <a href="mailto:reservations@culturerooftop.com" className={styles.link}>reservations@culturerooftop.com</a>
              </p>
            </div>
          </div>

          {/* Form Side */}
          <div className={styles.formCol}>
            <div className={styles.formCard}>
              <h2 className={styles.formTitle}>Send a Message</h2>
              <p className={styles.formSubtitle}>For private events, large group bookings, or general inquiries.</p>
              
              {submitStatus && (
                <div className={`${styles.statusMessage} ${styles[submitStatus.type]}`}>
                  {submitStatus.message}
                </div>
              )}

              <form onSubmit={handleSubmit} className={styles.form}>
                <div className={styles.inputGroup}>
                  <label htmlFor="name" className={styles.label}>Name</label>
                  <input 
                    type="text" 
                    id="name" 
                    name="name"
                    required
                    className={styles.input}
                  />
                </div>
                
                <div className={styles.inputGroup}>
                  <label htmlFor="email" className={styles.label}>Email Address</label>
                  <input 
                    type="email" 
                    id="email" 
                    name="email"
                    required
                    className={styles.input}
                  />
                </div>

                {/* Custom Subject Dropdown */}
                <div className={styles.inputGroup}>
                  <label className={styles.label}>Subject</label>
                  <div className={styles.customSelect} onClick={() => setSubjectOpen(!subjectOpen)}>
                    <div className={styles.selectDisplay}>
                      <span>{SUBJECTS.find(s => s.value === selectedSubject)?.icon} {selectedSubject}</span>
                      <span className={`${styles.chevron} ${subjectOpen ? styles.chevronOpen : ''}`}>▾</span>
                    </div>
                    {subjectOpen && (
                      <div className={styles.selectDropdown}>
                        {SUBJECTS.map(s => (
                          <div 
                            key={s.value} 
                            className={`${styles.selectOption} ${selectedSubject === s.value ? styles.selectOptionActive : ''}`}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSubject(s.value);
                              setSubjectOpen(false);
                            }}
                          >
                            <span className={styles.optionIcon}>{s.icon}</span>
                            <span>{s.value}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                
                <div className={styles.inputGroup}>
                  <label htmlFor="message" className={styles.label}>Message</label>
                  <textarea 
                    id="message" 
                    name="message"
                    rows={4} 
                    required
                    className={styles.textarea}
                  ></textarea>
                </div>
                
                <button 
                  type="submit" 
                  className={styles.submitBtn}
                  disabled={isSubmitting}
                >
                  {isSubmitting ? 'SENDING...' : 'SEND MESSAGE'}
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* Google Maps Embed */}
        <div className={styles.mapContainer}>
          <iframe
            src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3886.0!2d77.5614138!3d13.0977518!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3bae1945d8c5f009%3A0xa1ed55bd8e6e9832!2sCulture%20Rooftop%20Bar%20%26%20Kitchen!5e0!3m2!1sen!2sin!4v1700000000000"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            allowFullScreen
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            title="Culture Rooftop Bar & Kitchen Location"
          ></iframe>
        </div>
      </div>
    </div>
  );
}
