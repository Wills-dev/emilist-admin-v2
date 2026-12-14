import { descriptionParagraphs } from '@/lib/format/descriptionParagraphs';
import type { CustomerDetailPresentation } from '@/features/customers/types/customerTypes';
function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function text(value: unknown) {
  return typeof value === 'string' ? value : '';
}
export function readCustomerDetails(
  body: unknown,
  id: string,
): CustomerDetailPresentation | undefined {
  const data = record(record(body)?.data);
  if (!data || data.id !== id) return undefined;
  const date = text(data.dateJoined);
  const joined =
    date && Number.isFinite(Date.parse(date))
      ? new Intl.DateTimeFormat('en-GB', {
          dateStyle: 'medium',
          timeZone: 'UTC',
        }).format(new Date(date))
      : '';
  const name =
    text(data.fullName) ||
    [text(data.firstName), text(data.middleName), text(data.lastName)]
      .filter(Boolean)
      .join(' ');
  const phone = (value: unknown) => {
    const number = text(value);
    const code = text(data.countryCode);
    return number
      ? code
        ? `${code.startsWith('+') ? code : `+${code}`} ${number}`
        : number
      : '';
  };
  const status = text(data.status);
  return {
    id,
    fullName: name,
    listName: name,
    username: text(data.username),
    uniqueId: text(data.uniqueId),
    email: text(data.email),
    joined,
    phone: phone(data.mobile),
    address: text(data.homeAddress),
    complete:
      typeof data.profileComplete === 'boolean'
        ? data.profileComplete
        : undefined,
    status: ['Active', 'Inactive', 'Suspended'].includes(status)
      ? (status as 'Active' | 'Inactive' | 'Suspended')
      : undefined,
    verified: data.isVerified === true,
    displayImage: text(data.displayImage),
    bio: descriptionParagraphs(data.bio).join('\n\n'),
    details: {
      registered: joined,
      firstName: text(data.firstName),
      middleName: text(data.middleName),
      lastName: text(data.lastName),
      gender: text(data.gender),
      language: Array.isArray(data.languages)
        ? data.languages
            .filter((value): value is string => typeof value === 'string')
            .join(', ')
        : '',
      city: text(data.city),
      state: text(data.state),
      country: text(data.country),
      mobilePhone: phone(data.mobile),
      businessPhone: phone(data.businessMobile),
      whatsapp: phone(data.whatsAppNumber),
    },
  };
}
