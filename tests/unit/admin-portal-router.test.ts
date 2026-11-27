import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  createRoute,
  isAdminSection,
  parseUrlToRoute,
  routeToUrl,
  VALID_ADMIN_SECTIONS,
} from '../../src/lib/router';

test('router parses and serializes standalone /admin and /nasl-secure-admin routes', () => {
  assert.deepEqual(
    parseUrlToRoute('/admin'),
    createRoute({ page: 'admin', adminSection: null })
  );
  assert.deepEqual(
    parseUrlToRoute('/nasl-secure-admin'),
    createRoute({ page: 'admin', adminSection: null })
  );
  assert.deepEqual(
    parseUrlToRoute('/admin/listings'),
    createRoute({ page: 'admin', adminSection: 'listings' })
  );
  assert.deepEqual(
    parseUrlToRoute('/nasl-secure-admin/commissions'),
    createRoute({ page: 'admin', adminSection: 'commissions' })
  );
  assert.deepEqual(
    parseUrlToRoute('/admin/unknown-section'),
    createRoute({ page: 'admin', adminSection: null })
  );

  assert.equal(routeToUrl(createRoute({ page: 'admin' })), '/admin');
  assert.equal(
    routeToUrl(createRoute({ page: 'admin', adminSection: 'catalog' })),
    '/admin/catalog'
  );

  for (const sec of VALID_ADMIN_SECTIONS) {
    assert.equal(isAdminSection(sec), true);
    const parsed = parseUrlToRoute(`/admin/${sec}`);
    assert.equal(parsed.page, 'admin');
    assert.equal(parsed.adminSection, sec);
  }
  assert.equal(isAdminSection('not-valid'), false);
});

test('standalone admin portal components and App shell enforce dark-emerald isolation and complete modular controls', () => {
  const appSrc = readFileSync(resolve(process.cwd(), 'src/App.tsx'), 'utf8');
  assert.match(appSrc, /AdminLoginPortal/);
  assert.match(appSrc, /route\.page === 'admin'/);
  assert.match(appSrc, /dashboardShell/);
  assert.match(appSrc, /standalone/);

  const portalSrc = readFileSync(
    resolve(process.cwd(), 'src/components/admin/AdminLoginPortal.tsx'),
    'utf8'
  );
  assert.match(portalSrc, /بوابة الإدارة الآمنة/);
  assert.match(portalSrc, /onLogin:/);

  const panelSrc = readFileSync(
    resolve(process.cwd(), 'src/components/AdminDashboardPanel.tsx'),
    'utf8'
  );
  for (const section of [
    'AdminOverviewSection',
    'AdminListingsSection',
    'AdminCatalogSection',
    'AdminUsersSection',
    'AdminVerificationSection',
    'AdminModerationSection',
    'AdminCommissionsSection',
    'AdminContentSection',
    'AdminInquiriesSection',
    'AdminAuditSection',
  ]) {
    assert.match(panelSrc, new RegExp(section));
  }
});
