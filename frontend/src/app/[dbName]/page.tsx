'use client';

import { use } from 'react';
import Link from 'next/link';

export default function DatabaseDetailsPage({ params }: { params: Promise<{ dbName: string }> }) {
  const { dbName } = use(params);

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-2 text-slate-800">
        Glavni meni
      </h1>

      <p className="text-slate-600 mb-8">
        Izaberite željenu sekciju za unos, pregled i administraciju podataka:
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Link ka Radnicima */}
        <Link 
          href={`/${dbName}/radnici`}
          className="p-6 bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md hover:border-blue-400 transition-all block group"
        >
          <h2 className="text-xl font-semibold text-slate-700 group-hover:text-blue-600 mb-2">
            👥 Radnici
          </h2>
          <p className="text-slate-500 text-sm">
            Pregled, unos novih radnika, matični podaci, prethodni staž i ugovori o radu.
          </p>
        </Link>

        {/* Link ka Šifrarnicima */}
        <Link 
          href={`/${dbName}/sifrarnici`}
          className="p-6 bg-white border border-slate-200 rounded-lg shadow-sm hover:shadow-md hover:border-blue-400 transition-all block group"
        >
          <h2 className="text-xl font-semibold text-slate-700 group-hover:text-blue-600 mb-2">
            📚 Šifrarnici
          </h2>
          <p className="text-slate-500 text-sm">
            Upravljanje šifrarnicima banaka, opština, stručnih sprema, radnih mjesta i drugih parametara.
          </p>
        </Link>
      </div>
    </div>
  );
}