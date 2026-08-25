'use client';

import React, { useState, useEffect, use } from 'react';

type TabKey = 'banke' | 'opstina' | 'strucnaSprema' | 'radnoMjesto' | 'vrsteRada';

interface LookupItem {
  id: number;
  naziv: string;
  // banke
  ziroRacun?: string;
  aktivna?: boolean;
  // opstina
  sifraOpstine?: string;
  entitet?: string;
  // strucnaSprema
  stepen?: string;
  koeficijent?: string;
  iznosPoreskogOslobodjenja?: string;
  // radnoMjesto
  sifra?: string;
  opis?: string;
  potrebnaStrucnaSpremaId?: number;
  // vrsteRada
  procenatIsplate?: string;
  ulaziUSatnicu?: boolean;
  jeOporezivo?: boolean;
}

export default function SifrarniciPage({ params }: { params: Promise<{ dbName: string }> }) {
  const { dbName } = use(params);

  const [activeTab, setActiveTab] = useState<TabKey>('banke');
  const [items, setItems] = useState<LookupItem[]>([]);
  const [strucneSpremeList, setStrucneSpremeList] = useState<{ id: number; naziv: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  // Zajedničko
  const [naziv, setNaziv] = useState('');
  const [sifra, setSifra] = useState('');

  // Banke
  const [ziroRacun, setZiroRacun] = useState('');
  const [aktivna, setAktivna] = useState(true);

  // Opština
  const [sifraOpstine, setSifraOpstine] = useState('');
  const [entitet, setEntitet] = useState('RS');

  // Stručna Sprema
  const [stepen, setStepen] = useState('');
  const [koeficijent, setKoeficijent] = useState('');
  const [iznosPoreskogOslobodjenja, setIznosPoreskogOslobodjenja] = useState('0.00');

  // Radno Mjesto
  const [opis, setOpis] = useState('');
  const [potrebnaStrucnaSpremaId, setPotrebnaStrucnaSpremaId] = useState<number | ''>('');

  // Vrste Rada
  const [procenatIsplate, setProcenatIsplate] = useState('100.00');
  const [ulaziUSatnicu, setUlaziUSatnicu] = useState(true);
  const [jeOporezivo, setJeOporezivo] = useState(true);

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

  const resetForm = () => {
    setEditingId(null);
    setNaziv('');
    setSifra('');
    setZiroRacun('');
    setAktivna(true);
    setSifraOpstine('');
    setEntitet('RS');
    setStepen('');
    setKoeficijent('');
    setIznosPoreskogOslobodjenja('0.00');
    setOpis('');
    setPotrebnaStrucnaSpremaId('');
    setProcenatIsplate('100.00');
    setUlaziUSatnicu(true);
    setJeOporezivo(true);
  };

  // Učitavanje liste stručnih sprema za padajući meni
  const fetchStrucneSpreme = async () => {
    try {
      const res = await fetch(`${API_URL}/api/lookup/strucnaSprema`, {
        headers: { 'x-tenant-id': dbName },
      });
      if (res.ok) {
        const data = await res.json();
        setStrucneSpremeList(data);
      }
    } catch (err) {
      console.error('Greška pri učitavanju stručne spreme:', err);
    }
  };

  const fetchItems = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_URL}/api/lookup/${activeTab}`, {
        headers: { 'x-tenant-id': dbName },
      });
      if (res.ok) {
        const data = await res.json();
        setItems(data);
      }
    } catch (err) {
      console.error('Greška pri dobavljanju podataka:', err);
    } finally {
      setLoading(false);
    }
  };

  // Učitaj stručne spreme pri montiranju
  useEffect(() => {
    fetchStrucneSpreme();
  }, [dbName]);

  useEffect(() => {
    resetForm();
    fetchItems();
  }, [activeTab, dbName]);

  // Selekcija reda za izmjenu
  const handleSelectRow = (item: LookupItem) => {
    setEditingId(item.id);
    setNaziv(item.naziv || '');

    if (activeTab === 'banke') {
      setZiroRacun(item.ziroRacun || '');
      setAktivna(item.aktivna ?? true);
    } else if (activeTab === 'opstina') {
      setSifraOpstine(item.sifraOpstine || '');
      setEntitet(item.entitet || 'RS');
    } else if (activeTab === 'strucnaSprema') {
      setStepen(item.stepen || '');
      setKoeficijent(item.koeficijent !== undefined && item.koeficijent !== null ? String(item.koeficijent) : '');
      setIznosPoreskogOslobodjenja(
        item.iznosPoreskogOslobodjenja !== undefined && item.iznosPoreskogOslobodjenja !== null
          ? String(item.iznosPoreskogOslobodjenja)
          : '0.00'
      );
    } else if (activeTab === 'radnoMjesto') {
      setSifra(item.sifra || '');
      setOpis(item.opis || '');
      setPotrebnaStrucnaSpremaId(item.potrebnaStrucnaSpremaId || '');
    } else if (activeTab === 'vrsteRada') {
      setSifra(item.sifra || '');
      setProcenatIsplate(item.procenatIsplate !== undefined && item.procenatIsplate !== null ? String(item.procenatIsplate) : '100.00');
      setUlaziUSatnicu(item.ulaziUSatnicu ?? true);
      setJeOporezivo(item.jeOporezivo ?? true);
    }
  };

  // Slanje forme (Create / Update)
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!naziv.trim()) return alert('Naziv je obavezan!');

    const payload: Record<string, any> = {
      tableKey: activeTab,
      naziv: naziv.trim(),
    };

    if (activeTab === 'banke') {
      if (ziroRacun.trim()) payload.ziroRacun = ziroRacun.trim();
      payload.aktivna = aktivna;
    } else if (activeTab === 'opstina') {
      if (sifraOpstine.trim()) payload.sifraOpstine = sifraOpstine.trim();
      payload.entitet = entitet.trim() || 'RS';
    } else if (activeTab === 'strucnaSprema') {
      if (stepen.trim()) payload.stepen = stepen.trim();
      if (koeficijent) payload.koeficijent = parseFloat(koeficijent);
      // Osigurano da se uvijek šalje tačan broj ili 0.00 ako je prazno
      payload.iznosPoreskogOslobodjenja = iznosPoreskogOslobodjenja !== '' 
        ? parseFloat(iznosPoreskogOslobodjenja) 
        : 0.00;
    } else if (activeTab === 'radnoMjesto') {
      if (sifra.trim()) payload.sifra = sifra.trim();
      if (opis.trim()) payload.opis = opis.trim();
      if (potrebnaStrucnaSpremaId) payload.potrebnaStrucnaSpremaId = Number(potrebnaStrucnaSpremaId);
    } else if (activeTab === 'vrsteRada') {
      if (!sifra.trim()) return alert('Šifra je obavezna za vrste rada!');
      payload.sifra = sifra.trim();
      if (procenatIsplate) payload.procenatIsplate = parseFloat(procenatIsplate);
      payload.ulaziUSatnicu = ulaziUSatnicu;
      payload.jeOporezivo = jeOporezivo;
    }

    try {
      const isEdit = editingId !== null;
      const url = isEdit ? `${API_URL}/api/lookup/${activeTab}/${editingId}` : `${API_URL}/api/lookup`;
      const method = isEdit ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          'x-tenant-id': dbName,
        },
        body: JSON.stringify(payload),
      });

      if (res.ok) {
        resetForm();
        fetchItems();
        // Sinhronizuj listu stručnih sprema za padajući meni bez potrebe za refresh-om
        if (activeTab === 'strucnaSprema') {
          fetchStrucneSpreme();
        }
      } else {
        const errorMsg = await res.text();
        alert(`Greška: ${errorMsg}`);
      }
    } catch (err) {
      alert('Došlo je do mrežne greške.');
    }
  };

  // Brisanje
  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (!confirm('Da li ste sigurni da želite obrisati stavku?')) return;

    try {
      const res = await fetch(`${API_URL}/api/lookup/${activeTab}/${id}`, {
        method: 'DELETE',
        headers: { 'x-tenant-id': dbName },
      });

      if (res.ok) {
        if (editingId === id) resetForm();
        fetchItems();
        if (activeTab === 'strucnaSprema') {
          fetchStrucneSpreme();
        }
      } else {
        const errorMsg = await res.text();
        alert(`Greška pri brisanju: ${errorMsg}`);
      }
    } catch (err) {
      alert('Mrežna greška pri brisanju.');
    }
  };

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-bold text-gray-800">Šifrarnici</h1>

      {/* Tabovi */}
      <div className="flex border-b border-gray-200 gap-2 overflow-x-auto">
        {[
          { key: 'banke', label: 'Banke' },
          { key: 'opstina', label: 'Opštine' },
          { key: 'strucnaSprema', label: 'Stručna Sprema' },
          { key: 'radnoMjesto', label: 'Radna Mjesta' },
          { key: 'vrsteRada', label: 'Vrste Rada' },
        ].map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key as TabKey)}
            className={`py-2 px-4 font-medium rounded-t-lg transition-colors whitespace-nowrap ${
              activeTab === tab.key ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Forma sa dinamičkim poljima iz schema.ts */}
      <form onSubmit={handleSubmit} className="bg-white p-4 border rounded-lg shadow-sm space-y-4">
        <h2 className="text-lg font-semibold text-gray-700">
          {editingId ? `Izmjena stavke (ID: ${editingId})` : 'Unos nove stavke'}
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Naziv (zajednički) */}
          <div>
            <label className="block text-sm font-medium text-gray-700">Naziv *</label>
            <input
              type="text"
              value={naziv}
              onChange={(e) => setNaziv(e.target.value)}
              className="mt-1 w-full p-2 border rounded-md"
              required
            />
          </div>

          {/* BANKE */}
          {activeTab === 'banke' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Žiro Račun (16 cifara)</label>
                <input
                  type="text"
                  maxLength={16}
                  value={ziroRacun}
                  onChange={(e) => setZiroRacun(e.target.value)}
                  className="mt-1 w-full p-2 border rounded-md"
                />
              </div>
              <div className="flex items-center space-x-2 pt-6">
                <input
                  type="checkbox"
                  id="aktivna"
                  checked={aktivna}
                  onChange={(e) => setAktivna(e.target.checked)}
                  className="h-4 w-4"
                />
                <label htmlFor="aktivna" className="text-sm font-medium text-gray-700">Aktivna banka</label>
              </div>
            </>
          )}

          {/* OPŠTINA */}
          {activeTab === 'opstina' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Šifra Opštine</label>
                <input
                  type="text"
                  maxLength={10}
                  value={sifraOpstine}
                  onChange={(e) => setSifraOpstine(e.target.value)}
                  className="mt-1 w-full p-2 border rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Entitet</label>
                <input
                  type="text"
                  maxLength={10}
                  value={entitet}
                  onChange={(e) => setEntitet(e.target.value)}
                  className="mt-1 w-full p-2 border rounded-md"
                />
              </div>
            </>
          )}

          {/* STRUČNA SPREMA */}
          {activeTab === 'strucnaSprema' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Stepen (npr. VII/1)</label>
                <input
                  type="text"
                  value={stepen}
                  onChange={(e) => setStepen(e.target.value)}
                  className="mt-1 w-full p-2 border rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Koeficijent</label>
                <input
                  type="number"
                  step="0.01"
                  value={koeficijent}
                  onChange={(e) => setKoeficijent(e.target.value)}
                  className="mt-1 w-full p-2 border rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Poresko Oslobođenje (KM)</label>
                <input
                  type="number"
                  step="0.01"
                  value={iznosPoreskogOslobodjenja}
                  onChange={(e) => setIznosPoreskogOslobodjenja(e.target.value)}
                  className="mt-1 w-full p-2 border rounded-md"
                />
              </div>
            </>
          )}

          {/* RADNO MJESTO */}
          {activeTab === 'radnoMjesto' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Šifra</label>
                <input
                  type="text"
                  value={sifra}
                  onChange={(e) => setSifra(e.target.value)}
                  className="mt-1 w-full p-2 border rounded-md"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Potrebna Stručna Sprema</label>
                <select
                  value={potrebnaStrucnaSpremaId}
                  onChange={(e) => setPotrebnaStrucnaSpremaId(e.target.value ? Number(e.target.value) : '')}
                  className="mt-1 w-full p-2 border rounded-md"
                >
                  <option value="">-- Izaberi --</option>
                  {strucneSpremeList.map((ss) => (
                    <option key={ss.id} value={ss.id}>{ss.naziv}</option>
                  ))}
                </select>
              </div>
              <div className="md:col-span-3">
                <label className="block text-sm font-medium text-gray-700">Opis</label>
                <textarea
                  rows={2}
                  value={opis}
                  onChange={(e) => setOpis(e.target.value)}
                  className="mt-1 w-full p-2 border rounded-md"
                />
              </div>
            </>
          )}

          {/* VRSTE RADA */}
          {activeTab === 'vrsteRada' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700">Šifra *</label>
                <input
                  type="text"
                  value={sifra}
                  onChange={(e) => setSifra(e.target.value)}
                  className="mt-1 w-full p-2 border rounded-md"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Procenat Isplate (%)</label>
                <input
                  type="number"
                  step="0.01"
                  value={procenatIsplate}
                  onChange={(e) => setProcenatIsplate(e.target.value)}
                  className="mt-1 w-full p-2 border rounded-md"
                />
              </div>
              <div className="flex items-center space-x-6 pt-6">
                <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                  <input
                    type="checkbox"
                    checked={ulaziUSatnicu}
                    onChange={(e) => setUlaziUSatnicu(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <span>Ulazi u satnicu</span>
                </label>
                <label className="flex items-center space-x-2 text-sm font-medium text-gray-700">
                  <input
                    type="checkbox"
                    checked={jeOporezivo}
                    onChange={(e) => setJeOporezivo(e.target.checked)}
                    className="h-4 w-4"
                  />
                  <span>Je oporezivo</span>
                </label>
              </div>
            </>
          )}
        </div>

        {/* Dugmad */}
        <div className="flex gap-2">
          <button
            type="submit"
            className={`px-4 py-2 text-white font-medium rounded-md ${
              editingId ? 'bg-amber-600 hover:bg-amber-700' : 'bg-green-600 hover:bg-green-700'
            }`}
          >
            {editingId ? 'Sačuvaj Izmjene' : 'Dodaj'}
          </button>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="px-4 py-2 bg-gray-500 text-white font-medium rounded-md hover:bg-gray-600"
            >
              Odustani
            </button>
          )}
        </div>
      </form>

      {/* Tabela sa pregledom polja */}
      <div className="bg-white border rounded-lg shadow-sm overflow-x-auto">
        {loading ? (
          <div className="p-4 text-center text-gray-500">Učitavanje...</div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead className="bg-gray-100 border-b">
              <tr>
                <th className="p-3 text-sm font-semibold text-gray-600">ID</th>
                <th className="p-3 text-sm font-semibold text-gray-600">Naziv</th>

                {activeTab === 'banke' && (
                  <>
                    <th className="p-3 text-sm font-semibold text-gray-600">Žiro Račun</th>
                    <th className="p-3 text-sm font-semibold text-gray-600">Aktivna</th>
                  </>
                )}

                {activeTab === 'opstina' && (
                  <>
                    <th className="p-3 text-sm font-semibold text-gray-600">Šifra Opštine</th>
                    <th className="p-3 text-sm font-semibold text-gray-600">Entitet</th>
                  </>
                )}

                {activeTab === 'strucnaSprema' && (
                  <>
                    <th className="p-3 text-sm font-semibold text-gray-600">Stepen</th>
                    <th className="p-3 text-sm font-semibold text-gray-600">Koeficijent</th>
                    <th className="p-3 text-sm font-semibold text-gray-600">Oslobođenje (KM)</th>
                  </>
                )}

                {activeTab === 'radnoMjesto' && (
                  <>
                    <th className="p-3 text-sm font-semibold text-gray-600">Šifra</th>
                    <th className="p-3 text-sm font-semibold text-gray-600">Opis</th>
                  </>
                )}

                {activeTab === 'vrsteRada' && (
                  <>
                    <th className="p-3 text-sm font-semibold text-gray-600">Šifra</th>
                    <th className="p-3 text-sm font-semibold text-gray-600">Procenat Isplate</th>
                    <th className="p-3 text-sm font-semibold text-gray-600">Satnica / Porez</th>
                  </>
                )}

                <th className="p-3 text-sm font-semibold text-gray-600 text-right">Akcije</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-4 text-center text-gray-500">
                    Nema unesenih podataka.
                  </td>
                </tr>
              ) : (
                items.map((item) => (
                  <tr
                    key={item.id}
                    onClick={() => handleSelectRow(item)}
                    className={`border-b cursor-pointer transition-colors ${
                      editingId === item.id ? 'bg-amber-50 font-medium' : 'hover:bg-gray-50'
                    }`}
                  >
                    <td className="p-3 text-sm text-gray-700">{item.id}</td>
                    <td className="p-3 text-sm text-gray-900 font-medium">{item.naziv}</td>

                    {activeTab === 'banke' && (
                      <>
                        <td className="p-3 text-sm text-gray-600">{item.ziroRacun || '-'}</td>
                        <td className="p-3 text-sm text-gray-600">{item.aktivna ? 'DA' : 'NE'}</td>
                      </>
                    )}

                    {activeTab === 'opstina' && (
                      <>
                        <td className="p-3 text-sm text-gray-600">{item.sifraOpstine || '-'}</td>
                        <td className="p-3 text-sm text-gray-600">{item.entitet || 'RS'}</td>
                      </>
                    )}

                    {activeTab === 'strucnaSprema' && (
                      <>
                        <td className="p-3 text-sm text-gray-600">{item.stepen || '-'}</td>
                        <td className="p-3 text-sm text-gray-600">{item.koeficijent ?? '-'}</td>
                        <td className="p-3 text-sm text-gray-600">{item.iznosPoreskogOslobodjenja ?? '0.00'}</td>
                      </>
                    )}

                    {activeTab === 'radnoMjesto' && (
                      <>
                        <td className="p-3 text-sm text-gray-600">{item.sifra || '-'}</td>
                        <td className="p-3 text-sm text-gray-600 truncate max-w-xs">{item.opis || '-'}</td>
                      </>
                    )}

                    {activeTab === 'vrsteRada' && (
                      <>
                        <td className="p-3 text-sm text-gray-600">{item.sifra}</td>
                        <td className="p-3 text-sm text-gray-600">{item.procenatIsplate}%</td>
                        <td className="p-3 text-sm text-gray-600">
                          {item.ulaziUSatnicu ? 'Satnica: DA' : 'Satnica: NE'} |{' '}
                          {item.jeOporezivo ? 'Porez: DA' : 'Porez: NE'}
                        </td>
                      </>
                    )}

                    <td className="p-3 text-sm text-right">
                      <button
                        onClick={(e) => handleDelete(e, item.id)}
                        className="px-3 py-1 bg-red-600 text-white rounded text-xs hover:bg-red-700"
                      >
                        Obriši
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}