import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { hashPassword } from '../../server/auth/password';
import {
  attachDiagnostics,
  inspectViewportLayout,
  launchChromiumBrowser,
  startE2EServer,
  type TestServerHandle,
} from './helpers/browser';

const STRONG_PASSWORD = 'SouqTest!2026#Safe';
const ADMIN_PHONE = '0508887766';
const SELLER_PHONE = '0507776655';

let srvHandle: TestServerHandle;
let browser: any;

function buildMinimalPngBuffer(): Buffer {
  // Valid 1x1 PNG file accepted by magic bytes inspection
  return Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==',
    'base64'
  );
}

before(async () => {
  srvHandle = await startE2EServer();
  const store = srvHandle.server.getStore();

  // Disable promo by default for deterministic 1% payment & review workflow
  store.commissionSettings = {
    ...(store.commissionSettings || {}),
    commissionRatePercent: 1,
    promoEnabled: false,
    promoFreeDays: 30,
    promoFreeListingsCount: 2,
    featuredWeeklyPriceSar: 35,
    bankName: '',
    accountHolderName: '',
    iban: '',
    updatedAt: new Date().toISOString(),
  };

  // Seed admin user
  const adminId = 'usr_comm_e2e_admin';
  store.users.push({
    id: adminId,
    phone: ADMIN_PHONE,
    email: 'comm-admin@souq.test',
    name: 'مشرف المالية',
    role: 'admin',
    status: 'active',
    createdAt: new Date().toISOString(),
    phoneVerifiedAt: null,
  });
  store.credentials.push({
    userId: adminId,
    passwordHash: await hashPassword(STRONG_PASSWORD),
    updatedAt: new Date().toISOString(),
  });

  // Seed seller user with an active Published multi-animal listing
  const sellerId = 'usr_comm_e2e_seller';
  store.users.push({
    id: sellerId,
    phone: SELLER_PHONE,
    email: 'comm-seller@souq.test',
    name: 'مربي نجد',
    role: 'seller',
    status: 'active',
    createdAt: new Date(Date.now() - 60 * 24 * 3600 * 1000).toISOString(),
    phoneVerifiedAt: null,
  });
  store.credentials.push({
    userId: sellerId,
    passwordHash: await hashPassword(STRONG_PASSWORD),
    updatedAt: new Date().toISOString(),
  });
  store.listings.push({
    id: 'lst_comm_e2e_1',
    sellerId,
    title: 'قطيع نعيمي صافي عدد 5 رؤوس',
    categoryId: store.categories[0].id,
    subCategoryId: store.categories.find((c: any) => c.parentId)?.id || null,
    breedId: store.breeds[0].id,
    regionId: store.regions[0].id,
    city: 'الرياض',
    priceAmount: 2000,
    priceType: 'Fixed',
    quantity: 5,
    ageCategory: 'جذع',
    gender: 'Male',
    weightApproxKg: 45,
    vaccinated: true,
    healthStatus: 'Healthy',
    description: 'حلال طيب وصافي جاهز للمبيع الكلي أو الجزئي',
    status: 'Published',
    isFeatured: false,
    featuredRequested: false,
    commissionPledgeAccepted: true,
    viewsCount: 12,
    likesCount: 2,
    images: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  });
  srvHandle.server.flushStore();

  const launched = await launchChromiumBrowser();
  browser = launched.browser;
});

after(async () => {
  if (browser) await browser.close();
  if (srvHandle) await srvHandle.cleanup();
});

