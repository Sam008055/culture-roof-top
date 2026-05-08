"use client";

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import styles from './page.module.css';

interface GalleryImage {
  id: string;
  src: string;
  alt: string;
  category?: string;
}

export default function GalleryPage() {
  const [images, setImages] = useState<GalleryImage[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Fetch gallery from Firestore
  useEffect(() => {
    const fetchGallery = async () => {
      try {
        const snap = await getDocs(collection(db, 'gallery'));
        const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as GalleryImage));
        setImages(data);
      } catch (err) {
        console.error('Failed to load gallery:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchGallery();
  }, []);

  const selectedImage = images.find(img => img.id === selectedId);

  return (
    <div className={styles.pageWrapper}>
      <div className={styles.container}>
        <div className={styles.header}>
          <span className={styles.eyebrow}>Visual Journey</span>
          <h1 className={`${styles.heading} font-display`}>The <span className="font-accent">Gallery</span></h1>
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>Loading gallery...</div>
        ) : images.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>Gallery images coming soon!</div>
        ) : (
          <div className={styles.grid}>
            {images.map((image) => (
              <motion.div 
                key={image.id}
                layoutId={`card-container-${image.id}`}
                className={styles.gridItem}
                onClick={() => setSelectedId(image.id)}
                whileHover={{ scale: 0.98 }}
                transition={{ duration: 0.3 }}
              >
                <Image 
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                  className={styles.image}
                />
                <div className={styles.imageOverlay}>
                  <span className={styles.overlayText}>VIEW</span>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedId && selectedImage && (
          <motion.div 
            className={styles.lightbox}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelectedId(null)}
          >
            <button 
              className={styles.closeBtn}
              onClick={(e) => { e.stopPropagation(); setSelectedId(null); }}
            >
              ✕
            </button>
            
            <motion.div 
              className={styles.lightboxContent}
              layoutId={`card-container-${selectedId}`}
              onClick={(e) => e.stopPropagation()}
            >
              <Image 
                src={selectedImage.src}
                alt={selectedImage.alt}
                fill
                sizes="100vw"
                className={styles.lightboxImage}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
