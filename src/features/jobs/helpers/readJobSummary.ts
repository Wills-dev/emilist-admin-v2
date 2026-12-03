import {
  BriefcaseBusiness,
  FileUser,
  Files,
  CirclePause,
  FileCheck,
} from 'lucide-react';
const definitions = [
  { key: 'active', label: 'Total Active Jobs', icon: BriefcaseBusiness },
  { key: 'applicants', label: 'Total Applicants', icon: FileUser },
  { key: 'overdue', label: 'Overdue Jobs', icon: Files },
  { key: 'paused', label: 'Paused Jobs', icon: CirclePause },
  { key: 'completed', label: 'Completed Jobs', icon: FileCheck },
] as const;
function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
// Presentation mapping only; the supplied total counts all jobs, not active jobs.
export function readJobSummary(body: unknown) {
  const data = record(record(body)?.data);
  return definitions.map(({ key, label, icon }) => {
    const value = data?.[key];
    return {
      label,
      icon,
      value:
        typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
          ? value.toLocaleString('en-NG')
          : '—',
    };
  });
}
