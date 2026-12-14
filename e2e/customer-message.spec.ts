import { test, expect } from '@playwright/test';
import { ADMIN_MFA_RESPONSE_FIXTURE } from '../src/features/auth/test/adminLoginResponseFixture';
import { customerDetailFixture } from '../src/features/customers/test/customerDetailFixture';
for (const fail of [false, true])
  test(`customer message validates, cancels and handles ${fail ? 'uncertain failure' : 'success'}`, async ({
    page,
    context,
  }) => {
    await context.addCookies([
      {
        name: 'emilist_admin_token',
        value: 'synthetic-session',
        url: 'http://127.0.0.1:4317',
        httpOnly: true,
      },
    ]);
    await page.route('**/api/admin-auth/current-user', (r) =>
      r.fulfill({ json: ADMIN_MFA_RESPONSE_FIXTURE }),
    );
    await page.route('**/api/admin/customers/sample-live/details', (r) =>
      r.fulfill({ json: customerDetailFixture() }),
    );
    const bodies: unknown[] = [];
    let release: () => void = () => {};
    const gate = new Promise<void>((resolve) => {
      release = resolve;
    });
    await page.route(
      '**/api/admin/customers/sample-live/messages',
      async (r) => {
        bodies.push(r.request().postDataJSON());
        await gate;
        return r.fulfill({
          status: fail ? 503 : 204,
          ...(fail ? { json: { message: 'unavailable' } } : {}),
        });
      },
    );
    await page.goto('/customers/sample-live');
    const trigger = page.getByRole('button', {
      name: 'Send Message',
      exact: true,
    });
    await trigger.click();
    let dialog = page.getByRole('dialog');
    await expect(dialog).toContainText('in-app notification and email');
    await dialog
      .getByRole('button', { name: 'Send Message', exact: true })
      .click();
    await expect(dialog.getByRole('alert')).toHaveCount(2);
    expect(bodies).toHaveLength(0);
    await dialog
      .getByRole('textbox', { name: 'Subject', exact: true })
      .fill(' Account update ');
    await dialog
      .getByRole('textbox', { name: 'Message', exact: true })
      .fill(' Please review your account. ');
    await dialog.getByRole('button', { name: 'Cancel', exact: true }).click();
    expect(bodies).toHaveLength(0);
    await expect(trigger).toBeFocused();
    await trigger.click();
    dialog = page.getByRole('dialog');
    await expect(
      dialog.getByRole('textbox', { name: 'Subject', exact: true }),
    ).toHaveValue(' Account update ');
    await dialog
      .getByRole('button', { name: 'Send Message', exact: true })
      .click();
    await expect(
      dialog.getByRole('button', { name: 'Sending…', exact: true }),
    ).toBeDisabled();
    release();
    if (fail) {
      await expect(dialog.getByRole('alert')).toContainText(
        'could not be confirmed',
      );
      await expect(
        dialog.getByRole('button', { name: 'Send Message', exact: true }),
      ).toBeDisabled();
    } else {
      await expect(dialog).toHaveCount(0);
      await expect(
        page.getByText('Customer message sent.', { exact: true }),
      ).toBeVisible();
      await trigger.click();
      await expect(
        page
          .getByRole('dialog')
          .getByRole('textbox', { name: 'Subject', exact: true }),
      ).toHaveValue('');
    }
    expect(bodies).toEqual([
      { subject: 'Account update', message: 'Please review your account.' },
    ]);
  });
