'use client';

import { use } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { formatDbDisplayName } from '@/lib/formatters';

export default function DatabaseLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ dbName: string }>;
}) {
  const { dbName } = use(params);
  const router = useRouter();
  const pathname = usePathname();

  const handleGoUp = () => {
    const segments = pathname.split('/').filter(Boolean);
    if (segments.length > 1) {
      segments.pop();
      router.push('/' + segments.join('/'));
    } else {
      router.push('/');
    }
  };

  return (
    <div style={{ fontFamily: 'sans-serif', minHeight: '100vh', backgroundColor: '#f8fafc' }}>
      <header
        style={{
          backgroundColor: '#ffffff',
          borderBottom: '1px solid #e2e8f0',
          padding: '1rem 2rem',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <button
                type="button"
                onClick={handleGoUp}
                aria-label="Nazad"
                style={{
                color: '#475569',
                fontSize: '0.9rem',
                fontWeight: 500,
                padding: '0.45rem 0.75rem',
                backgroundColor: '#f1f5f9',
                borderRadius: '6px',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                border: '1px solid #cbd5e1',
                transition: 'background-color 0.2s ease',
                cursor: 'pointer',
                }}
            >
                <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.25"
                strokeLinecap="round"
                strokeLinejoin="round"
                >
                <line x1="19" y1="12" x2="5" y2="12" />
                <polyline points="12 19 5 12 12 5" />
                </svg>
            </button>

            <h2 style={{ margin: '0 0 0 50px', fontSize: '1.25rem', color: '#0f172a' }}>
                <span style={{ color: '#0070f3' }}>{formatDbDisplayName(dbName)}</span>
            </h2>
            </div>

        <nav style={{ display: 'flex', gap: '1rem' }}>
            {/* NAVBAR */}
        </nav>
      </header>

      <main style={{ margin: '0', padding: '0' }}>
        {children}
      </main>
    </div>
  );
}