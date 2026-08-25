'use client';

import { useEffect, useState, use, useRef } from 'react';
import Link from 'next/link';
import { Search, Plus, AlertCircle, X, Check } from 'lucide-react';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

interface Radnik {
  id: number;
  sifra: number;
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
}

export default function RadniciListPage({ params }: { params: Promise<{ dbName: string }> }) {
  const { dbName } = use(params);
  const [radnici, setRadnici] = useState<Radnik[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [savingId, setSavingId] = useState<number | null>(null);

  const [fieldErrors, setFieldErrors] = useState<Record<number, Record<string, string>>>({});

  // Stanje za Popover sa pozicijom miša
  const [popoverConfig, setPopoverConfig] = useState<{
    isOpen: boolean;
    tableKey: string | null;
    typeLabel: string;
    activeRadnik: Radnik | null;
    activeField: string | null;
    items: any[];
    newItemData: Record<string, any>;
    popoverError?: string;
    coords: { x: number; y: number };
  }>({
    isOpen: false,
    tableKey: null,
    typeLabel: '',
    activeRadnik: null,
    activeField: null,
    items: [],
    newItemData: {},
    popoverError: '',
    coords: { x: 0, y: 0 },
  });

  const popoverRef = useRef<HTMLDivElement>(null);

  // Zatvaranje popover-a klikom van njega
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
    const fetchRadnici = async () => {
      try {
        const res = await fetch(`${API_URL}/api/radnici`, {
          headers: { 'x-tenant-id': dbName },
        });

        if (!res.ok) throw new Error('Greška pri dohvaćanju radnika');

        const data = await res.json();
        setRadnici(Array.isArray(data) ? data : data.radnici || []);
      } catch (err: any) {
        setError(err.message || 'Došlo je do greške');
      } finally {
        setLoading(false);
      }
    };

    if (dbName) fetchRadnici();
  }, [dbName]);

  const handleCellChange = (id: number, field: keyof Radnik, value: string) => {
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
      prev.map((r) => (r.id === id ? { ...r, [field]: value } : r))
    );
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.currentTarget.blur();
    }
  };

  const handleCellBlur = async (radnik: Radnik, field: keyof Radnik) => {
    if (field === 'sifra' && (!radnik.sifra || radnik.sifra.toString().trim() === '')) {
      setFieldErrors((prev) => ({
        ...prev,
        [radnik.id]: { ...(prev[radnik.id] || {}), [field]: 'Šifra ne smije biti prazna!' }
      }));
      return;
    }

    setSavingId(radnik.id);
    try {
      let value: any = radnik[field];
      if (field === 'sifra') {
        value = value !== '' ? Number(value) : null;
      }

      await fetch(`${API_URL}/api/radnici/${radnik.id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-tenant-id': dbName,
        },
        body: JSON.stringify({ [field]: value }),
      });
    } catch (err) {
      console.error('Network error:', err);
    } finally {
      setTimeout(() => setSavingId(null), 500);
    }
  };

  // Otvaranje popover-a sa savršenim poravnanjem uz desnu ivicu ekrana ako prelazi granicu
  const openLookupPopover = async (e: React.MouseEvent<HTMLTableCellElement>, radnik: Radnik, fieldName: string, tableKey: string, typeLabel: string) => {
    e.stopPropagation();

    if (popoverConfig.isOpen && popoverConfig.activeRadnik?.id === radnik.id && popoverConfig.activeField === fieldName) {
      setPopoverConfig(prev => ({ ...prev, isOpen: false, activeRadnik: null, activeField: null }));
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    let posX = rect.left;
    const posY = rect.bottom + window.scrollY;

    const popoverWidth = 380; // Širina pop-up prozora prilagođena tabelarnom prikazu
    const screenWidth = window.innerWidth;
    const margin = 10;

    if (posX + popoverWidth > screenWidth - margin) {
      posX = screenWidth - popoverWidth - margin;
    }

    setPopoverConfig({
      isOpen: true,
      tableKey,
      typeLabel,
      activeRadnik: radnik,
      activeField: fieldName,
      items: [],
      newItemData: {},
      popoverError: 'Učitavanje...',
      coords: { x: posX, y: posY },
    });

    const possibleKeys = [
      tableKey,
      tableKey.replace('-', '_'),
      tableKey.replace('_', '-'),
      tableKey === 'strucnaSprema' ? 'strucne-spreme' : tableKey,
      tableKey === 'radnoMjesto' ? 'radna-mjesta' : tableKey,
      tableKey === 'opstina' ? 'opstine' : tableKey,
      tableKey === 'banke' ? 'banka' : tableKey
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
        // Nastavi pretragu
      }
    }

    if (successData !== null) {
      setPopoverConfig(prev => ({
        ...prev,
        items: successData,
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
    let payloadKey = 'opstinaPrebivalistaId';

    if (tableKey.includes('strucn') || tableKey.includes('sprem')) {
      fieldNaziv = 'strucnaSpremaNaziv';
      fieldId = 'strucnaSpremaId';
      payloadKey = 'strucnaSpremaId';
    } else if (tableKey.includes('radn') || tableKey.includes('mjest')) {
      fieldNaziv = 'radnoMjestoNaziv';
      fieldId = 'radnoMjestoId';
      payloadKey = 'radnoMjestoId';
    } else if (tableKey.includes('bank')) {
      fieldNaziv = 'bankaNaziv';
      fieldId = 'bankaId';
      payloadKey = 'bankaId';
    } else {
      fieldNaziv = 'opstinaPrebivalistaNaziv';
      fieldId = 'opstinaPrebivalistaId';
      payloadKey = 'opstinaPrebivalistaId';
    }

    setRadnici((prev) =>
      prev.map((r) =>
        r.id === activeRadnik.id
          ? { ...r, [fieldId]: item.id, [fieldNaziv]: item.naziv }
          : r
      )
    );

    try {
      await fetch(`${API_URL}/api/radnici/${activeRadnik.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', 'x-tenant-id': dbName },
        body: JSON.stringify({ [payloadKey]: item.id }),
      });
    } catch (err) {
      console.error('Greška pri čuvanju:', err);
    }

    setPopoverConfig(prev => ({ ...prev, isOpen: false, activeRadnik: null, activeField: null }));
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
        selectLookupItem(Array.isArray(newItem) ? newItem[0] : newItem);
      } else {
        alert('Greška pri kreiranju nove stavke.');
      }
    } catch (err) {
      console.error('Greška:', err);
    }
  };

  const filteredRadnici = radnici.filter(r => 
    `${r.ime} ${r.prezime}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
    r.jmbg.includes(searchTerm) ||
    String(r.sifra).includes(searchTerm)
  );

  return (
    <div className="w-full min-h-screen bg-slate-50 flex flex-col relative">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex justify-between items-center shadow-sm w-full">
        <h1 className="text-2xl font-bold text-slate-800">Spisak radnika</h1>
        <Link
          href={`/${dbName}/radnici/novi`}
          className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2 rounded-lg transition shadow-sm"
        >
          <Plus size={18} /> Dodaj novog radnika
        </Link>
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
                    <th className="p-2.5 w-36 whitespace-nowrap">Banka</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredRadnici.length === 0 ? (
                    <tr><td colSpan={10} className="p-8 text-center text-slate-500">Nema pronađenih radnika.</td></tr>
                  ) : (
                    filteredRadnici.map((r) => (
                      <tr key={r.id} className="hover:bg-blue-50/30 transition group">
                        {/* Šifra */}
                        <td className="p-1 border-r border-slate-200 bg-slate-50/50 relative">
                          <input
                            type="number"
                            value={r.sifra || ''}
                            onChange={(e) => handleCellChange(r.id, 'sifra', e.target.value)}
                            onBlur={() => handleCellBlur(r, 'sifra')}
                            onKeyDown={handleKeyDown}
                            spellCheck={false}
                            className={`w-full bg-transparent px-2 py-1.5 focus:bg-white focus:ring-1 focus:outline-none rounded font-semibold text-xs ${
                              fieldErrors[r.id]?.sifra ? 'border border-red-500 text-red-600 focus:ring-red-500' : 'text-blue-600 focus:ring-blue-500'
                            }`}
                          />
                        </td>

                        {/* Ime */}
                        <td className="p-1 border-r border-slate-200">
                          <input
                            type="text"
                            value={r.ime || ''}
                            onChange={(e) => handleCellChange(r.id, 'ime', e.target.value)}
                            onBlur={() => handleCellBlur(r, 'ime')}
                            onKeyDown={handleKeyDown}
                            spellCheck={false}
                            className="w-full bg-transparent px-2 py-1.5 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none rounded font-medium text-slate-900 text-xs"
                          />
                        </td>

                        {/* Prezime */}
                        <td className="p-1 border-r border-slate-200">
                          <input
                            type="text"
                            value={r.prezime || ''}
                            onChange={(e) => handleCellChange(r.id, 'prezime', e.target.value)}
                            onBlur={() => handleCellBlur(r, 'prezime')}
                            onKeyDown={handleKeyDown}
                            spellCheck={false}
                            className="w-full bg-transparent px-2 py-1.5 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none rounded font-medium text-slate-900 text-xs"
                          />
                        </td>

                        {/* JMBG */}
                        <td className="p-1 border-r border-slate-200">
                          <input
                            type="text"
                            value={r.jmbg || ''}
                            onChange={(e) => handleCellChange(r.id, 'jmbg', e.target.value)}
                            onBlur={() => handleCellBlur(r, 'jmbg')}
                            onKeyDown={handleKeyDown}
                            spellCheck={false}
                            className="w-full bg-transparent px-2 py-1.5 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none rounded font-mono text-xs text-slate-600"
                          />
                        </td>

                        {/* Adresa */}
                        <td className="p-1 border-r border-slate-200">
                          <input
                            type="text"
                            value={r.adresa || ''}
                            onChange={(e) => handleCellChange(r.id, 'adresa', e.target.value)}
                            onBlur={() => handleCellBlur(r, 'adresa')}
                            onKeyDown={handleKeyDown}
                            spellCheck={false}
                            className="w-full bg-transparent px-2 py-1.5 focus:bg-white focus:ring-1 focus:ring-blue-500 focus:outline-none rounded text-xs text-slate-600"
                          />
                        </td>

                        {/* Opština prebivališta */}
                        <td 
                          onClick={(e) => openLookupPopover(e, r, 'opstina', 'opstina', 'Opština prebivališta')}
                          className="p-2.5 border-r border-slate-200 text-slate-700 text-xs truncate cursor-pointer hover:bg-blue-100/50 transition font-medium"
                        >
                          {r.opstinaPrebivalistaNaziv || <span className="text-slate-400 italic">Izaberi opštinu...</span>}
                        </td>

                        {/* Stručna sprema */}
                        <td 
                          onClick={(e) => openLookupPopover(e, r, 'strucnaSprema', 'strucnaSprema', 'Stručna sprema')}
                          className="p-2.5 border-r border-slate-200 text-slate-700 text-xs truncate cursor-pointer hover:bg-blue-100/50 transition font-medium"
                        >
                          {r.strucnaSpremaNaziv || <span className="text-slate-400 italic">Izaberi spremu...</span>}
                        </td>

                        {/* Radno mjesto */}
                        <td 
                          onClick={(e) => openLookupPopover(e, r, 'radnoMjesto', 'radnoMjesto', 'Radno mjesto')}
                          className="p-2.5 border-r border-slate-200 text-slate-700 text-xs truncate cursor-pointer hover:bg-blue-100/50 transition font-medium"
                        >
                          {r.radnoMjestoNaziv || <span className="text-slate-400 italic">Izaberi radno mjesto...</span>}
                        </td>

                        {/* Žiro račun */}
                        <td className="p-1 border-r border-slate-200 relative">
                          <input
                            type="text"
                            maxLength={20}
                            value={r.ziroRacun || ''}
                            onChange={(e) => handleCellChange(r.id, 'ziroRacun', e.target.value)}
                            onBlur={() => handleCellBlur(r, 'ziroRacun')}
                            onKeyDown={handleKeyDown}
                            spellCheck={false}
                            className={`w-full bg-transparent px-2 py-1.5 focus:bg-white focus:ring-1 focus:outline-none rounded font-mono text-xs ${
                              fieldErrors[r.id]?.ziroRacun ? 'border border-red-500 text-red-600' : 'text-slate-600 focus:ring-blue-500'
                            }`}
                          />
                        </td>

                        {/* Banka */}
                        <td 
                          onClick={(e) => openLookupPopover(e, r, 'banka', 'banke', 'Banka')}
                          className="p-2.5 text-slate-700 text-xs truncate cursor-pointer hover:bg-blue-100/50 transition font-medium"
                        >
                          {r.bankaNaziv || <span className="text-slate-400 italic">Izaberi banku...</span>}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Globalni fiksni Popover sa tabelarnim prikazom svih atributa i formom za unos */}
      {popoverConfig.isOpen && (
        <div
          ref={popoverRef}
          style={{ top: `${popoverConfig.coords.y + 4}px`, left: `${popoverConfig.coords.x}px` }}
          className="fixed z-50 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden w-95 max-w-[95vw] animate-in fade-in zoom-in-95 duration-100"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="flex justify-between items-center px-3 py-2 border-b border-slate-100 bg-slate-50">
            <span className="font-semibold text-xs text-slate-700 uppercase tracking-wide">
              {popoverConfig.typeLabel}
            </span>
            <button 
              onClick={() => setPopoverConfig(prev => ({ ...prev, isOpen: false, activeRadnik: null, activeField: null }))}
              className="text-slate-400 hover:text-slate-600 p-1 rounded"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-2 space-y-2 max-h-72 overflow-y-auto">
            {popoverConfig.popoverError && popoverConfig.popoverError !== 'Učitavanje...' && (
              <div className="p-2 bg-red-50 border border-red-200 text-red-700 rounded text-[11px] flex items-center gap-1.5">
                <AlertCircle size={14} className="shrink-0" />
                <span>{popoverConfig.popoverError}</span>
              </div>
            )}

            {/* Postojeće stavke - Tabela sa svim atributima */}
            <div className="border border-slate-200 rounded-lg overflow-hidden">
              <div className="max-h-36 overflow-y-auto">
                <table className="w-full text-left border-collapse text-[11px]">
                  <thead className="bg-slate-100 sticky top-0 text-slate-600 font-semibold border-b border-slate-200">
                    <tr>
                      <th className="p-1.5 border-r border-slate-200">ID</th>
                      <th className="p-1.5 border-r border-slate-200">Naziv</th>
                      {popoverConfig.tableKey?.includes('strucna') && (
                        <>
                          <th className="p-1.5 border-r border-slate-200">Stepen</th>
                          <th className="p-1.5 border-r border-slate-200">Koef.</th>
                          <th className="p-1.5">Oslob.</th>
                        </>
                      )}
                      {popoverConfig.tableKey?.includes('radno') && (
                        <>
                          <th className="p-1.5 border-r border-slate-200">Šifra</th>
                          <th className="p-1.5">Opis</th>
                        </>
                      )}
                      {popoverConfig.tableKey?.includes('opstina') && (
                        <>
                          <th className="p-1.5 border-r border-slate-200">Šifra</th>
                          <th className="p-1.5">Entitet</th>
                        </>
                      )}
                      {popoverConfig.tableKey?.includes('bank') && (
                        <>
                          <th className="p-1.5 border-r border-slate-200">Žiro račun</th>
                          <th className="p-1.5">Aktivna</th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {popoverConfig.items.length === 0 ? (
                      <tr><td colSpan={6} className="p-3 text-center text-slate-500">
                        {popoverConfig.popoverError === 'Učitavanje...' ? 'Učitavanje...' : 'Nema stavki.'}
                      </td></tr>
                    ) : (
                      popoverConfig.items.map((item) => (
                        <tr
                          key={item.id}
                          onClick={() => selectLookupItem(item)}
                          className="hover:bg-blue-50 text-slate-700 cursor-pointer transition"
                        >
                          <td className="p-1.5 border-r border-slate-100 font-mono text-slate-500">{item.id}</td>
                          <td className="p-1.5 border-r border-slate-100 font-medium">{item.naziv}</td>
                          {popoverConfig.tableKey?.includes('strucna') && (
                            <>
                              <td className="p-1.5 border-r border-slate-100">{item.stepen || '-'}</td>
                              <td className="p-1.5 border-r border-slate-100">{item.koeficijent || '-'}</td>
                              <td className="p-1.5">{item.iznosPoreskogOslobodjenja || '-'}</td>
                            </>
                          )}
                          {popoverConfig.tableKey?.includes('radno') && (
                            <>
                              <td className="p-1.5 border-r border-slate-100">{item.sifra || '-'}</td>
                              <td className="p-1.5 truncate max-w-25" title={item.opis}>{item.opis || '-'}</td>
                            </>
                          )}
                          {popoverConfig.tableKey?.includes('opstina') && (
                            <>
                              <td className="p-1.5 border-r border-slate-100">{item.sifraOpstine || '-'}</td>
                              <td className="p-1.5">{item.entitet || '-'}</td>
                            </>
                          )}
                          {popoverConfig.tableKey?.includes('bank') && (
                            <>
                              <td className="p-1.5 border-r border-slate-100 font-mono">{item.ziroRacun || '-'}</td>
                              <td className="p-1.5">{item.aktivna !== false ? 'Da' : 'Ne'}</td>
                            </>
                          )}
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Forma za unos svih atributa nove stavke */}
            <form onSubmit={createNewLookupItem} className="pt-1.5 border-t border-slate-100 space-y-2">
              <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider block">Dodaj novo</span>
              
              <div className="grid grid-cols-2 gap-1.5">
                <div>
                  <label className="text-[10px] text-slate-500 block">Naziv *</label>
                  <input
                    type="text"
                    required
                    placeholder="Naziv..."
                    value={popoverConfig.newItemData.naziv || ''}
                    onChange={(e) => setPopoverConfig({ ...popoverConfig, newItemData: { ...popoverConfig.newItemData, naziv: e.target.value } })}
                    className="w-full px-2 py-1 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
                  />
                </div>

                {popoverConfig.tableKey?.includes('strucna') && (
                  <>
                    <div>
                      <label className="text-[10px] text-slate-500 block">Stepen</label>
                      <input
                        type="text"
                        placeholder="npr. VII/1"
                        value={popoverConfig.newItemData.stepen || ''}
                        onChange={(e) => setPopoverConfig({ ...popoverConfig, newItemData: { ...popoverConfig.newItemData, stepen: e.target.value } })}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500 block">Koeficijent</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="0.00"
                        value={popoverConfig.newItemData.koeficijent || ''}
                        onChange={(e) => setPopoverConfig({ ...popoverConfig, newItemData: { ...popoverConfig.newItemData, koeficijent: e.target.value } })}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500 block">Poresko oslobođenje</label>
                      <input
                        type="number"
                        step="0.01"
                        placeholder="50.00"
                        value={popoverConfig.newItemData.iznosPoreskogOslobodjenja || ''}
                        onChange={(e) => setPopoverConfig({ ...popoverConfig, newItemData: { ...popoverConfig.newItemData, iznosPoreskogOslobodjenja: e.target.value } })}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
                      />
                    </div>
                  </>
                )}

                {popoverConfig.tableKey?.includes('radno') && (
                  <>
                    <div>
                      <label className="text-[10px] text-slate-500 block">Šifra</label>
                      <input
                        type="text"
                        placeholder="Šifra..."
                        value={popoverConfig.newItemData.sifra || ''}
                        onChange={(e) => setPopoverConfig({ ...popoverConfig, newItemData: { ...popoverConfig.newItemData, sifra: e.target.value } })}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
                      />
                    </div>
                    <div className="col-span-2">
                      <label className="text-[10px] text-slate-500 block">Opis</label>
                      <input
                        type="text"
                        placeholder="Opis radnog mjesta..."
                        value={popoverConfig.newItemData.opis || ''}
                        onChange={(e) => setPopoverConfig({ ...popoverConfig, newItemData: { ...popoverConfig.newItemData, opis: e.target.value } })}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
                      />
                    </div>
                  </>
                )}

                {popoverConfig.tableKey?.includes('opstina') && (
                  <>
                    <div>
                      <label className="text-[10px] text-slate-500 block">Šifra opštine</label>
                      <input
                        type="text"
                        placeholder="Poreska šifra..."
                        value={popoverConfig.newItemData.sifraOpstine || ''}
                        onChange={(e) => setPopoverConfig({ ...popoverConfig, newItemData: { ...popoverConfig.newItemData, sifraOpstine: e.target.value } })}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] text-slate-500 block">Entitet</label>
                      <input
                        type="text"
                        placeholder="RS"
                        value={popoverConfig.newItemData.entitet || ''}
                        onChange={(e) => setPopoverConfig({ ...popoverConfig, newItemData: { ...popoverConfig.newItemData, entitet: e.target.value } })}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
                      />
                    </div>
                  </>
                )}

                {popoverConfig.tableKey?.includes('bank') && (
                  <>
                    <div>
                      <label className="text-[10px] text-slate-500 block">Žiro račun</label>
                      <input
                        type="text"
                        maxLength={20}
                        placeholder="Broj računa..."
                        value={popoverConfig.newItemData.ziroRacun || ''}
                        onChange={(e) => setPopoverConfig({ ...popoverConfig, newItemData: { ...popoverConfig.newItemData, ziroRacun: e.target.value } })}
                        className="w-full px-2 py-1 border border-slate-300 rounded text-xs focus:outline-none focus:ring-1 focus:ring-blue-500 text-slate-900"
                      />
                    </div>
                  </>
                )}
              </div>

              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-700 text-white py-1.5 rounded text-xs font-medium transition shadow-sm flex items-center justify-center gap-1 mt-1"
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