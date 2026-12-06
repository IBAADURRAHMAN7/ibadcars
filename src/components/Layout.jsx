import { Link, NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Icon from './Icon';
import { useAuth } from '../context/AuthContext';
import { site } from '../config/site';
import { isFirebaseConfigured } from '../lib/firebase';

function useTabs() {
  const { isAdmin } = useAuth();
  return [
    { to: '/', label: 'Home', icon: 'home', end: true },
    { to: '/stock', label: 'Stock', icon: 'grid' },
    isAdmin
      ? { to: '/admin', label: 'Garage', icon: 'garage' }
      : { to: '/admin/login', label: 'Sign in', icon: 'user' },
  ];
}

export function TopBar() {
  const tabs = useTabs();
  const { pathname } = useLocation();
  const onDark = pathname === '/';
  return (
    <header className={`topbar ${onDark ? 'topbar--dark' : ''}`}>
      <div className="topbar__inner">
        <Link to="/" className="brand" aria-label={`${site.name} home`}>
          <img src="/favicon.svg" alt="" width="30" height="30" />
          <span>{site.name}</span>
        </Link>
        <nav className="topbar__nav" aria-label="Main">
          {tabs.map((t) => (
            <NavLink key={t.to} to={t.to} end={t.end} className="topbar__link">
              {({ isActive }) => (
                <>
                  {t.label}
                  {isActive && <motion.span layoutId="topbar-underline" className="topbar__underline" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <a className="topbar__wa" href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">
          <Icon name="whatsapp" size={18} />
          <span>{site.phone}</span>
        </a>
      </div>
      {!isFirebaseConfigured && (
        <p className="demo-banner">Demo mode: showing sample cars. Add your Firebase keys to .env.local to go live.</p>
      )}
    </header>
  );
}

export function BottomNav() {
  const tabs = useTabs();
  const { pathname } = useLocation();
  // Like a pushed screen in a native app, detail and editor pages bring their own bottom bar.
  if (pathname.startsWith('/cars/') || pathname.startsWith('/admin/cars')) return null;
  return (
    <nav className="bottomnav" aria-label="Main">
      {tabs.map((t) => (
        <NavLink key={t.to} to={t.to} end={t.end} className="bottomnav__tab">
          {({ isActive }) => (
            <>
              {isActive && (
                <motion.span
                  layoutId="bottomnav-pill"
                  className="bottomnav__pill"
                  transition={{ type: 'spring', stiffness: 500, damping: 38 }}
                />
              )}
              <Icon name={t.icon} size={22} strokeWidth={isActive ? 2.1 : 1.7} />
              <span>{t.label}</span>
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer__inner">
        <div>
          <p className="footer__name">{site.name}</p>
          <p>{site.address}</p>
        </div>
        <div className="footer__contact">
          <a href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a>
          <a href={`https://wa.me/${site.whatsapp}`} target="_blank" rel="noreferrer">
            WhatsApp
          </a>
        </div>
      </div>
    </footer>
  );
}
