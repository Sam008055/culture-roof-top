"use client";

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import styles from './Navbar.module.css';

const NAV_LINKS = [
  { name: 'Home', href: '/' },
  { name: 'About', href: '/about' },
  { name: 'Menu', href: '/menu' },
  { name: 'Events', href: '/events' },
  { name: 'Gallery', href: '/gallery' },
  { name: 'Contact', href: '/contact' },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const pathname = usePathname();
  const { user, isAdmin, signInWithGoogle, logOut } = useAuth();
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown if clicked outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock body scroll when menu is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const toggleMenu = () => setIsOpen(!isOpen);

  return (
    <>
      <header className={`${styles.header} ${scrolled ? styles.scrolled : ''}`}>
        <div className={styles.container}>
          <Link href="/" className={styles.logo}>
            CULTURE
          </Link>

          {/* Desktop Nav (hidden on mobile, visible on desktop) */}
          <nav className={styles.desktopNav}>
            {NAV_LINKS.map((link) => (
              <Link 
                key={link.name} 
                href={link.href}
                className={`${styles.navLink} ${pathname === link.href ? styles.active : ''}`}
              >
                {link.name}
              </Link>
            ))}
          </nav>

          <div className={styles.actions}>
            {!user ? (
              <button className={styles.loginBtn} onClick={signInWithGoogle}>
                LOGIN
              </button>
            ) : (
              <div className={styles.userMenu} ref={dropdownRef}>
                <button 
                  className={styles.avatarBtn}
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                >
                  {user.photoURL ? (
                    <img src={user.photoURL} alt="User avatar" className={styles.avatarImg} />
                  ) : (
                    <div className={styles.avatarFallback}>{user.email?.[0].toUpperCase()}</div>
                  )}
                </button>
                
                <AnimatePresence>
                  {dropdownOpen && (
                    <motion.div 
                      className={styles.dropdown}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: 10 }}
                      transition={{ duration: 0.2 }}
                    >
                      <div className={styles.dropdownHeader}>
                        <p className={styles.dropdownName}>{user.displayName || 'Guest'}</p>
                        <p className={styles.dropdownEmail}>{user.email}</p>
                      </div>
                      <div className={styles.dropdownLinks}>
                        <Link href="/profile" className={styles.dropdownLink} onClick={() => setDropdownOpen(false)}>My Bookings</Link>
                        {isAdmin && (
                          <Link href="/admin" className={styles.dropdownLink} onClick={() => setDropdownOpen(false)}>Admin Dashboard</Link>
                        )}
                        <button 
                          className={styles.logoutBtn} 
                          onClick={() => {
                            logOut();
                            setDropdownOpen(false);
                          }}
                        >
                          Log Out
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
            
            <button 
              className={`${styles.hamburger} ${isOpen ? styles.open : ''}`}
              onClick={toggleMenu}
              aria-label="Toggle menu"
            >
              <span className={styles.bar}></span>
              <span className={styles.bar}></span>
              <span className={styles.bar}></span>
            </button>
          </div>
        </div>
      </header>

      {/* Full Screen Mobile/Hamburger Menu */}
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            className={styles.mobileMenu}
            initial={{ opacity: 0, y: '-100%' }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: '-100%', transition: { delay: 0.2, duration: 0.3 } }}
            transition={{ duration: 0.5, ease: [0.85, 0, 0.15, 1] }}
          >
            <div className={styles.mobileMenuInner}>
              <nav className={styles.mobileNav}>
                {NAV_LINKS.map((link, i) => (
                  <motion.div
                    key={link.name}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 20, transition: { duration: 0.2 } }}
                    transition={{ delay: 0.2 + (i * 0.1), duration: 0.4 }}
                  >
                    <Link 
                      href={link.href} 
                      className={`${styles.mobileNavLink} ${pathname === link.href ? styles.mobileActive : ''}`}
                      onClick={() => setIsOpen(false)}
                    >
                      {link.name}
                    </Link>
                  </motion.div>
                ))}
              </nav>

              <motion.div 
                className={styles.mobileFooter}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.6, duration: 0.4 }}
              >
                <p className={styles.address}>Major Sandeep Unnikrishnan Rd<br/>Yelahanka, Bengaluru</p>
                <a href="tel:+917483392182" className={styles.phone}>+91 74833 92182</a>
                <button className={styles.mobileCta}>RESERVE NOW</button>
              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
