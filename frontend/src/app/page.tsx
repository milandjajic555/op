'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { formatDbDisplayName, sanitizeDbName } from '@/lib/formatters';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function DatabaseManager() {
  const router = useRouter();
  const [databases, setDatabases] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState<number>(0);
  const [loading, setLoading] = useState(false);

  // Modal states
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [newDbName, setNewDbName] = useState('');

  const searchInputRef = useRef<HTMLInputElement>(null);

  // 1. Fetch available databases
  const fetchDatabases = async () => {
    try {
      const res = await fetch(`${API_URL}/provisioning/databases`);
      const data = await res.json();
      if (Array.isArray(data)) {
        setDatabases(data);
      } else {
        setDatabases([]);
      }
    } catch (err) {
      console.error('Failed to load databases', err);
      setDatabases([]);
    }
  };

  useEffect(() => {
    fetchDatabases();
  }, []);

  // Filter databases based on search query
  const filteredDatabases = databases.filter((db) =>
    db.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Reset selected index when search query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [searchQuery]);

  // Navigate to the target database URL (e.g. /test1)
  const handleConnectDb = (dbName: string) => {
    if (!dbName) return;
    router.push(`/${dbName}`);
  };

  // Global Keyboard Navigation
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      if (filteredDatabases.length === 0 || showCreateModal || showDeleteModal) {
        return;
      }

      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev < filteredDatabases.length - 1 ? prev + 1 : 0));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : filteredDatabases.length - 1));
      } else if (e.key === 'Enter') {
        e.preventDefault();
        const targetDb = filteredDatabases[selectedIndex];
        if (targetDb) {
          handleConnectDb(targetDb);
        }
      }
    };

    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => {
      window.removeEventListener('keydown', handleGlobalKeyDown);
    };
  }, [filteredDatabases, selectedIndex, showCreateModal, showDeleteModal]);

  // Create database handler
  const handleCreateDb = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDbName.trim()) return;

    const formattedDbName = sanitizeDbName(newDbName);

    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/provisioning/create-db`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ dbName: formattedDbName }),
      });

      if (res.ok) {
        setNewDbName('');
        setShowCreateModal(false);
        await fetchDatabases();
      } else {
        const error = await res.json().catch(() => ({}));
        alert(error.message || 'Failed to create database');
      }
    } catch (err) {
      console.error('Error creating database:', err);
      alert('Unable to reach backend server.');
    } finally {
      setLoading(false);
    }
  };

  // Delete selected database handler
  const handleConfirmDelete = async () => {
    const dbToDelete = filteredDatabases[selectedIndex];
    if (!dbToDelete) return;

    try {
      const res = await fetch(`${API_URL}/provisioning/databases/${dbToDelete}`, {
        method: 'DELETE',
      });

      if (res.ok) {
        setShowDeleteModal(false);
        setSelectedIndex(0);
        await fetchDatabases();
      } else {
        const errorData = await res.json().catch(() => ({}));
        alert(errorData.message || 'Failed to delete database');
      }
    } catch (err) {
      console.error('Error deleting database:', err);
      alert('Unable to reach backend server.');
    }
  };

  const selectedDbName = filteredDatabases[selectedIndex] || null;

  useEffect(() => {
    searchInputRef.current?.focus();
  }, []);

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#ffffff',
        color: '#1e293b',
        padding: '2rem',
        fontFamily: 'sans-serif',
      }}
    >
      <div style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h1 style={{ color: '#0f172a', marginBottom: '1.5rem', fontWeight: 600 }}>
          Odabir baze podataka:
        </h1>

        {/* Top Bar: Search Input + Action Buttons */}
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '1.5rem' }}>
          <input
            ref={searchInputRef}
            type="text"
            placeholder="Pretraži..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              flex: 1,
              padding: '0.6rem 1rem',
              fontSize: '0.95rem',
              border: '1px solid #cbd5e1',
              borderRadius: '6px',
              backgroundColor: '#ffffff',
              color: '#0f172a',
              outline: 'none',
              boxShadow: '0 1px 2px rgba(0, 0, 0, 0.05)',
            }}
          />

          <button
            onClick={() => selectedDbName && handleConnectDb(selectedDbName)}
            disabled={!selectedDbName}
            style={{
              padding: '0.6rem 1.2rem',
              backgroundColor: selectedDbName ? '#2563eb' : '#e2e8f0',
              color: selectedDbName ? '#ffffff' : '#94a3b8',
              border: '1px solid ' + (selectedDbName ? '#2563eb' : '#cbd5e1'),
              borderRadius: '6px',
              fontWeight: 500,
              cursor: selectedDbName ? 'pointer' : 'not-allowed',
            }}
          >
            Izaberi
          </button>

          <button
            onClick={() => setShowCreateModal(true)}
            style={{
              padding: '0.6rem 1.2rem',
              backgroundColor: '#059669',
              color: '#ffffff',
              border: '1px solid #059669',
              borderRadius: '6px',
              fontWeight: 500,
              cursor: 'pointer',
            }}
          >
            Novi Klijent
          </button>

          <button
            onClick={() => setShowDeleteModal(true)}
            disabled={!selectedDbName}
            style={{
              padding: '0.6rem 1.2rem',
              backgroundColor: selectedDbName ? '#dc2626' : '#e2e8f0',
              color: selectedDbName ? '#ffffff' : '#94a3b8',
              border: '1px solid ' + (selectedDbName ? '#dc2626' : '#cbd5e1'),
              borderRadius: '6px',
              fontWeight: 500,
              cursor: selectedDbName ? 'pointer' : 'not-allowed',
            }}
          >
            Izbriši
          </button>
        </div>

        {/* Database List */}
        <div
          style={{
            border: '1px solid #e2e8f0',
            borderRadius: '6px',
            backgroundColor: '#ffffff',
            boxShadow: '0 1px 3px rgba(0, 0, 0, 0.05)',
            overflow: 'hidden',
          }}
        >
          {filteredDatabases.length === 0 ? (
            <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
              Nema pronađenih baza podataka.
            </div>
          ) : (
            <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
              {filteredDatabases.map((db, index) => {
                const isSelected = index === selectedIndex;
                return (
                  <li
                    key={db}
                    onClick={() => setSelectedIndex(index)}
                    onDoubleClick={() => handleConnectDb(db)}
                    style={{
                      padding: '0.85rem 1.2rem',
                      backgroundColor: isSelected ? '#eff6ff' : '#ffffff',
                      color: isSelected ? '#1d4ed8' : '#1e293b',
                      borderBottom: '1px solid #f1f5f9',
                      cursor: 'pointer',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      fontWeight: isSelected ? 600 : 400,
                      borderLeft: isSelected ? '4px solid #2563eb' : '4px solid transparent',
                    }}
                  >
                    <span>{formatDbDisplayName(db)}</span>
                    {isSelected && (
                      <span style={{ fontSize: '0.8rem', color: '#2563eb', fontWeight: 500 }}>
                        Pritisnite Enter ↵
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* MODAL 1: Create New Database */}
        {showCreateModal && (
          <div style={modalOverlayStyle}>
            <div style={modalContentStyle}>
              <h3 style={{ margin: 0, color: '#0f172a' }}>Nova baza podataka</h3>
              <form onSubmit={handleCreateDb}>
                <input
                  type="text"
                  placeholder="Naziv"
                  value={newDbName}
                  onChange={(e) => setNewDbName(e.target.value)}
                  autoFocus
                  style={{
                    width: '100%',
                    padding: '0.6rem',
                    marginTop: '1rem',
                    marginBottom: '1.5rem',
                    boxSizing: 'border-box',
                    border: '1px solid #cbd5e1',
                    borderRadius: '6px',
                    color: '#0f172a',
                    backgroundColor: '#ffffff',
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                  <button
                    type="button"
                    onClick={() => setShowCreateModal(false)}
                    style={buttonSecondaryStyle}
                  >
                    Otkaži
                  </button>
                  <button type="submit" disabled={loading} style={buttonPrimaryStyle}>
                    {loading ? 'Kreiranje...' : 'Kreiraj'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* MODAL 2: Confirm Delete */}
        {showDeleteModal && (
          <div style={modalOverlayStyle}>
            <div style={modalContentStyle}>
              <h3 style={{ margin: 0, color: '#0f172a' }}>Potvrdi brisanje</h3>
              <p style={{ margin: '1rem 0', color: '#475569' }}>
                Da li ste sigurni da želite obrisati bazu podataka{' '}
                <strong style={{ color: '#0f172a' }}>
                  {selectedDbName ? formatDbDisplayName(selectedDbName) : ''}
                </strong>
                ?
              </p>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                <button
                  type="button"
                  onClick={() => setShowDeleteModal(false)}
                  style={buttonSecondaryStyle}
                >
                  Otkaži
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  style={{
                    ...buttonPrimaryStyle,
                    backgroundColor: '#dc2626',
                    border: '1px solid #dc2626',
                  }}
                >
                  Obriši
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

// Inline Styles for Classic Light Theme Modals & Buttons
const modalOverlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(15, 23, 42, 0.4)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};

const modalContentStyle: React.CSSProperties = {
  backgroundColor: '#ffffff',
  padding: '1.75rem',
  borderRadius: '8px',
  width: '400px',
  maxWidth: '90%',
  boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1), 0 4px 6px -2px rgba(0, 0, 0, 0.05)',
  border: '1px solid #e2e8f0',
};

const buttonPrimaryStyle: React.CSSProperties = {
  padding: '0.5rem 1rem',
  backgroundColor: '#2563eb',
  color: '#ffffff',
  border: '1px solid #2563eb',
  borderRadius: '6px',
  fontWeight: 500,
  cursor: 'pointer',
};

const buttonSecondaryStyle: React.CSSProperties = {
  padding: '0.5rem 1rem',
  backgroundColor: '#ffffff',
  color: '#475569',
  border: '1px solid #cbd5e1',
  borderRadius: '6px',
  fontWeight: 500,
  cursor: 'pointer',
};