'use client';

import React, { useState } from 'react';

export interface DateInputProps {
  label: string;
  name: string;
  required?: boolean;
  defaultValue?: string;
  className?: string;
}

export function DateInput({ 
  label, 
  name, 
  required = false, 
  defaultValue = '', 
  className = '' 
}: DateInputProps) {
  // Pretvaranje ISO formata (YYYY-MM-DD) u prikaz (DD/MM/YYYY) ako vrijednost postoji
  const formatToDisplay = (isoDate: string) => {
    if (!isoDate) return '';
    const parts = isoDate.split('-');
    if (parts.length === 3) {
      return `${parts[2]}/${parts[1]}/${parts[0]}`;
    }
    return isoDate;
  };

  const [displayValue, setDisplayValue] = useState(formatToDisplay(defaultValue));
  const [isoValue, setIsoValue] = useState(defaultValue);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let inputVal = e.target.value;

    // Uzimamo samo brojeve iz unosa
    let numbers = inputVal.replace(/\D/g, '');
    
    // Ograničavamo na maksimalno 8 cifara (ddmmyyyy)
    if (numbers.length > 8) {
      numbers = numbers.slice(0, 8);
    }

    let formatted = '';
    let iso = '';

    // Formatiramo u hodu sa kosim crtama
    if (numbers.length > 0) {
      const day = numbers.slice(0, 2);
      formatted = day;

      if (numbers.length >= 3) {
        const month = numbers.slice(2, 4);
        formatted = `${day}/${month}`;

        if (numbers.length >= 5) {
          const year = numbers.slice(4, 8);
          formatted = `${day}/${month}/${year}`;

          if (year.length === 4) {
            iso = `${year}-${month}-${day}`;
          }
        }
      } else if (numbers.length === 3) {
        formatted = `${day}/${numbers.slice(2, 3)}`;
      }
    }

    setDisplayValue(formatted);
    setIsoValue(iso);
  };

  return (
    <div className={className}>
      <label className="block text-sm font-medium text-gray-700">
        {label} {required && '*'}
      </label>
      <div className="relative">
        {/* Sakriveni input šalje tačan YYYY-MM-DD format serveru/bazi */}
        <input 
          type="hidden" 
          name={name} 
          value={isoValue} 
        />
        {/* Vidljivi tekstualni input sa podrškom za brisanje */}
        <input
          type="text"
          required={required}
          placeholder="dd/mm/yyyy"
          value={displayValue}
          onChange={handleChange}
          maxLength={10}
          className="w-full border p-2 rounded mt-1"
        />
      </div>
    </div>
  );
}