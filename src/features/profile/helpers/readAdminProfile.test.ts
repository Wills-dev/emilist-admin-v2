import { it, expect } from 'vitest';
import { readAdminProfile } from './readAdminProfile';
it('maps signed-in profile, activity and nested pagination without inferred location or event success', () => {
  const data = readAdminProfile({
    data: {
      admin: {
        id: 'sample',
        fullName: 'Sample Admin',
        email: 'admin@example.invalid',
        mobile: '+2348012345678',
        profileImage: null,
        department: 'Operations',
        jobTitle: 'Growth Manager',
        role: 'admin',
        permissions: [],
        status: 'Active',
        onlineStatus: 'offline',
        lastLoginAt: '2026-12-11T01:33:00.429Z',
        lastLoginIp: '198.51.100.1',
      },
      activity: [
        {
          _id: 'event',
          action: 'customer.password_reset_triggered',
          targetType: 'customer',
          targetUserId: 'sample-customer',
          createdAt: '2026-12-14T14:14:22.668Z',
        },
      ],
      pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
    },
  });
  expect(data.profile).toMatchObject({
    initials: 'SA',
    displayName: 'Sample Admin',
    image: undefined,
    location: '198.51.100.1',
    onlineStatus: 'offline',
    mobile: '+2348012345678',
  });
  expect(data.activity[0]).toMatchObject({
    key: 'event',
    action: 'customer.password_reset_triggered',
    targetId: 'sample-customer',
    date: '2026-12-14T14:14:22.668Z',
  });
  expect(data.pagination).toEqual({ page: 1, limit: 10, total: 1, pages: 1 });
});
it('accepts empty or unknown payloads without fixture fallback', () => {
  expect(readAdminProfile(null)).toMatchObject({
    profile: { displayName: '—', lastLogin: '—' },
    activity: [],
    mapped: false,
  });
  expect(
    readAdminProfile({
      data: {
        activity: [],
        pagination: { page: 1, limit: 10, total: 0, totalPages: 0 },
      },
    }),
  ).toMatchObject({
    mapped: true,
    activity: [],
    pagination: { total: 0, pages: 0 },
  });
});
