// Shared display constants for recruiting status. Imported by Directory, Dashboard, and
// the Pipeline board so colors/order stay consistent everywhere.

// Funnel order, coldest/earliest -> committed, with Cold parked at the end.
export const STATUS_ORDER = ['Prospect', 'Evaluation', 'Offered', 'Committed', 'Cold']

// Tailwind badge classes (text + background) per status. Tinted (/20) backgrounds with
// bright text so badges stay legible on the dark theme.
export const STATUS_COLORS = {
  Prospect: 'bg-slate-500/20 text-slate-300',
  Evaluation: 'bg-blue-500/20 text-blue-300',
  Offered: 'bg-amber-500/20 text-amber-300',
  Committed: 'bg-green-500/20 text-green-300',
  Cold: 'bg-red-500/20 text-red-300',
}

// Solid bar fills per status, for funnel / breakdown charts.
export const STATUS_BAR = {
  Prospect: 'bg-slate-400',
  Evaluation: 'bg-blue-500',
  Offered: 'bg-amber-500',
  Committed: 'bg-jets-teal',
  Cold: 'bg-red-400',
}
