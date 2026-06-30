// Shared display constants for recruiting status. Imported by Directory, Dashboard, and
// the Pipeline board so colors/order stay consistent everywhere.

// Funnel order, coldest/earliest -> committed, with Cold parked at the end.
export const STATUS_ORDER = ['Prospect', 'Evaluation', 'Offered', 'Committed', 'Cold']

// Tailwind badge classes (text + background) per status.
export const STATUS_COLORS = {
  Prospect: 'bg-gray-100 text-gray-700',
  Evaluation: 'bg-blue-100 text-blue-700',
  Offered: 'bg-amber-100 text-amber-800',
  Committed: 'bg-green-100 text-green-700',
  Cold: 'bg-red-100 text-red-700',
}

// Solid bar fills per status, for funnel / breakdown charts.
export const STATUS_BAR = {
  Prospect: 'bg-gray-400',
  Evaluation: 'bg-blue-500',
  Offered: 'bg-amber-500',
  Committed: 'bg-jets-green',
  Cold: 'bg-red-400',
}
