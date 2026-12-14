import { descriptionParagraphs } from '@/lib/format/descriptionParagraphs';
function record(value: unknown): Record<string, unknown> | undefined {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : undefined;
}
function text(value: unknown) {
  return typeof value === 'string' ? value : undefined;
}
function number(value: unknown) {
  return typeof value === 'number' && Number.isFinite(value) && value >= 0
    ? value
    : undefined;
}
function strings(value: unknown) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : [];
}
function imageUrl(value: unknown) {
  const url = text(value);
  return url?.match(/^\[[^\]]*\]\((https:\/\/[^\s]+)\)$/)?.[1] ?? url;
}
// Tolerant mapping of the supplied service array; unknown credential item shapes stay unavailable.
export function readCustomerServices(body: unknown, customerId: string) {
  const data = record(body)?.data;
  return {
    mapped: Array.isArray(data),
    services: (Array.isArray(data) ? data : []).flatMap((value, index) => {
      const row = record(value);
      if (!row || row.userId !== customerId) return [];
      const metrics = record(row.metrics);
      const currency = text(row.currency);
      const money = (amount: unknown) => {
        const value = number(amount);
        return value === undefined
          ? undefined
          : currency && /^[A-Z]{3}$/.test(currency)
            ? new Intl.NumberFormat('en-NG', {
                style: 'currency',
                currency,
                maximumFractionDigits: 2,
                minimumFractionDigits: 0,
              }).format(value)
            : value.toLocaleString('en-NG');
      };
      const rating = number(metrics?.rating);
      const completion = number(metrics?.jobCompletionRate);
      return [
        {
          id: text(row._id) ?? String(index),
          categories: strings(row.services),
          name: text(row.businessName),
          description: descriptionParagraphs(row.businessDescription).join(
            '\n\n',
          ),
          bio: descriptionParagraphs(row.bio).join('\n\n'),
          location: [
            text(row.businessCity),
            text(row.businessState),
            text(row.businessCountry),
          ]
            .filter(Boolean)
            .join(', '),
          verified: row.isVerified === true,
          expertType: text(row.expertType),
          price: money(row.startingPrice),
          rateUnit: text(row.rateUnit),
          coverage: strings(row.coverageArea),
          images: Array.isArray(row.businessImages)
            ? row.businessImages.flatMap((item) => {
                const url = imageUrl(record(item)?.imageUrl);
                return url ? [url] : [];
              })
            : [],
          fields: [
            ['Business Address', text(row.businessAddress)],
            ['City', text(row.businessCity)],
            ['State', text(row.businessState)],
            ['Country', text(row.businessCountry)],
            ['Phone Number', text(row.phoneNumber)],
            ['Languages', strings(row.languages).join(', ')],
            ['Year Founded', text(row.yearFounded)],
            [
              'Employees',
              number(row.numberOfEmployee)?.toLocaleString('en-NG'),
            ],
            ['Notice Period', text(row.noticePeriod)],
            ['Service Coverage State(s)', strings(row.coverageArea).join(', ')],
          ],
          metrics: [
            [
              'Jobs Completed',
              number(metrics?.jobsCompleted)?.toLocaleString('en-NG'),
            ],
            ['Total Earnings', money(metrics?.totalEarnings)],
            [
              'Rating',
              rating !== undefined && rating <= 5 ? `${rating}/5` : undefined,
            ],
            [
              'Job Completion Rate',
              completion !== undefined && completion <= 100
                ? `${completion}%`
                : undefined,
            ],
          ],
          evidence: [
            ['Certification', row.certification],
            ['Membership', row.membership],
            ['Insurance', row.insurance],
          ].map(([label, value]) => ({
            label: String(label),
            empty: Array.isArray(value) && value.length === 0,
            records: (Array.isArray(value) ? value : []).flatMap(
              (item, index) => {
                const credential = record(item);
                if (!credential) return [];
                const date = (value: unknown) => {
                  const raw = text(value);
                  return raw && Number.isFinite(Date.parse(raw))
                    ? new Intl.DateTimeFormat('en-GB', {
                        dateStyle: 'medium',
                        timeZone: 'UTC',
                      }).format(new Date(raw))
                    : undefined;
                };
                const fields: [string, string | undefined][] =
                  label === 'Certification'
                    ? [
                        [
                          'Issuing Organisation',
                          text(credential.issuingOrganisation),
                        ],
                        [
                          'Verification Number',
                          text(credential.verificationNumber),
                        ],
                        ['Issued On', date(credential.issuingDate)],
                        ['Expires On', date(credential.expiringDate)],
                        [
                          'Verification',
                          typeof credential.isVerified === 'boolean'
                            ? credential.isVerified
                              ? 'Verified'
                              : 'Not verified'
                            : undefined,
                        ],
                        [
                          'Expiry Status',
                          typeof credential.isCertificateExpire === 'boolean'
                            ? credential.isCertificateExpire
                              ? 'Expired'
                              : 'Not expired'
                            : undefined,
                        ],
                      ]
                    : label === 'Membership'
                      ? [
                          ['Organisation', text(credential.organisation)],
                          ['Position Held', text(credential.positionHeld)],
                          ['Start Date', date(credential.startDate)],
                          ['End Date', date(credential.endDate)],
                          [
                            'Expiry Status',
                            typeof credential.isMembershipExpire === 'boolean'
                              ? credential.isMembershipExpire
                                ? 'Expired'
                                : 'Not expired'
                              : undefined,
                          ],
                        ]
                      : [
                          [
                            'Issuing Organisation',
                            text(credential.issuingOrganisation),
                          ],
                          ['Coverage', text(credential.coverage)],
                          [
                            'Description',
                            descriptionParagraphs(credential.description).join(
                              '\n\n',
                            ),
                          ],
                        ];
                const certificate = imageUrl(credential.certificate);
                return [
                  {
                    id: text(credential._id) ?? String(index),
                    fields,
                    images:
                      label === 'Certification' && certificate
                        ? [certificate]
                        : [],
                  },
                ];
              },
            ),
          })),
        },
      ];
    }),
  };
}
