'use client';

import { useState, useEffect, use } from 'react';
import { createRadnikAction } from '@/app/actions/radnikActions';
import { DateInput } from '@/components/DateInput'; // <-- Uvoz komponente

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

export default function UnosRadnikaPage({ params }: { params: Promise<{ dbName: string }> }) {
  const { dbName } = use(params);

  const [banke, setBanke] = useState<any[]>([]);
  const [opstine, setOpstine] = useState<any[]>([]);
  const [sprema, setSprema] = useState<any[]>([]);
  const [radnaMjesta, setRadnaMjesta] = useState<any[]>([]);

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    async function loadLookups() {
      if (!dbName) return;

      const fetchLookup = async (endpoint: string) => {
        try {
          const res = await fetch(`${API_URL}${endpoint}`, {
            headers: {
              'x-tenant-id': dbName,
              'x-tenant-db': dbName,
            },
          });
          if (!res.ok) return [];
          const data = await res.json();
          return Array.isArray(data) ? data : [];
        } catch (err) {
          return [];
        }
      };

      const [bankeData, opstineData, spremaData, radnaMjestaData] = await Promise.all([
        fetchLookup('/api/lookup/banke'),
        fetchLookup('/api/lookup/opstina'),
        fetchLookup('/api/lookup/strucnaSprema'),
        fetchLookup('/api/lookup/radnoMjesto'),
      ]);

      setBanke(bankeData);
      setOpstine(opstineData);
      setSprema(spremaData);
      setRadnaMjesta(radnaMjestaData);
    }

    loadLookups();
  }, [dbName]);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    const formData = new FormData(e.currentTarget);
    try {
      await createRadnikAction(dbName, formData);
      setMessage('Radnik i ugovor su uspješno sačuvani!');
      (e.target as HTMLFormElement).reset();
    } catch (err: any) {
      setMessage(`Greška: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-6 bg-white shadow-md rounded-lg my-8">
      <h1 className="text-2xl font-bold mb-6 text-gray-800">Unos Novog Radnika i Ugovora</h1>
      {message && <div className="p-3 mb-4 text-sm bg-blue-100 text-blue-800 rounded">{message}</div>}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* 1. Matični podaci */}
        <div>
          <h2 className="text-lg font-semibold text-gray-700 border-b pb-2 mb-4">1. Matični Podaci</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Šifra radnika *</label>
              <input required type="number" name="sifra" className="w-full border p-2 rounded mt-1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">JMBG *</label>
              <input required name="jmbg" maxLength={13} className="w-full border p-2 rounded mt-1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Ime *</label>
              <input required name="ime" className="w-full border p-2 rounded mt-1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Prezime *</label>
              <input required name="prezime" className="w-full border p-2 rounded mt-1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Ime roditelja</label>
              <input name="imeRoditelja" className="w-full border p-2 rounded mt-1" />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Adresa</label>
              <input name="adresa" className="w-full border p-2 rounded mt-1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Žiro račun</label>
              <input name="ziroRacun" maxLength={20} className="w-full border p-2 rounded mt-1" />
            </div>
          </div>
        </div>

        {/* 2. Šifrarnici */}
        <div>
          <h2 className="text-lg font-semibold text-gray-700 border-b pb-2 mb-4">2. Šifrarnici / Povezivanje</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Banka</label>
              <select name="bankaId" className="w-full border p-2 rounded mt-1 bg-white">
                <option value="">-- Izaberi banku --</option>
                {banke.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.nazivBanke || b.naziv}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Opština prebivališta *</label>
              <select required name="opstinaPrebivalistaId" className="w-full border p-2 rounded mt-1 bg-white">
                <option value="">-- Izaberi opštinu --</option>
                {opstine.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.nazivOpstine || o.naziv} {o.sifra ? `(${o.sifra})` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Stručna sprema *</label>
              <select required name="strucnaSpremaId" className="w-full border p-2 rounded mt-1 bg-white">
                <option value="">-- Izaberi spremu --</option>
                {sprema.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.naziv}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Radno Mjesto *</label>
              <select required name="radnoMjestoId" className="w-full border p-2 rounded mt-1 bg-white">
                <option value="">-- Izaberi radno mjesto --</option>
                {radnaMjesta.map((rm) => (
                  <option key={rm.id} value={rm.id}>
                    {rm.naziv}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* 3. Prethodni staž */}
        <div>
          <h2 className="text-lg font-semibold text-gray-700 border-b pb-2 mb-4">3. Prethodni Staž (van firme)</h2>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Godine</label>
              <input type="number" defaultValue={0} name="stazGodineVanFirme" className="w-full border p-2 rounded mt-1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Mjeseci</label>
              <input type="number" defaultValue={0} name="stazMjeseciVanFirme" className="w-full border p-2 rounded mt-1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Dani</label>
              <input type="number" defaultValue={0} name="stazDaniVanFirme" className="w-full border p-2 rounded mt-1" />
            </div>
          </div>
        </div>

        {/* 4. Početni ugovor o radu */}
        <div>
          <h2 className="text-lg font-semibold text-gray-700 border-b pb-2 mb-4">4. Početni Ugovor o Radu</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700">Broj ugovora *</label>
              <input required name="brojUgovora" className="w-full border p-2 rounded mt-1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Vrsta ugovora *</label>
              <select name="vrstaUgovora" className="w-full border p-2 rounded mt-1 bg-white">
                <option value="NEODREDJENO">Na neodređeno</option>
                <option value="ODREDJENO">Na određeno</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Ugovorena Bruto Plata (KM) *</label>
              <input required type="number" step="0.01" name="ugovorenaBrutoPlata" className="w-full border p-2 rounded mt-1" />
            </div>
            <div>
              <label htmlFor="topliObrokDnevno" className="block text-sm font-medium text-gray-700">
                Topli obrok po danu (KM)
              </label>
              <input type="number" step="0.01" defaultValue={0} id="topliObrokDnevno" name="topliObrokDnevno" className="w-full border p-2 rounded mt-1" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">Naknada za prevoz (KM)</label>
              <input type="number" step="0.01" defaultValue={0} name="naknadaZaPrevoz" className="w-full border p-2 rounded mt-1" />
            </div>

            {/* Korišćenje DateInput komponente i za datum početka važenja ugovora */}
            <DateInput label="Važi od" name="vaziOd" required={true} />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white font-semibold py-3 rounded shadow hover:bg-blue-700 transition disabled:opacity-50"
        >
          {loading ? 'Sačuvavanje...' : 'Sačuvaj Radnika i Ugovor'}
        </button>
      </form>
    </div>
  );
}