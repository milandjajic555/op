export const formatDbDisplayName = (dbName: string): string => {
  if (!dbName) return '';
  return dbName.replace(/_/g, ' ');
};

export const sanitizeDbName = (input: string): string => {
  return input.trim().replace(/\s+/g, '_');
};

export function formatDate(dateString?: string | null): string {
  if (!dateString) return '-';

  try {
    // Uzimamo samo dio sa datumom prije eventualnog 'T' (u slučaju ISO timestampa)
    const datePart = dateString.split('T')[0];
    const [year, month, day] = datePart.split('-');

    if (year && month && day) {
      return `${day}/${month}/${year}`;
    }

    return dateString;
  } catch (error) {
    return dateString;
  }
}