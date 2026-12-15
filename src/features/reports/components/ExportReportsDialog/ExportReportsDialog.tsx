'use client';
import { useState, useRef } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Button } from '@/components/ui/Button/Button';
import { useExportReport } from '@/features/reports/hooks/useExportReport/useExportReport';
import { Download } from 'lucide-react';
import { ActionDialog } from '@/components/molecules/ActionDialog/ActionDialog';
import { ExportReportForm } from '@/features/reports/components/ExportReportForm/ExportReportForm';
import type { DateRange } from '@/lib/date/calendarDates';
export function ExportReportsDialog({
  dates,
  live = false,
}: {
  dates: DateRange;
  live?: boolean;
}) {
  if (live) return <LiveExportReportsDialog dates={dates} />;
  return (
    <ActionDialog
      title="Export Reports"
      trigger={
        <button
          type="button"
          className="flex items-center gap-2 rounded-lg bg-[#20c46b] px-3 py-2 text-xs text-white transition-colors hover:bg-emerald-600 focus-visible:outline-2 focus-visible:outline-emerald-600 motion-reduce:transition-none"
        >
          <Download className="size-3.5" />
          Export reports
        </button>
      }
      confirmLabel="Download Report"
      note="Sample report selection only. Verified report files and export APIs are unavailable."
    >
      <ExportReportForm dates={dates} />
    </ActionDialog>
  );
}

function LiveExportReportsDialog({ dates }: { dates: DateRange }) {
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);
  const state = useExportReport();
  function close() {
    if (!state.pending) setOpen(false);
  }
  return (
    <>
      <Button
        ref={trigger}
        className="h-auto rounded-lg px-3 py-2 text-xs"
        onClick={() => setOpen(true)}
      >
        <Download />
        Export reports
      </Button>
      <Dialog.Root
        open={open}
        onOpenChange={(next) => {
          if (!next) close();
        }}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-40 bg-black/25" />
          <Dialog.Content
            onCloseAutoFocus={(event) => {
              event.preventDefault();
              trigger.current?.focus();
            }}
            onEscapeKeyDown={(event) => {
              if (state.pending) event.preventDefault();
            }}
            onPointerDownOutside={(event) => {
              if (state.pending) event.preventDefault();
            }}
            className="fixed inset-x-4 top-1/2 z-50 mx-auto max-h-[calc(100dvh_-_2rem)] max-w-lg -translate-y-1/2 overflow-y-auto rounded-2xl bg-white p-6 shadow-xl motion-safe:animate-[overview-enter_200ms_ease-out]"
          >
            <Dialog.Title className="text-xl font-semibold">
              Export Reports
            </Dialog.Title>
            <Dialog.Description className="mt-2 mb-5 text-sm text-slate-500">
              Choose a report, date interval and download format.
            </Dialog.Description>
            <ExportReportForm
              dates={dates}
              onCancel={close}
              pending={state.pending}
              error={state.error}
              onExport={async (values) => {
                const success = await state.download(values);
                if (success) setOpen(false);
                return success;
              }}
            />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
    </>
  );
}
