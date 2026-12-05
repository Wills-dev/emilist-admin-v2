import { JOB_ROUTES } from '@/constants/routes';
import { formatNaira } from '@/lib/format/formatNaira';
import { formatJobDate } from '@/features/jobs/helpers/jobDetailHelpers';
import { JobInvoicePresentation } from '@/features/jobs/components/JobInvoicePresentation/JobInvoicePresentation';
import type { JobInvoice } from '@/features/jobs/types/jobDetailTypes';
export function JobInvoiceCard({
  invoice,
  jobId,
  position,
}: {
  invoice: JobInvoice;
  jobId: string;
  position: number;
}) {
  return (
    <JobInvoicePresentation
      title={`Invoice ${position}`}
      number={invoice.number}
      billedTo={invoice.billedTo}
      tag={invoice.label}
      tagHref={
        invoice.milestoneId
          ? JOB_ROUTES.milestone(jobId, invoice.milestoneId)
          : undefined
      }
      issued={formatJobDate(invoice.issued)}
      due={formatJobDate(invoice.due)}
      paidOn={invoice.paidOn ? formatJobDate(invoice.paidOn) : undefined}
      subtotal={formatNaira(invoice.amount)}
      total={invoice.amount.toLocaleString('en-NG', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}
      currency="NGN"
      status={invoice.status}
    />
  );
}
