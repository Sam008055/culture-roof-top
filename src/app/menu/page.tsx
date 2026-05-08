"use client";

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import gsap from 'gsap';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase/config';
import styles from './page.module.css';

interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
  image?: string;
  isSpecial?: boolean;
}

export default function MenuPage() {
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [categories, setCategories] = useState<string[]>(['All']);
  const [activeCategory, setActiveCategory] = useState('All');
  const [filteredMenu, setFilteredMenu] = useState<MenuItem[]>([]);
  const [loading, setLoading] = useState(true);
  
  const headerRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Fetch menu from Firestore
  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const snap = await getDocs(collection(db, 'menu'));
        const data = snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as MenuItem));
        setMenuItems(data);
        // Build categories dynamically
        const cats = ['All', ...Array.from(new Set(data.map(item => item.category).filter(Boolean)))];
        setCategories(cats);
        setFilteredMenu(data);
      } catch (err) {
        console.error('Failed to load menu:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchMenu();
  }, []);

  useEffect(() => {
    if (loading) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        headerRef.current,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 1, ease: 'power3.out' }
      );
    });
    return () => ctx.revert();
  }, [loading]);

  useEffect(() => {
    if (activeCategory === 'All') {
      setFilteredMenu(menuItems);
    } else {
      setFilteredMenu(menuItems.filter(item => item.category === activeCategory));
    }
  }, [activeCategory, menuItems]);

  useEffect(() => {
    if (listRef.current && filteredMenu.length > 0) {
      gsap.fromTo(
        listRef.current.children,
        { y: 20, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.5, stagger: 0.05, ease: 'power2.out', clearProps: 'all' }
      );
    }
  }, [filteredMenu]);

  return (
    <div className={styles.pageWrapper}>
      {/* Hero Banner */}
      <div className={styles.heroBanner}>
        <div className={styles.heroOverlay}></div>
        <Image 
          src="https://images.unsplash.com/photo-1414235077428-338989a2e8c0?q=80&w=2070&auto=format&fit=crop"
          alt="Menu Hero"
          fill
          priority
          className={styles.heroImage}
        />
        <div className={styles.heroContent} ref={headerRef}>
          <span className={styles.eyebrow}>Culinary Art</span>
          <h1 className={`${styles.heading} font-display`}>The Menu</h1>
        </div>
      </div>

      <div className={styles.container}>
        {loading ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>Loading menu...</div>
        ) : menuItems.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '4rem 0', color: 'rgba(255,255,255,0.4)', fontStyle: 'italic' }}>Menu coming soon. Check back later!</div>
        ) : (
          <>
            {/* Category Tabs */}
            <div className={styles.tabsContainer}>
              <div className={styles.tabsTrack}>
                {categories.map(category => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`${styles.tabBtn} ${activeCategory === category ? styles.activeTab : ''}`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>

            {/* Menu List */}
            <div className={styles.menuGrid} ref={listRef}>
              {filteredMenu.map(item => (
                <div key={item.id} className={styles.menuItem}>
                  <div className={styles.itemHeader}>
                    <h3 className={styles.itemName}>
                      {item.name}
                      {item.isSpecial && <span className={styles.starIcon}>★</span>}
                    </h3>
                    <div className={styles.itemDottedLeader}></div>
                    <span className={styles.itemPrice}>₹{item.price}</span>
                  </div>
                  <p className={styles.itemDesc}>{item.description}</p>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
