'use client';

import { FormEvent, useState } from 'react';
import styles from './page.module.css';

interface Prayer {
  id: string;
  title: string;
  body: string;
  scripture?: string;
  publishedDate?: string;
}

export default function Home() {
  const [name, setName] = useState('');
  const [loggedIn, setLoggedIn] = useState(false);
  const [prayer, setPrayer] = useState<Prayer | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const response = await fetch('/api/prayers/today');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? 'Unable to load daily prayer.');
      }

      setPrayer(data.prayer);
      setLoggedIn(true);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Something went wrong.';
      setError(message);
    } finally {
      setLoading(false);
    }
  }

  if (!loggedIn) {
    return (
      <main className={styles.main}>
        <section className={styles.card}>
          <h1>Daily Prayer</h1>
          <p>Log in to receive today&apos;s prayer and reflection.</p>

          <form onSubmit={handleLogin} className={styles.form}>
            <label htmlFor="name">Name</label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your name"
              required
            />
            <button type="submit" disabled={loading}>
              {loading ? 'Opening...' : 'Log in'}
            </button>
          </form>

          {error && <p className={styles.error}>{error}</p>}

          <p className={styles.hint}>
            Need to update prayers? Visit <code>/admin</code>.
          </p>
        </section>
      </main>
    );
  }

  return (
    <main className={styles.main}>
      <section className={styles.card}>
        <h1>Welcome, {name}</h1>
        <p className={styles.date}>Published for {prayer?.publishedDate ?? 'today'}</p>

        {prayer ? (
          <article className={styles.prayer}>
            <h2>{prayer.title}</h2>
            <p>{prayer.body}</p>
            {prayer.scripture && <p className={styles.scripture}>{prayer.scripture}</p>}
          </article>
        ) : (
          <p>No prayer available yet.</p>
        )}
      </section>
    </main>
  );
}
