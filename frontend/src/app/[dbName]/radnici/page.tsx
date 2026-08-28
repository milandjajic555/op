'use client';

import { useEffect, useState, use, useRef } from 'react';
import { Search, Plus, AlertCircle, X, Trash2 } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface Radnik {
  id: number | string;
  sifra: number | '';
  ime: string;
  prezime: string;
  jmbg: string;
  adresa?: string;
  opstinaPrebivalistaId?: number;
  opstinaPrebivalistaNaziv?: string;
  strucnaSpremaId?: number;
  strucnaSpremaNaziv?: string;
  radnoMjestoId?: number;
  radnoMjestoNaziv?: string;
  ziroRacun?: string;
  bankaId?: number;
  bankaNaziv?: string;
  isNew?: boolean;
}

export default function RadniciListPage({ params }: { params: Promise<{ dbName: string }> }) {
  const { dbName } = use(params);
  const [radnici, setRadnici] = useState<Radnik[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, Record<string, string>>>({});
  const [savingIds, setSavingIds] = useState<Record<string | number, boolean>>({});

  const firstInputRef = useRef<HTMLInputElement>(null);
  const lookupSearchInputRef = useRef<HTMLInputElement>(null);
  const lastFocusedElementRef = useRef<HTMLButtonElement | null>(null);

  const [popoverConfig, setPopoverConfig] = useState<{
    isOpen: boolean;
    tableKey: string | null;
    typeLabel: string;
    activeRadnik: Radnik | null;
    activeField: string | null;
    items: any[];
    lookupSearchTerm: string;
    selectedIndex: number;
    newItemData: Record<string, any>;
    popoverError?: string;
    coords: { top: number; left: number };
  }>({
    isOpen: false,
    tableKey: null,
    typeLabel: '',
    activeRadnik: null,
    activeField: null,
    items: [],
    lookupSearchTerm: '',
    selectedIndex: 0,
    newItemData: {},
    popoverError: '',
    coords: { top: 0, left: 0 },
  });

  const popoverRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (popoverRef.current && !popoverRef.current.contains(event.target as Node)) {
        setPopoverConfig(prev => ({ ...prev, isOpen: false, activeRadnik: null, activeField: null }));
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (popoverConfig.isOpen) {
      setTimeout(() => {
        if (lookupSearchInputRef.current) {
          lookupSearchInputRef.current.focus();
        }
      }, 50);
    } else {
      if (lastFocusedElementRef.current) {
        lastFocusedElementRef.current.focus();
      }
    }
  }, [popoverConfig.isOpen]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [radniciRes, opstineRes, spremeRes, radnaMjestaRes, bankeRes] = await Promise.all([
          fetch(`${API_URL}/api/radnici`, { headers: { 'x-tenant-id': dbName } }),
          fetch(`${API_URL}/api/lookup/opstina`, { headers: { 'x-tenant-id': dbName } }).catch(() => null),
          fetch(`${API_URL}/api/lookup/strucnaSprema`, { headers: { 'x-tenant-id': dbName } }).catch(() => null),
          fetch(`${API_URL}/api/lookup/radnoMjesto`, { headers: { 'x-tenant-id': dbName } }).catch(() => null),
          fetch(`${API_URL}/api/lookup/banke`, { headers: { 'x-tenant-id': dbName } }).catch(() => null),
        ]);

        if (!radniciRes.ok) throw new Error('Greška pri dohvaćanju radnika');

        const radniciData = await radniciRes.json();
        const rawRadnici = Array.isArray(radniciData) ? radniciData : radniciData.radnici || [];

        const opstine = opstineRes && opstineRes.ok ? await opstineRes.json() : [];
        const spreme = spremeRes && spremeRes.ok ? await spremeRes.json() : [];
        const radnaMjesta = radnaMjestaRes && radnaMjestaRes.ok ? await radnaMjestaRes.json() : [];
        const banke = bankeRes && bankeRes.ok ? await bankeRes.json() : [];

        const opstineList = Array.isArray(opstine) ? opstine : opstine.data || [];
        const spremeList = Array.isArray(spreme) ? spreme : spreme.data || [];
        const radnaMjestaList = Array.isArray(radnaMjesta) ? radnaMjesta : radnaMjesta.data || [];
        const bankeList = Array.isArray(banke) ? banke : banke.data || [];

        const enriched = rawRadnici.map((r: any) => ({
          ...r,
          opstinaPrebivalistaNaziv: r.opstinaPrebivalistaNaziv || opstineList.find((o: any) => o.id === r.opstinaPrebivalistaId)?.naziv || '',
          strucnaSpremaNaziv: r.strucnaSpremaNaziv || spremeList.find((s: any) => s.id === r.strucnaSpremaId)?.naziv || '',
          radnoMjestoNaziv: r.radnoMjestoNaziv || radnaMjestaList.find((rm: any) => rm.id === r.radnoMjestoId)?.naziv || '',
          bankaNaziv: r.bankaNaziv || bankeList.find((b: any) => b.id === r.bankaId)?.naziv || '',
        }));

        setRadnici(enriched);
      } catch (err: any) {
        setError(err.message || 'Došlo je do greške');
      } finally {
        setLoading(false);
      }
    };

    if (dbName) fetchData();
  }, [dbName]);

  const handleAddEmptyRow = () => {
    const existingSifre = radnici.map(r => Number(r.sifra)).filter(s => !isNaN(s) && s > 0);
    const nextSifra = existingSifre.length > 0 ? Math.max(...existingSifre) + 1 : 1;

    const newRadnik: Radnik = {
      id: `temp-${Date.now()}`,
      sifra: nextSifra,
      ime: '',
      prezime: '',
      jmbg: '',
      adresa: '',
      ziroRacun: '',
      isNew: true,
    };

    setRadnici((prev) => [newRadnik, ...prev]);

    setTimeout(() => {
      if (firstInputRef.current) {
        firstInputRef.current.focus();
        firstInputRef.current.select();
      }
    }, 50);
  };

  const validateRequiredFields = (r: Radnik) => {
    const errors: Record<string, string> = {};
    if (!r.sifra && r.sifra !== 0) errors.sifra = 'Šifra je obavezna';
    if (!r.ime || !r.ime.trim()) errors.ime = 'Ime je obavezno';
    if (!r.prezime || !r.prezime.trim()) errors.prezime = 'Prezime je obavezno';
    if (!r.jmbg || !r.jmbg.trim()) errors.jmbg = 'JMBG je obavezan';
    if (!r.opstinaPrebivalistaId) errors.opstina = 'Opština je obavezna';
    if (!r.strucnaSpremaId) errors.strucnaSprema = 'Stručna sprema je obavezna';
    return errors;
  };

  const handleCellChange = (id: number | string, field: keyof Radnik, value: string) => {
    if (field === 'jmbg') {
      const sanitized = value.replace(/\D/g, '');
      if (sanitized.length > 13) return;
      value = sanitized;
    }

    if (field === 'ziroRacun' && value.length > 20) {
      setFieldErrors((prev) => ({
        ...prev,
        [id]: { ...(prev[id] || {}), [field]: 'Maksimalno 20 karaktera dozvoljeno!' }
      }));
      return;
    } else {
      setFieldErrors((prev) => {
        if (!prev[id]) return prev;
        const copy = { ...prev[id] };
        delete copy[field];
        return { ...prev, [id]: copy };
      });
    }

    setRadnici((prev) =>
      prev.map((r) => {
        if (r.id === id) {
          const updated = { ...r, [field]: value };
          
          if (updated.isNew) {
            const errors = validateRequiredFields(updated);
            if (Object.keys(errors).length === 0 && !savingIds[id]) {
              saveRadnikDirectly(updated);
            }
          }

          return updated;
        }
        return r;
      })
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, radnik: Radnik) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      e.currentTarget.blur();
      saveRadnikDirectly(radnik);
    }
  };

  const handleCellBlur = (radnik: Radnik) => {
    if (radnik.isNew) {
      const errors = validateRequiredFields(radnik);
      if (Object.keys(errors).length > 0) {
        setFieldErrors((prev) => ({ ...prev, [radnik.id]: { ...(prev[radnik.id] || {}), ...errors } }));
        return;
      }
    }

    if (radnik.sifra === '' || radnik.sifra === undefined) {
      setFieldErrors((prev) => ({
        ...prev,
        [radnik.id]: { ...(prev[radnik.id] || {}), sifra: 'Šifra ne smije biti prazna!' }
      }));
      return;
    }
    
    setTimeout(() => {
      saveRadnikDirectly(radnik);
    }, 150);
  };

  const saveRadnikDirectly = async (currentRadnik: Radnik) => {
    if (!currentRadnik) return;

    if (currentRadnik.isNew) {
      const errors = validateRequiredFields(currentRadnik);
      if (Object.keys(errors).length > 0) {
        setFieldErrors((prev) => ({ ...prev, [currentRadnik.id]: { ...(prev[currentRadnik.id] || {}), ...errors } }));
        return;
      }
    }

    const radnikId = currentRadnik.id;
    setSavingIds(prev => ({ ...prev, [radnikId]: true }));

    try {
      if (currentRadnik.isNew) {
        const res = await fetch(`${API_URL}/api/radnici`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-tenant-id': dbName,
          },
          body: JSON.stringify({
            sifra: currentRadnik.sifra !== '' ? Number(currentRadnik.sifra) : 0,
            ime: currentRadnik.ime || '',
            prezime: currentRadnik.prezime || '',
            jmbg: currentRadnik.jmbg || '',
            adresa: currentRadnik.adresa || null,
            opstinaPrebivalistaId: currentRadnik.opstinaPrebivalistaId ? Number(currentRadnik.opstinaPrebivalistaId) : null,
            strucnaSpremaId: currentRadnik.strucnaSpremaId ? Number(currentRadnik.strucnaSpremaId) : null,
            radnoMjestoId: currentRadnik.radnoMjestoId ? Number(currentRadnik.radnoMjestoId) : null,
            ziroRacun: currentRadnik.ziroRacun || null,
            bankaId: currentRadnik.bankaId ? Number(currentRadnik.bankaId) : null,
          }),
        });

        if (res.ok) {
          const savedData = await res.json();
          const savedRadnik = Array.isArray(savedData) ? savedData[0] : savedData.radnik || savedData;
          setRadnici((prev) =>
            prev.map((r) => (r.id === radnikId ? { ...r, ...savedRadnik, id: savedRadnik.id || r.id, isNew: false } : r))
          );
          setFieldErrors((prev) => {
            const copy = { ...prev };
            delete copy[radnikId];
            return copy;
          });
        } else {
          const errData = await res.json().catch(() => ({}));
          console.error('Server error pri POST:', errData);
          setFieldErrors((prev) => ({
            ...prev,
            [radnikId]: { ...(prev[radnikId] || {}), opsti: errData.message || 'Greška pri čuvanju na serveru' }
          }));
        }
      } else {
        const res = await fetch(`${API_URL}/api/radnici/${currentRadnik.id}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'x-tenant-id': dbName,
          },
          body: JSON.stringify({
            sifra: currentRadnik.sifra !== '' ? Number(currentRadnik.sifra) : null,
            ime: currentRadnik.ime || '',
            prezime: currentRadnik.prezime || '',
            jmbg: currentRadnik.jmbg || '',
            adresa: currentRadnik.adresa || null,
            opstinaPrebivalistaId: currentRadnik.opstinaPrebivalistaId ? Number(currentRadnik.opstinaPrebivalistaId) : null,
            strucnaSpremaId: currentRadnik.strucnaSpremaId ? Number(currentRadnik.strucnaSpremaId) : null,
            radnoMjestoId: currentRadnik.radnoMjestoId ? Number(currentRadnik.radnoMjestoId) : null,
            ziroRacun: currentRadnik.ziroRacun || null,
            bankaId: currentRadnik.bankaId ? Number(currentRadnik.bankaId) : null,
          }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          console.error('Server error pri PATCH:', errData);
        }
      }
    } catch (err) {
      console.error('Greška pri čuvanju radnika:', err);
    } finally {
      setSavingIds(prev => ({ ...prev, [radnikId]: false }));
    }
  };

  const handleDeleteRadnik = async (radnik: Radnik) => {
    if (radnik.isNew) {
      setRadnici((prev) => prev.filter((r) => r.id !== radnik.id));
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[radnik.id];
        return copy;
      });
      return;
    }

    if (!confirm(`Da li ste sigurni da želite obrisati radnika: ${radnik.ime} ${radnik.prezime}?`)) return;

    try {
      const res = await fetch(`${API_URL}/api/radnici/${radnik.id}`, {
        method: 'DELETE',
        headers: { 'x-tenant-id': dbName },
      });

      if (res.ok) {
        setRadnici((prev) => prev.filter((r) => r.id !== radnik.id));
      } else {
        alert('Greška pri brisanju radnika.');
      }
    } catch (err) {
      console.error('Greška pri brisanju:', err);
    }
  };

  const openLookupPopover = async (e: React.MouseEvent<HTMLElement> | React.KeyboardEvent<HTMLElement>, radnik: Radnik, fieldName: string, tableKey: string, typeLabel: string) => {
    e.stopPropagation();

    if (popoverConfig.isOpen && popoverConfig.activeRadnik?.id === radnik.id && popoverConfig.activeField === fieldName) {
      return;
    }

    lastFocusedElementRef.current = e.currentTarget as HTMLButtonElement;
    const rect = e.currentTarget.getBoundingClientRect();
    const spaceBelow = window.innerHeight - rect.bottom;
    const topPos = spaceBelow < 350 ? rect.top + window.scrollY - 350 : rect.bottom + window.scrollY + 4;
    const leftPos = Math.min(rect.left + window.scrollX, window.innerWidth - 380);

    setPopoverConfig({
      isOpen: true,
      tableKey,
      typeLabel,
      activeRadnik: radnik,
      activeField: fieldName,
      items: [],
      lookupSearchTerm: '',
      selectedIndex: 0,
      newItemData: {},
      popoverError: 'Učitavanje...',
      coords: { top: topPos, left: leftPos },
    });

    const possibleKeys = [
      tableKey,
      tableKey.replace('-', '_'),
      tableKey.replace('_', '-'),
      tableKey === 'strucnaSprema' ? 'strucnaSprema' : tableKey,
      tableKey === 'radnoMjesto' ? 'radnoMjesto' : tableKey,
      tableKey === 'opstina' ? 'opstina' : tableKey,
      tableKey === 'banke' ? 'banke' : tableKey
    ];

    let successData = null;
    for (const key of possibleKeys) {
      try {
        const res = await fetch(`${API_URL}/api/lookup/${key}`, {
          headers: { 'x-tenant-id': dbName },
        });
        if (res.ok) {
          const items = await res.json();
          successData = Array.isArray(items) ? items : items.data || [];
          break;
        }
      } catch (err) {
        // Nastavi dalje
      }
    }

    if (successData !== null) {
      let currentSelectedId = null;
      if (fieldName === 'opstina') currentSelectedId = radnik.opstinaPrebivalistaId;
      else if (fieldName === 'strucnaSprema') currentSelectedId = radnik.strucnaSpremaId;
      else if (fieldName === 'radnoMjesto') currentSelectedId = radnik.radnoMjestoId;
      else if (fieldName === 'banka') currentSelectedId = radnik.bankaId;

      let initialIndex = 0;
      if (currentSelectedId) {
        const foundIdx = successData.findIndex((item: any) => item.id === currentSelectedId);
        if (foundIdx !== -1) initialIndex = foundIdx;
      }

      setPopoverConfig(prev => ({
        ...prev,
        items: successData,
        selectedIndex: initialIndex,
        popoverError: '',
      }));
    } else {
      setPopoverConfig(prev => ({
        ...prev,
        items: [],
        popoverError: `Nije moguće učitati šifrarnik (${tableKey}).`,
      }));
    }
  };

  const selectLookupItem = async (item: any) => {
    const { activeRadnik, tableKey } = popoverConfig;
    if (!activeRadnik || !tableKey || !item) return;

    let fieldNaziv: keyof Radnik = 'opstinaPrebivalistaNaziv';
    let fieldId: keyof Radnik = 'opstinaPrebivalistaId';
    let errorKey = 'opstina';

    if (tableKey.includes('strucn') || tableKey.includes('sprem')) {
      fieldNaziv = 'strucnaSpremaNaziv';
      fieldId = 'strucnaSpremaId';
      errorKey = 'strucnaSprema';
    } else if (tableKey.includes('radn') || tableKey.includes('mjest')) {
      fieldNaziv = 'radnoMjestoNaziv';
      fieldId = 'radnoMjestoId';
    } else if (tableKey.includes('bank')) {
      fieldNaziv = 'bankaNaziv';
      fieldId = 'bankaId';
    }

    let updatedRadnik: Radnik | null = null;

    setFieldErrors((prev) => {
      if (!prev[activeRadnik.id]) return prev;
      const copy = { ...prev[activeRadnik.id] };
      delete copy[errorKey];
      return { ...prev, [activeRadnik.id]: copy };
    });

    setRadnici((prev) =>
      prev.map((r) => {
        if (r.id === activeRadnik.id) {
          updatedRadnik = {
            ...r,
            [fieldId]: item.id,
            [fieldNaziv]: item.naziv
          };
          return updatedRadnik;
        }
        return r;
      })
    );

    setPopoverConfig(prev => ({ ...prev, isOpen: false, activeRadnik: null, activeField: null }));

    if (updatedRadnik) {
      setTimeout(() => {
        saveRadnikDirectly(updatedRadnik!);
      }, 50);
    }
  };

  const createNewLookupItem = async (e: React.FormEvent) => {
    e.preventDefault();
    const { tableKey, newItemData } = popoverConfig;
    if (!tableKey || Object.keys(newItemData).length === 0) return;

    try {
      const res = await fetch(`${API_URL}/api/lookup`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'x-tenant-id': dbName },
        body: JSON.stringify({ tableKey, ...newItemData }),
      });

      if (res.ok) {
        const newItem = await res.json();
        const savedItem = Array.isArray(newItem) ? newItem[0] : newItem;
        
        setPopoverConfig(prev => ({
          ...prev,
          items: [...prev.items, savedItem],
          selectedIndex: prev.items.length,
          newItemData: {}
        }));

        await selectLookupItem(savedItem);
      } else {
        alert('Greška pri kreiranju nove stavke.');
      }
    } catch (err) {
      console.error('Greška:', err);
    }
  };

  const filteredRadnici = radnici.filter(r => 
    `${r.ime || ''} ${r.prezime || ''}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (r.jmbg || '').includes(searchTerm) ||
    String(r.sifra || '').includes(searchTerm)
  );

  const sampleItem = popoverConfig.items[0] || {};
  const availableKeys = Object.keys(sampleItem).filter(k => k !== 'id');

  const filteredLookupItems = popoverConfig.items.filter(item =>
    Object.values(item).some(val => 
      String(val || '').toLowerCase().includes((popoverConfig.lookupSearchTerm || '').toLowerCase())
    )
  );

  const handlePopoverKeyDown = (e: React.KeyboardEvent) => {
    if (filteredLookupItems.length === 0) return;

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setPopoverConfig(prev => ({
        ...prev,
        selectedIndex: Math.min(prev.selectedIndex + 1, filteredLookupItems.length - 1)
      }));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setPopoverConfig(prev => ({
        ...prev,
        selectedIndex: Math.max(prev.selectedIndex - 1, 0)
      }));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      const selected = filteredLookupItems[popoverConfig.selectedIndex];
      if (selected) {
        selectLookupItem(selected);
      }
    }
  };

  const formatCellValue = (key: string, value: any) => {
    if (typeof value === 'boolean') {
      return value ? 'DA' : 'NE';
    }
    if (value === null || value === undefined) {
      return '-';
    }
    return String(value);
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col relative">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm w-full">
        <h1 className="text-2xl font-bold text-slate-800">Spisak radnika</h1>
        <button
          onClick={handleAddEmptyRow}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition shadow-sm cursor-pointer"
        >
          <Plus size={18} /> Dodaj novog radnika
        </button>
      </header>

      <div className="bg-white border-b border-slate-200 px-6 py-3 flex flex-wrap gap-4 items-center justify-between w-full">
        <div className="flex items-center gap-3 w-full md:w-96">
          <div className="relative w-full">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-400">
              <Search size={18} />
            </span>
            <input
              type="text"
              placeholder="Pretraži po šifri, imenu, prezimenu ili JMBG-u..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              spellCheck={false}
              className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:bg-white transition text-slate-900"
            />
          </div>
        </div>
      </div>

      <main className="w-full flex-1">
        {loading && <div className="flex justify-center items-center py-20 text-slate-500">Učitavanje radnika...</div>}
        {error && <div className="mb-4 p-4 bg-red-50 border border-red-200 text-red-700 rounded-lg flex items-center gap-2"><AlertCircle size={20} /> {error}</div>}

        {!loading && !error && (
          <div className="w-full bg-white shadow-sm border border-slate-200 overflow-hidden">
            <div className="w-full overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-100 text-slate-700 font-semibold border-b border-slate-200 text-xs">
                    <th className="p-2.5 w-16 whitespace-nowrap border-r border-slate-200">Šifra</th>
                    <th className="p-2.5 w-32 whitespace-nowrap border-r border-slate-200">Ime</th>
                    <th className="p-2.5 w-32 whitespace-nowrap border-r border-slate-200">Prezime</th>
                    <th className="p-2.5 w-36 whitespace-nowrap border-r border-slate-200">JMBG</th>
                    <th className="p-2.5 w-48 whitespace-nowrap border-r border-slate-200">Adresa</th>
                    <th className="p-2.5 w-40 whitespace-nowrap border-r border-slate-200">Opština prebivališta</th>
                    <th className="p-2.5 w-40 whitespace-nowrap border-r border-slate-200">Stručna sprema</th>
                    <th className="p-2.5 w-40 whitespace-nowrap border-r border-slate-200">Radno mjesto</th>
                    <th className="p-2.5 w-36 whitespace-nowrap border-r border-slate-200">Žiro račun</th>
                    <th className="p-2.5 w-36 whitespace-nowrap border-r border-slate-200">Banka</th>
                    <th className="p-2.5 w-20 text-center">Akcije</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredRadnici.length === 0 ? (
                    <tr><td colSpan={11} className="p-8 text-center text-slate-500">Nema pronađenih radnika. Kliknite na &quot;Dodaj novog radnika&quot; za unos.</td></tr>
                  ) : (
                    filteredRadnici.map((r, index) => {
                      const hasSifraErr = r.isNew && (!r.sifra && r.sifra !== 0 || fieldErrors[r.id]?.sifra);
                      const hasImeErr = r.isNew && (!r.ime || !r.ime.trim());
                      const hasPrezimeErr = r.isNew && (!r.prezime || !r.prezime.trim());
                      const hasJmbgErr = r.isNew && (!r.jmbg || !r.jmbg.trim());
                      const hasOpstinaErr = r.isNew && !r.opstinaPrebivalistaId;
                      const hasSpremaErr = r.isNew && !r.strucnaSpremaId;

                      return (
                        <tr key={r.id} className="hover:bg-blue-50/30 transition group">
                          <td className="p-1 border-r border-slate-200 bg-slate-50/50 relative">
                            <input
                              ref={index === 0 && r.isNew ? firstInputRef : null}
                              type="number"
                              value={r.sifra || ''}
                              onChange={(e) => handleCellChange(r.id, 'sifra', e.target.value)}
                              onBlur={() => handleCellBlur(r)}
                              onKeyDown={(e) => handleKeyDown(e, r)}
                              spellCheck={false}
                              className={`w-full bg-transparent px-2 py-1.5 focus:bg-white focus:ring-1 focus:outline-none rounded font-semibold text-xs ${
                                hasSifraErr ? 'border border-red-500 text-red-600 focus:ring-red-500 bg-red-50/20' : 'text-blue-600 focus:ring-blue-500'
                              }`}
                            />
                          </td>
                          <td className="p-1 border-r border-slate-200">
                            <input
                              type="text"
                              value={r.ime || ''}
                              onChange={(e) => handleCellChange(r.id, 'ime', e.target.value)}
                              onBlur={() => handleCellBlur(r)}
                              onKeyDown={(e) => handleKeyDown(e, r)}
                              spellCheck={false}
                              className={`w-full bg-transparent px-2 py-1.5 focus:bg-white focus:ring-1 focus:outline-none rounded font-medium text-xs ${
                                hasImeErr ? 'border border-red-500 text-red-900 bg-red-50/20 focus:ring-red-500' : 'text-slate-900 focus:ring-blue-500'
                              }`}
                            />
                          </td>
                          <td className="p-1 border-r border-slate-200">
                            <input
                              type="text"
                              value={r.prezime || ''}
                              onChange={(e) => handleCellChange(r.id, 'prezime', e.target.value)}
                              onBlur={() => handleCellBlur(r)}
                              onKeyDown={(e) => handleKeyDown(e, r)}
                              spellCheck={false}
                              className={`w-full bg-transparent px-2 py-1.5 focus:bg-white focus:ring-1 focus:outline-none rounded font-medium text-xs ${
                                hasPrezimeErr ? 'border border-red-500 text-red-900 bg-red-50/20 focus:ring-red-500' : 'text-slate-900 focus:ring-blue-500'
                              }`}
                            />
                          </td>
                          <td className="p-1 border-r border-slate-200">
                            <input
                              type="text"
                              maxLength={13}
                              value={r.jmbg || ''}
                              onChange={(e) => handleCellChange(r.id, 'jmbg', e.target.value)}
                              onBlur={() => handleCellBlur(r)}
                              onKeyDown={(e) => handleKeyDown(e, r)}
                              spellCheck={false}
                              className={`w-full bg-transparent px-2 py-1.5 focus:bg-white focus:ring-1 focus:outline-none rounded font-mono text-xs ${
                                hasJmbgErr ? 'border border-red-500 text-red-900 bg-red-50/20 focus:ring-red-500' : 'text-slate-600 focus:ring-blue-500'
                              }`}
                            />
                          </td>
                          <td className="p-1 border-r border-slate-200">
                            <input
                              type="text"
                              value={r.adresa || ''}
                              onChange={(e) => handleCellChange(r.id, 'adresa', e.target.value)}
                              onBlur={() => handleCellBlur(r)}
                              onKeyDown={(e) => handleKeyDown(e, r)}
                              spellCheck={false}
                              className="w-full bg-transparent px-2 py-1.5 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none rounded text-xs text-slate-600"
                            />
                          </td>
                          
                          {/* Opština prebivališta */}
                          <td className="p-1 border-r border-slate-200 text-slate-700 text-xs truncate font-medium">
                            <button
                              type="button"
                              onClick={(e) => openLookupPopover(e, r, 'opstina', 'opstina', 'Opština prebivališta')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  openLookupPopover(e, r, 'opstina', 'opstina', 'Opština prebivališta');
                                }
                              }}
                              className={`w-full h-full text-left px-2 py-1.5 bg-transparent rounded focus:outline-none focus:ring-2 focus:ring-blue-500 truncate cursor-pointer ${
                                hasOpstinaErr ? 'border border-red-500 bg-red-50/20 text-red-600' : 'hover:bg-blue-100/50'
                              }`}
                            >
                              {r.opstinaPrebivalistaNaziv || <span className={hasOpstinaErr ? 'text-red-500 italic' : 'text-slate-400 italic'}>Izaberi opštinu...</span>}
                            </button>
                          </td>

                          {/* Stručna sprema */}
                          <td className="p-1 border-r border-slate-200 text-slate-700 text-xs truncate font-medium">
                            <button
                              type="button"
                              onClick={(e) => openLookupPopover(e, r, 'strucnaSprema', 'strucnaSprema', 'Stručna sprema')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  openLookupPopover(e, r, 'strucnaSprema', 'strucnaSprema', 'Stručna sprema');
                                }
                              }}
                              className={`w-full h-full text-left px-2 py-1.5 bg-transparent rounded focus:outline-none focus:ring-2 focus:ring-blue-500 truncate cursor-pointer ${
                                hasSpremaErr ? 'border border-red-500 bg-red-50/20 text-red-600' : 'hover:bg-blue-100/50'
                              }`}
                            >
                              {r.strucnaSpremaNaziv || <span className={hasSpremaErr ? 'text-red-500 italic' : 'text-slate-400 italic'}>Izaberi spremu...</span>}
                            </button>
                          </td>

                          {/* Radno mjesto */}
                          <td className="p-1 border-r border-slate-200 text-slate-700 text-xs truncate font-medium">
                            <button
                              type="button"
                              onClick={(e) => openLookupPopover(e, r, 'radnoMjesto', 'radnoMjesto', 'Radno mjesto')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  openLookupPopover(e, r, 'radnoMjesto', 'radnoMjesto', 'Radno mjesto');
                                }
                              }}
                              className="w-full h-full text-left px-2 py-1.5 bg-transparent hover:bg-blue-100/50 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 truncate cursor-pointer"
                            >
                              {r.radnoMjestoNaziv || <span className="text-slate-400 italic">Izaberi radno mjesto...</span>}
                            </button>
                          </td>

                          <td className="p-1 border-r border-slate-200 relative">
                            <input
                              type="text"
                              maxLength={20}
                              value={r.ziroRacun || ''}
                              onChange={(e) => handleCellChange(r.id, 'ziroRacun', e.target.value)}
                              onBlur={() => handleCellBlur(r)}
                              onKeyDown={(e) => handleKeyDown(e, r)}
                              spellCheck={false}
                              className={`w-full bg-transparent px-2 py-1.5 focus:bg-white focus:ring-1 focus:outline-none rounded font-mono text-xs ${
                                fieldErrors[r.id]?.ziroRacun ? 'border border-red-500 text-red-600' : 'text-slate-600 focus:ring-blue-500'
                              }`}
                            />
                          </td>

                          {/* Banka */}
                          <td className="p-1 border-r border-slate-200 text-slate-700 text-xs truncate font-medium">
                            <button
                              type="button"
                              onClick={(e) => openLookupPopover(e, r, 'banka', 'banke', 'Banka')}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter' || e.key === ' ') {
                                  e.preventDefault();
                                  openLookupPopover(e, r, 'banka', 'banke', 'Banka');
                                }
                              }}
                              className="w-full h-full text-left px-2 py-1.5 bg-transparent hover:bg-blue-100/50 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 truncate cursor-pointer"
                            >
                              {r.bankaNaziv || <span className="text-slate-400 italic">Izaberi banku...</span>}
                            </button>
                          </td>

                          <td className="p-2 text-center flex items-center justify-center">
                            <button
                              onClick={() => handleDeleteRadnik(r)}
                              title="Ukloni radnika"
                              className="text-slate-400 hover:text-red-600 transition p-1 rounded cursor-pointer bg-slate-50 hover:bg-red-50"
                            >
                              <Trash2 size={16} />
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Popover za Šifrarnike */}
      {popoverConfig.isOpen && (
        <div
          ref={popoverRef}
          style={{ top: `${popoverConfig.coords.top}px`, left: `${popoverConfig.coords.left}px` }}
          className="fixed z-50 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden w-105 max-w-[95vw]"
          onClick={(e) => e.stopPropagation()}
          onKeyDown={handlePopoverKeyDown}
        >
          <div className="flex justify-between items-center px-3 py-2 border-b border-slate-100 bg-slate-50">
            <span className="font-semibold text-xs text-slate-700 uppercase tracking-wide">
              {popoverConfig.typeLabel}
            </span>
            <button 
              onClick={() => setPopoverConfig(prev => ({ ...prev, isOpen: false, activeRadnik: null, activeField: null }))}
              className="text-slate-400 hover:text-slate-600 p-1 rounded cursor-pointer"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-3 space-y-3">
            <div className="relative">
              <span className="absolute inset-y-0 left-0 flex items-center pl-2.5 pointer-events-none text-slate-400">
                <Search size={14} />
              </span>
              <input
                ref={lookupSearchInputRef}
                type="text"
                placeholder="Pretraži polje..."
                value={popoverConfig.lookupSearchTerm}
                onChange={(e) => setPopoverConfig({ ...popoverConfig, lookupSearchTerm: e.target.value, selectedIndex: 0 })}
                className="w-full pl-8 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
              />
            </div>

            {popoverConfig.popoverError && popoverConfig.popoverError !== 'Učitavanje...' && (
              <div className="p-2 bg-red-50 border border-red-200 text-red-700 rounded text-[11px] flex items-center gap-1.5">
                <AlertCircle className="shrink-0" size={14} />
                <span>{popoverConfig.popoverError}</span>
              </div>
            )}

            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="max-h-44 overflow-y-auto">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead className="bg-slate-100 sticky top-0 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      {availableKeys.length > 0 ? (
                        availableKeys.map((key) => (
                          <th key={key} className="p-1.5 border-r border-slate-200 uppercase text-[10px]">
                            {key.replace(/([A-Z])/g, ' $1')}
                          </th>
                        ))
                      ) : (
                        <th className="p-1.5">Naziv</th>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredLookupItems.length === 0 ? (
                      <tr><td colSpan={availableKeys.length || 1} className="p-3 text-center text-slate-500">
                        {popoverConfig.popoverError === 'Učitavanje...' ? 'Učitavanje...' : 'Nema pronađenih stavki.'}
                      </td></tr>
                    ) : (
                      filteredLookupItems.map((item, idx) => (
                        <tr
                          key={item.id}
                          onClick={() => selectLookupItem(item)}
                          className={`cursor-pointer transition ${idx === popoverConfig.selectedIndex ? 'bg-blue-100 text-blue-900 font-semibold' : 'hover:bg-blue-50 text-slate-700'}`}
                        >
                          {availableKeys.length > 0 ? (
                            availableKeys.map((key) => (
                              <td key={key} className="p-1.5 border-r border-slate-100 truncate max-w-35">
                                {formatCellValue(key, item[key])}
                              </td>
                            ))
                          ) : (
                            <td className="p-1.5 font-medium">{item.naziv}</td>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <form onSubmit={createNewLookupItem} className="pt-2 border-t border-slate-100 space-y-2">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Dodaj novi red u tabelu</span>
              <div className="grid grid-cols-2 gap-2">
                {availableKeys.map((key) => {
                  const isBoolean = typeof sampleItem[key] === 'boolean';
                  return (
                    <div key={key} className={key === 'naziv' || availableKeys.length === 1 ? 'col-span-2' : 'col-span-1'}>
                      <label className="block text-[10px] text-slate-500 mb-0.5 capitalize">{key.replace(/([A-Z])/g, ' $1')}</label>
                      {isBoolean ? (
                        <select
                          value={popoverConfig.newItemData[key] !== undefined ? String(popoverConfig.newItemData[key]) : 'false'}
                          onChange={(e) => setPopoverConfig({ 
                            ...popoverConfig, 
                            newItemData: { ...popoverConfig.newItemData, [key]: e.target.value === 'true' } 
                          })}
                          className="w-full px-2 py-1 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 bg-white"
                        >
                          <option value="false">NE</option>
                          <option value="true">DA</option>
                        </select>
                      ) : (
                        <input
                          type={key.toLowerCase().includes('koeficijent') || key.toLowerCase().includes('procenat') || key.toLowerCase().includes('iznos') ? 'number' : 'text'}
                          step="any"
                          required={key === 'naziv' || key === 'sifra'}
                          placeholder={`Unesi ${key}...`}
                          value={popoverConfig.newItemData[key] || ''}
                          onChange={(e) => setPopoverConfig({ 
                            ...popoverConfig, 
                            newItemData: { ...popoverConfig.newItemData, [key]: e.target.value } 
                          })}
                          className="w-full px-2 py-1 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900 bg-white"
                        />
                      )}
                    </div>
                  );
                })}
              </div>
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-1.5 rounded text-xs font-medium transition shadow-sm flex items-center justify-center gap-1 mt-1 cursor-pointer"
              >
                <Plus size={14} /> Sačuvaj i izaberi
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}