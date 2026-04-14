import { useState } from 'react';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../services/api';
import styles from './Auth.module.css';

export default function ForgotPassword() {
  const [email,   setEmail]   = useState('');
  const [sent,    setSent]    = useState(false);
  const [tempPassword, setTempPassword] = useState('');
  const [error,   setError]   = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const res = await forgotPassword(email);
      setSent(true);
      // Get temp password from response (development mode)
      if (res.data.tempPassword) {
        setTempPassword(res.data.tempPassword);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  if (sent) {
    return (
      <div className={styles.wrapper}>
        <div className={styles.card}>
          <div className={styles.logo}>✉</div>
          <h1 className={styles.title}>Temporary Password Sent</h1>
          <p className={styles.subtitle}>
            If an account exists for <strong>{email}</strong>, a temporary
            password has been sent. It expires in <strong>15 minutes</strong>.
          </p>
          
          {tempPassword && (
            <div style={{
              backgroundColor: '#f0f4f8',
              border: '1px solid #d0dce6',
              borderRadius: '8px',
              padding: '1rem',
              margin: '1.5rem 0',
              textAlign: 'center'
            }}>
              <p style={{ fontSize: '0.85rem', color: '#666', marginBottom: '0.5rem' }}>
                Your temporary password:
              </p>
              <p style={{
                fontFamily: 'monospace',
                fontSize: '1.1rem',
                fontWeight: 'bold',
                color: '#1D9E75',
                letterSpacing: '1px',
                wordBreak: 'break-all'
              }}>
                {tempPassword}
              </p>
            </div>
          )}
          
          <p style={{ fontSize: '0.9rem', color: '#888', marginTop: '1rem' }}>
            👉 <strong>Next steps:</strong>
          </p>
          <ol style={{ fontSize: '0.9rem', color: '#888', textAlign: 'left', marginLeft: '1.5rem' }}>
            <li>Go to Login</li>
            <li>Use the temporary password above to sign in</li>
            <li>You'll be prompted to create a new password</li>
            <li>Sign in again with your new password</li>
          </ol>

          <p className={styles.footer} style={{ marginTop: '2rem' }}>
            <Link to="/login">→ Go to Sign In</Link>
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.wrapper}>
      <div className={styles.card}>
        <div className={styles.logo}>✦</div>
        <h1 className={styles.title}>Reset password</h1>
        <p className={styles.subtitle}>
          Enter your email and we'll send a temporary password
        </p>

        <form onSubmit={handleSubmit} className={styles.form}>
          <div className={styles.field}>
            <label className={styles.label}>Email</label>
            <input
              className={styles.input}
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
              disabled={loading}
            />
          </div>

          {error && <p className={styles.error}>{error}</p>}

          <button
            type="submit"
            className={styles.button}
            disabled={loading}
          >
            {loading ? 'Sending...' : 'Send temporary password'}
          </button>
        </form>

        <p className={styles.footer}>
          <Link to="/login">← Back to sign in</Link>
        </p>
      </div>
    </div>
  );
}