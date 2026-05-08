"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import styles from './ReservationModal.module.css';

interface Props { isOpen: boolean; onClose: () => void; }

export default function ReservationModal({ isOpen, onClose }: Props) {
  const [form, setForm] = useState({ name: '', email: '', phone: '', date: '', time: '', guests: '2', occasion: 'Casual Dining', notes: '' });
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  const handle = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setStatus(null);
    try {
      const r = await fetch('/api/reserve', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const d = await r.json();
      if (r.ok) { setStatus({ type: 'success', msg: 'Table reserved! Confirmation sent to your email.' }); setForm({ name: '', email: '', phone: '', date: '', time: '', guests: '2', occasion: 'Casual Dining', notes: '' }); }
      else setStatus({ type: 'error', msg: d.error || 'Something went wrong.' });
    } catch { setStatus({ type: 'error', msg: 'Network error.' }); }
    finally { setSubmitting(false); }
  };

  const tmrw = new Date(); tmrw.setDate(tmrw.getDate() + 1);
  const minDate = tmrw.toISOString().split('T')[0];
  const times = ['12:00 PM','1:00 PM','2:00 PM','4:00 PM','5:00 PM','6:00 PM','7:00 PM','8:00 PM','9:00 PM','10:00 PM','11:00 PM'];
  const guestOpts = [1,2,3,4,5,6,7,8,10,12,15,20];
  const occasions = ['Casual Dining','Birthday','Anniversary','Date Night','Business Dinner','Group Outing','Other'];

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div className={styles.backdrop} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
          <motion.div className={styles.modal} initial={{ opacity: 0, y: 50, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 50, scale: 0.95 }} transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }} onClick={(e) => e.stopPropagation()}>
            <button className={styles.closeBtn} onClick={onClose} aria-label="Close">
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M18 6L6 18M6 6l12 12" /></svg>
            </button>

            <div className={styles.header}>
              <span className={styles.eyebrow}>Reserve Your Experience</span>
              <h2 className={`${styles.title} font-display`}>Book a <span className="font-accent">Table</span></h2>
              <p className={styles.subtitle}>Secure your spot at Culture Rooftop</p>
            </div>

            {status && <div className={`${styles.statusMsg} ${styles[status.type]}`}>{status.type === 'success' ? '✓ ' : '✕ '}{status.msg}</div>}

            {status?.type !== 'success' && (
              <form onSubmit={submit} className={styles.form}>
                <div className={styles.row}>
                  <div className={styles.field}><label className={styles.label}>Full Name</label><input type="text" name="name" required value={form.name} onChange={handle} className={styles.input} placeholder="John Doe" /></div>
                  <div className={styles.field}><label className={styles.label}>Phone</label><input type="tel" name="phone" required value={form.phone} onChange={handle} className={styles.input} placeholder="+91 98765 43210" /></div>
                </div>
                <div className={styles.field}><label className={styles.label}>Email</label><input type="email" name="email" required value={form.email} onChange={handle} className={styles.input} placeholder="you@example.com" /></div>
                <div className={styles.row}>
                  <div className={styles.field}><label className={styles.label}>Date</label><input type="date" name="date" required min={minDate} value={form.date} onChange={handle} className={styles.input} /></div>
                  <div className={styles.field}><label className={styles.label}>Time</label><select name="time" required value={form.time} onChange={handle} className={styles.select}><option value="">Select time</option>{times.map(t => <option key={t} value={t}>{t}</option>)}</select></div>
                </div>
                <div className={styles.row}>
                  <div className={styles.field}><label className={styles.label}>Guests</label><select name="guests" required value={form.guests} onChange={handle} className={styles.select}>{guestOpts.map(n => <option key={n} value={String(n)}>{n} {n === 1 ? 'Guest' : 'Guests'}</option>)}</select></div>
                  <div className={styles.field}><label className={styles.label}>Occasion</label><select name="occasion" value={form.occasion} onChange={handle} className={styles.select}>{occasions.map(o => <option key={o} value={o}>{o}</option>)}</select></div>
                </div>
                <div className={styles.field}><label className={styles.label}>Special Requests</label><textarea name="notes" rows={2} value={form.notes} onChange={handle} className={styles.textarea} placeholder="Window seat, cake, etc." /></div>
                <button type="submit" className={styles.submitBtn} disabled={submitting}>{submitting ? 'RESERVING...' : 'CONFIRM RESERVATION'}</button>
              </form>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
