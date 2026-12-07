export function formatPKR(paisa: number, showDecimals = false): string {
  const rupees = paisa / 100;

  return (
    'Rs. ' +
    rupees.toLocaleString('en-PK', {
      minimumFractionDigits: showDecimals ? 2 : 0,
      maximumFractionDigits: showDecimals ? 2 : 0,
    })
  );
}

export function formatDate(dateString: string): string {
  const date = new Date(dateString + 'T00:00:00');
  return date.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}