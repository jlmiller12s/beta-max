'use client';

import { FormEvent, useEffect, useState } from 'react';
import styles from './page.module.css';

interface Prayer {
  id: string;
  title: string;
  body: string;
  scripture?: string;
  published: boolean;
  publishedDate?: string;
}

const STORAGE_KEY = 'prayer-cms-admin-key';

export default function AdminPage() {
  const [adminKey, setAdminKey] = useState('');
  const [prayers, setPrayers] = useState<Prayer[]>([]);
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [scripture, setScripture] = useState('');
  const [status, setStatus] = useState<string | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) setAdminKey(saved);
  }, []);

  async function loadPrayers(key = adminKey) {
    if (!key) return;

    const response = await fetch('/api/prayers', {
      headers: { 'x-admin-key': key },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.error ?? 'Could not load prayers.');
    }

    setPrayers(data.prayers);
  }

  async function handleConnect(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      await loadPrayers(adminKey);
      localStorage.setItem(STORAGE_KEY, adminKey);
      setStatus('Connected to CMS backend.');
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Unable to connect.';
      setStatus(message);
    }
  }

  async function handleCreate(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      const response = await fetch('/api/prayers', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-admin-key': adminKey,
        },
        body: JSON.stringify({ title, body, scripture }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? 'Could not create prayer.');
      }

      setTitle('');
      setBody('');
      setScripture('');
      setStatus('Prayer draft created.');
      await loadPrayers();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not create prayer.';
      setStatus(message);
    }
  }

  async function publishPrayer(id: string) {
    try {
      const response = await fetch(`/api/prayers/${id}/publish`, {
        method: 'POST',
        headers: { 'x-admin-key': adminKey },
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error ?? 'Could not publish prayer.');
      }

      setStatus('Prayer published for today.');
      await loadPrayers();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Could not publish prayer.';
      setStatus(message);
    }
  }

  return (
    <main className={styles.main}>
      <section className={styles.panel}>
        <h1>Prayer CMS</h1>
        <p>Use this dashboard to draft and publish daily prayers.</p>

        <form onSubmit={handleConnect} className={styles.form}>
          <label htmlFor="adminKey">Admin Key</label>
          <input
            id="adminKey"
            type="password"
            value={adminKey}
            onChange={(e) => setAdminKey(e.target.value)}
            placeholder="CMS_ADMIN_KEY"
            required
          />
          <button type="submit">Connect</button>
        </form>

        <form onSubmit={handleCreate} className={styles.form}>
          <h2>Create Draft</h2>
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Prayer title"
            required
          />
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            placeholder="Prayer body"
            rows={6}
            required
          />
          <input
            value={scripture}
            onChange={(e) => setScripture(e.target.value)}
            placeholder="Optional scripture reference"
          />
          <button type="submit">Save draft</button>
        </form>

        {status && <p className={styles.status}>{status}</p>}

        <div className={styles.list}>
          <h2>Existing Prayers</h2>
          {prayers.map((prayer) => (
            <article key={prayer.id} className={styles.item}>
              <h3>{prayer.title}</h3>
              <p>{prayer.body}</p>
              <p className={styles.meta}>
                {prayer.published
                  ? `Published on ${prayer.publishedDate}`
                  : 'Draft (not published)'}
              </p>
              {!prayer.published && (
                <button type="button" onClick={() => publishPrayer(prayer.id)}>
                  Publish now
                </button>
              )}
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
