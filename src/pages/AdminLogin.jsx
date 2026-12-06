import { useState } from 'react';
import { Link, Navigate, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import Page from '../components/Page';
import Spinner from '../components/Spinner';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { isFirebaseConfigured } from '../lib/firebase';

const messages = {
  'auth/invalid-credential': 'That email and password don’t match an account.',
  'auth/invalid-email': 'Enter a valid email address.',
  'auth/too-many-requests': 'Too many attempts. Wait a few minutes, then try again.',
  'auth/network-request-failed': 'No connection. Check your internet and try again.',
};

export default function AdminLogin() {
  const { user, isAdmin, loading, login, logout, resetPassword } = useAuth();
  const toast = useToast();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  if (loading) return <Spinner label="Checking your account" />;
  if (user && isAdmin) return <Navigate to={location.state?.from || '/admin'} replace />;

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await login(email.trim(), password);
    } catch (err) {
      setError(messages[err.code] || err.message);
    } finally {
      setBusy(false);
    }
  };

  const forgot = async () => {
    if (!email.trim()) {
      setError('Enter your email above, then tap “Forgot password” again.');
      return;
    }
    try {
      await resetPassword(email.trim());
      toast('Password reset email sent');
    } catch (err) {
      setError(messages[err.code] || err.message);
    }
  };

  return (
    <Page title="Sign in" className="login">
      <motion.div
        className="login__card"
        initial={{ opacity: 0, y: 20, rotateX: 8 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 24 }}
      >
        <img src="/favicon.svg" alt="" width="52" height="52" className="login__logo" />
        <h1>Garage sign in</h1>
        <p className="muted">For admins who add and manage cars.</p>

        {!isFirebaseConfigured ? (
          <div className="notice">
            <p>
              Sign-in is off in demo mode. Add your Firebase keys to <code>.env.local</code> and restart the dev
              server.
            </p>
            <Link to="/admin" className="btn btn--dark">
              Look around the admin screens
            </Link>
          </div>
        ) : user && !isAdmin ? (
          <div className="notice">
            <p>
              You&rsquo;re signed in as <strong>{user.email}</strong>, but this account isn&rsquo;t an admin yet.
            </p>
            <p>
              In the Firebase console, open Firestore and create a document in the <code>admins</code> collection with
              this ID:
            </p>
            <code className="uid">{user.uid}</code>
            <button type="button" className="btn btn--quiet" onClick={logout}>
              Sign out
            </button>
          </div>
        ) : (
          <form onSubmit={submit} className="login__form">
            <div className="field">
              <label htmlFor="email">Email</label>
              <input id="email" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="field">
              <label htmlFor="password">Password</label>
              <input
                id="password"
                type="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <button type="submit" className="btn btn--dark btn--block" disabled={busy}>
              {busy ? 'Signing in…' : 'Sign in'}
            </button>
            <button type="button" className="link" onClick={forgot}>
              Forgot password
            </button>
          </form>
        )}
      </motion.div>
    </Page>
  );
}