test('Public /commission page, navigation rules, RTL/LTR switch, Seller partial sale + receipt upload + Financials tab, and Admin IBAN/review E2E', async () => {
  // 1. Visitor checks /commission route, Footer, Pricing ("امتيازاتنا"), and Header mega menu rules
  const visitorCtx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    locale: 'ar-SA',
  });
  const visitorPage = await visitorCtx.newPage();
  const visitorDiag = attachDiagnostics(visitorPage);

  try {
    await visitorPage.goto(`${srvHandle.baseUrl}/commission`, { waitUntil: 'networkidle' });
    await visitorPage.waitForSelector('h1');

    const headingText = await visitorPage.locator('h1').textContent();
    assert.ok(headingText?.includes('حساب وسداد') && headingText?.includes('رسوم المنصة'));

    // No fictional IBAN shown before admin sets it
    const bodyText = await visitorPage.locator('body').innerText();
    assert.ok(!/SA\d{22}/i.test(bodyText), 'No fictional IBAN should appear before admin configures one');
    assert.ok(bodyText.includes('لم تُضف بيانات الآيبان البنكي'));

    // Auth gate on payment confirmation for visitors
    assert.ok(bodyText.includes('تسجيل الدخول لتأكيد الحوالة') || bodyText.includes('سجّل الدخول'));

    // Commission calculator works accurately (enter 10000 -> 100 ر.س)
    const calcInput = visitorPage.locator('#commission-calc-amount');
    await calcInput.fill('10000');
    const calcCardText = await visitorPage.locator('body').innerText();
    assert.ok(calcCardText.includes('100'), 'Expected 1% of 10000 SAR = 100 SAR');

    // Commission calculator must NOT be in the livestock tools mega menu
    const servicesNavBtn = visitorPage.locator('header button[aria-controls="drop-services"]').first();
    assert.equal(await servicesNavBtn.count(), 1, 'Tools mega menu button should exist');
    await servicesNavBtn.click();
    const megaMenuText = await visitorPage.locator('#drop-services').innerText();
    assert.ok(!megaMenuText.includes('حساب وسداد رسوم المنصة'), 'Commission calculator must be excluded from tools mega menu');

    // Footer links to /commission
    const footerCommBtn = visitorPage.locator('footer button:has-text("حساب وسداد رسوم المنصة")');
    assert.equal(await footerCommBtn.count(), 1, 'Footer should include commission page link');

    // Pricing ("امتيازاتنا") page includes explanation and link to /commission
    await visitorPage.goto(`${srvHandle.baseUrl}/pricing`, { waitUntil: 'networkidle' });
    const pricingLink = visitorPage.locator('button:has-text("حساب وسداد رسوم المنصة")').first();
    assert.equal(await pricingLink.count(), 1, 'Pricing page should link to commission page');
    await pricingLink.click();
    await visitorPage.waitForFunction(() => (globalThis as any).location.pathname === '/commission');

    // Switch to English LTR via header language menu and verify layout & zero overflow (desktop 1440 + mobile 390)
    await visitorPage.setViewportSize({ width: 1440, height: 900 });
    await visitorPage.locator('#languageToggle').click();
    await visitorPage.locator('button[role="menuitemradio"]:has-text("English")').click();
    await visitorPage.waitForFunction(() => (globalThis as any).document.documentElement.dir === 'ltr');
    const ltrLayout = await inspectViewportLayout(visitorPage);
    assert.equal(ltrLayout.dir, 'ltr');
    assert.equal(ltrLayout.overflowPx, 0, 'LTR /commission had horizontal overflow at 1440px');
    const enH1 = await visitorPage.locator('h1').textContent();
    assert.ok(enH1?.includes('Platform Fee'));

    await visitorPage.setViewportSize({ width: 390, height: 844 });
    const mobileLtrLayout = await inspectViewportLayout(visitorPage);
    assert.equal(mobileLtrLayout.overflowPx, 0, 'LTR /commission had horizontal overflow at 390px');

    assert.equal(visitorDiag.pageErrors.length, 0, `Visitor page errors: ${visitorDiag.pageErrors.join('; ')}`);
    assert.equal(visitorDiag.failedResponses.length, 0, `Visitor failed HTTP: ${JSON.stringify(visitorDiag.failedResponses)}`);
  } finally {
    await visitorCtx.close();
  }

  // 2. Seller signs in, completes partial sale + receipt upload in Dashboard, and checks Financials tab (desktop + mobile)
  const sellerCtx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    locale: 'ar-SA',
  });
  const sellerPage = await sellerCtx.newPage();
  const sellerDiag = attachDiagnostics(sellerPage);

  try {
    await sellerPage.goto(`${srvHandle.baseUrl}/login`, { waitUntil: 'networkidle' });
    await sellerPage.waitForSelector('#auth-phone');
    await sellerPage.fill('#auth-phone', SELLER_PHONE);
    await sellerPage.fill('#auth-password', STRONG_PASSWORD);
    await sellerPage.locator('section[aria-label="تسجيل الدخول"] button[type="submit"]').click();
    await sellerPage.waitForFunction(() => (globalThis as any).location.pathname !== '/login');
    await sellerPage.goto(`${srvHandle.baseUrl}/dashboard`, { waitUntil: 'networkidle' });

    await sellerPage.waitForSelector('table button:has-text("تحديد كمباع")');

    // Open MarkSoldModal for listing with quantity 5
    await sellerPage.locator('table button:has-text("تحديد كمباع")').first().click();
    await sellerPage.waitForSelector('#mark-sold-quantity');

    // Partial sale: 2 heads out of 5 for 4000 SAR -> 40 SAR commission
    await sellerPage.locator('#mark-sold-quantity').fill('2');
    await sellerPage.locator('#mark-sold-sale-amount').fill('4000');
    await sellerPage.locator('button:has-text("تأكيد البيع والمتابعة")').click();

    // Moves to transfer confirmation step -> upload PNG receipt & submit
    await sellerPage.waitForSelector('#modal-transfer-ref');
    await sellerPage.locator('#modal-transfer-ref').fill('TRF-E2E-101');
    await sellerPage.locator('#modal-transfer-payer').fill('مربي نجد');
    const fileInput = sellerPage.locator('#modal-transfer-receipt');
    await fileInput.setInputFiles({
      name: 'receipt-e2e.png',
      mimeType: 'image/png',
      buffer: buildMinimalPngBuffer(),
    });
    await sellerPage.waitForSelector('a:has-text("معاينة الملف المرفوع")');
    await sellerPage.locator('button:has-text("إرسال تأكيد الحوالة")').click();
    await sellerPage.waitForSelector('#modal-transfer-ref', { state: 'detached' });

    // Open Dashboard Financials tab ('المستحقات المالية')
    await sellerPage.locator('nav button:has-text("المستحقات المالية")').click();
    await sellerPage.waitForSelector('h2:has-text("المالية والعمولات والحوالات")');

    const finText = await sellerPage.locator('body').innerText();
    assert.ok(finText.includes('بانتظار مراجعة الحوالة'));
    assert.ok(finText.includes('بيع 2 من 5'));
    assert.ok(finText.includes('TRF-E2E-101'));
    assert.ok(finText.includes('معاينة الإيصال'));

    // Also declare a standalone direct/historical sale with inline transfer (later rejected by admin)
    await sellerPage.locator('button:has-text("تسجيل بيع / عمولة سابقة")').click();
    await sellerPage.locator('#decl-custom-title').fill('بيعة سابقة 3 رؤوس حري');
    await sellerPage.locator('#decl-sale-amount').fill('5000');
    await sellerPage.locator('input[placeholder*="رقم مرجع الحوالة"]').fill('TRF-E2E-REJ');
    await sellerPage.locator('input[placeholder="اسم المحوّل"]').fill('مربي نجد');
    await sellerPage.locator('button:has-text("تسجيل العملية")').click();
    await sellerPage.waitForSelector('text=بيعة سابقة 3 رؤوس حري');

    // Check mobile viewport (390x844) + dark mode for zero horizontal overflow
    await sellerPage.setViewportSize({ width: 390, height: 844 });
    await sellerPage.evaluate(() => (globalThis as any).document.documentElement.classList.add('dark'));
    const mobileFinLayout = await inspectViewportLayout(sellerPage);
    assert.equal(mobileFinLayout.overflowPx, 0, 'Mobile Financials tab overflowed horizontally');

    assert.equal(sellerDiag.pageErrors.length, 0, `Seller page errors: ${sellerDiag.pageErrors.join('; ')}`);
    assert.equal(sellerDiag.failedResponses.length, 0, `Seller failed HTTP: ${JSON.stringify(sellerDiag.failedResponses)}`);
  } finally {
    await sellerCtx.close();
  }

  // 3. Admin sets official IBAN, previews uploaded receipt, approves TRF-E2E-101, and rejects TRF-E2E-REJ with reason
  const adminCtx = await browser.newContext({
    viewport: { width: 1280, height: 800 },
    locale: 'ar-SA',
  });
  const adminPage = await adminCtx.newPage();
  const adminDiag = attachDiagnostics(adminPage);

  try {
    await adminPage.goto(`${srvHandle.baseUrl}/login`, { waitUntil: 'networkidle' });
    await adminPage.waitForSelector('#auth-phone');
    await adminPage.fill('#auth-phone', ADMIN_PHONE);
    await adminPage.fill('#auth-password', STRONG_PASSWORD);
    await adminPage.locator('section[aria-label="تسجيل الدخول"] button[type="submit"]').click();
    await adminPage.waitForFunction(() => (globalThis as any).location.pathname !== '/login');
    await adminPage.goto(`${srvHandle.baseUrl}/dashboard`, { waitUntil: 'networkidle' });

    await adminPage.locator('button:has-text("العمولات والمدفوعات"):visible').first().waitFor({ state: 'visible' });
    await adminPage.locator('button:has-text("العمولات والمدفوعات"):visible').first().click();
    await adminPage.waitForSelector('h3:has-text("إعدادات العمولة والحساب البنكي للمنصة")');

    // Save real admin IBAN
    await adminPage.locator('input[placeholder="مصرف الراجحي"]').fill('مصرف الراجحي');
    await adminPage.locator('input[placeholder="SA00 0000 0000 0000 0000 0000"]').fill('SA4480000000608010167519');
    await adminPage.locator('button:has-text("حفظ الإعدادات")').click();
    await adminPage.waitForSelector('text=تم تحديث إعدادات العمولة والحساب البنكي بنجاح');

    // Verify public /commission now displays the admin-configured IBAN
    await adminPage.goto(`${srvHandle.baseUrl}/commission`, { waitUntil: 'networkidle' });
    const commBody = await adminPage.locator('body').innerText();
    assert.ok(commBody.includes('SA44 8000 0000 6080 1016 7519'), 'Public /commission should display configured IBAN');

    // Go back to admin commissions and test receipt preview + approve + reject
    await adminPage.goto(`${srvHandle.baseUrl}/dashboard`, { waitUntil: 'networkidle' });
    await adminPage.locator('button:has-text("العمولات والمدفوعات"):visible').first().waitFor({ state: 'visible' });
    await adminPage.locator('button:has-text("العمولات والمدفوعات"):visible').first().click();
    await adminPage.waitForSelector('button:has-text("معاينة صورة الإيصال")');

    await adminPage.locator('button:has-text("معاينة صورة الإيصال")').first().click();
    await adminPage.waitForSelector('img[alt="receipt-e2e.png"]');
    await adminPage.keyboard.press('Escape');

    // Approve first transfer (has receipt)
    await adminPage.locator('button:has-text("اعتماد الحوالة")').last().click();
    await adminPage.waitForSelector('text=مدفوعة ومعتمدة');

    // Reject the second transfer with reason
    await adminPage.locator('button:has-text("رفض")').first().click();
    await adminPage.waitForSelector('text=رفض مطابقة الحوالة البنكية');
    await adminPage
      .locator('input[placeholder*="سبب الرفض"], input[placeholder*="المبلغ المحول"]')
      .fill('يرجى إرفاق إيصال الحوالة للمطابقة');
    await adminPage.locator('button:has-text("تأكيد الرفض")').click();
    await adminPage.waitForSelector('text=حوالة مرفوضة');

    assert.equal(adminDiag.pageErrors.length, 0, `Admin page errors: ${adminDiag.pageErrors.join('; ')}`);
    assert.equal(adminDiag.failedResponses.length, 0, `Admin failed HTTP: ${JSON.stringify(adminDiag.failedResponses)}`);
  } finally {
    await adminCtx.close();
  }
});
