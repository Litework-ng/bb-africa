'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'framer-motion';
import styles from './SiteHeader.module.css';

const MENU_LINKS = [
  { href: '/startups', label: 'Startups' },
  { href: '/founders', label: 'Founders' },
  { href: '/investors', label: 'Investors' },
  { href: '/insights', label: 'Insights' },
];

export default function SiteHeader() {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const hoverCloseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isDesktop = useRef(false);

  const closeAll = useCallback(() => {
    setSearchOpen(false);
    setMenuOpen(false);
  }, []);

  useEffect(() => {
    const check = () => {
      isDesktop.current = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeAll();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [closeAll]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!searchOpen) return;
    const timer = setTimeout(() => searchInputRef.current?.focus(), 80);
    return () => clearTimeout(timer);
  }, [searchOpen]);

  useEffect(() => {
    document.body.style.overflow = searchOpen || menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [searchOpen, menuOpen]);

  useEffect(() => () => {
    if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
  }, []);

  const openSearch = () => {
    if (hoverCloseTimer.current) {
      clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
    setMenuOpen(false);
    setSearchOpen(true);
  };

  const scheduleCloseSearch = () => {
    if (!isDesktop.current) return;
    if (hoverCloseTimer.current) clearTimeout(hoverCloseTimer.current);
    hoverCloseTimer.current = setTimeout(() => setSearchOpen(false), 280);
  };

  const cancelCloseSearch = () => {
    if (hoverCloseTimer.current) {
      clearTimeout(hoverCloseTimer.current);
      hoverCloseTimer.current = null;
    }
  };

  return (
    <>
      <nav
        className={`${styles.siteNav} ${scrolled ? styles.isScrolled : ''} ${pathname === '/' ? styles.homeNav : ''}`}
        aria-label="Main navigation"
      >
        <div className={styles.navInner}>
          <Link href="/" className={styles.navLogo} onClick={closeAll} aria-label="BB Africa home">
            <Image
              src="https://bbafrica.sbs/wp-content/uploads/2026/04/BBA-Logo-White.svg"
              alt="BB Africa"
              width={42}
              height={42}
              priority
            />
          </Link>

          <div className={styles.navActions}>
            <div className={styles.navPill}>
              <button
                type="button"
                className={styles.navIconBtn}
                onClick={openSearch}
                onMouseEnter={() => {
                  if (isDesktop.current) openSearch();
                }}
                onMouseLeave={scheduleCloseSearch}
                aria-label="Search"
              >
                <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.3-4.3" />
                </svg>
              </button>

              <div className={styles.pillLinks}>
                {MENU_LINKS.map((link) => (
                  <Link key={link.label} href={link.href} onClick={closeAll}>
                    {link.label}
                  </Link>
                ))}
              </div>

              <Link href="/liststartup" className={styles.pillCta} onClick={closeAll}>
                List your startup
              </Link>

              <button
                type="button"
                className={`${styles.navIconBtn} ${styles.navMenuBtn}`}
                onClick={() => {
                  setSearchOpen(false);
                  setMenuOpen((value) => !value);
                }}
                aria-label={menuOpen ? 'Close menu' : 'Open menu'}
                aria-expanded={menuOpen}
              >
                <span className={styles.hamburger}>
                  <motion.span
                    animate={menuOpen ? { y: 6.6, rotate: 45 } : { y: 0, rotate: 0 }}
                    transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
                  />
                  <motion.span
                    animate={menuOpen ? { opacity: 0, scaleX: 0 } : { opacity: 1, scaleX: 1 }}
                    transition={{ duration: 0.18 }}
                  />
                  <motion.span
                    animate={menuOpen ? { y: -6.6, rotate: -45 } : { y: 0, rotate: 0 }}
                    transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
                  />
                </span>
              </button>
            </div>
          </div>
        </div>

        <AnimatePresence>
          {searchOpen && (
            <motion.div
              className={styles.searchOverlay}
              role="dialog"
              aria-modal="true"
              aria-label="Search"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.32, 0.72, 0, 1] }}
              onMouseEnter={cancelCloseSearch}
              onMouseLeave={scheduleCloseSearch}
              onClick={(event) => {
                if (event.target === event.currentTarget) setSearchOpen(false);
              }}
            >
              <motion.div
                className={styles.searchBar}
                initial={{ opacity: 0, scale: 0.55, x: 48, y: -4 }}
                animate={{ opacity: 1, scale: 1, x: 0, y: 0 }}
                exit={{ opacity: 0, scale: 0.6, x: 36, y: -2 }}
                transition={{ type: 'spring', stiffness: 420, damping: 32, mass: 0.7 }}
                style={{ originX: 1, originY: 0.5 }}
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className={styles.searchIcon} aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.3-4.3" />
                </svg>
                <input
                  ref={searchInputRef}
                  type="search"
                  placeholder="Search startups, founders, investors…"
                  className={styles.searchInput}
                />
                <button
                  type="button"
                  className={`${styles.navIconBtn} ${styles.searchClose}`}
                  onClick={() => setSearchOpen(false)}
                  aria-label="Close search"
                >
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                    <path d="M18 6L6 18M6 6l12 12" />
                  </svg>
                </button>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </nav>

      <AnimatePresence>
        {menuOpen && (
          <div className={styles.mobileMenu}>
            <motion.div
              className={styles.mobileMenuBackdrop}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.28, ease: [0.32, 0.72, 0, 1] }}
              onClick={() => setMenuOpen(false)}
            />
            <motion.div
              className={styles.mobileMenuPanel}
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.32, ease: [0.32, 0.72, 0, 1] }}
            >
              <nav className={styles.mobileMenuLinks} aria-label="Mobile navigation">
                {MENU_LINKS.map((link, index) => (
                  <motion.div
                    key={link.label}
                    initial={{ opacity: 0, x: -16 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    transition={{ duration: 0.3, delay: 0.05 + index * 0.05, ease: [0.32, 0.72, 0, 1] }}
                  >
                    <Link href={link.href} onClick={closeAll}>
                      {link.label}
                    </Link>
                  </motion.div>
                ))}
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.32, delay: 0.26, ease: [0.32, 0.72, 0, 1] }}
                >
                  <Link href="/liststartup" onClick={closeAll} className={styles.mobileCta}>
                    List your startup
                  </Link>
                </motion.div>
              </nav>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
