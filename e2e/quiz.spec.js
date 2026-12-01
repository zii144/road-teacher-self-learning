import { expect, test } from '@playwright/test';

/** Compact shell (bottom tabs) for phones & tablets; desktop layout from 1100px. */
function isCompact(page) {
  return (page.viewportSize()?.width || 0) < 1100;
}

async function openFresh(page) {
  await page.goto('/?e2e=1');
  await page.evaluate(() => localStorage.removeItem('org-training-quiz-v2'));
  await page.goto('/?e2e=1');
  await expect(page.locator('#mobileTipModal')).not.toHaveClass(/show/);
}

async function goQuizTab(page) {
  if (isCompact(page)) await page.locator('#tabQuiz').click();
}

async function goSectionsTab(page) {
  if (isCompact(page)) await page.locator('#tabSections').click();
}

test.describe('ORG self-learning quiz', () => {
  test.beforeEach(async ({ page }) => {
    await openFresh(page);
  });

  test('branding copy is correct', async ({ page }) => {
    const compact = isCompact(page);
    const eyebrow = compact
      ? page.locator('.shared-page-header .eyebrow')
      : page.locator('.guide-head .eyebrow');
    const title = compact
      ? page.locator('.shared-page-header .page-title')
      : page.locator('.guide-head .page-title');
    await expect(eyebrow).toHaveText('需求單位操作教學');
    await expect(title).toHaveText('路老師自學系統｜需求單位教學');
    await expect(page.locator('.footer-note')).toHaveText(
      '作答進度會保存在此裝置的瀏覽器中'
    );
  });

  test('audience blurb is collapsed like tips', async ({ page }) => {
    test.skip(!isCompact(page), 'intro tab is compact-layout navigation');
    await page.locator('#tabIntro').click();
    const audience = page.locator('details.ref', {
      has: page.locator('summary', { hasText: '適用對象與用途' }),
    });
    await expect(audience).toBeVisible();
    await expect(audience).not.toHaveAttribute('open', '');
    await audience.locator('summary').click();
    await expect(audience).toHaveAttribute('open', '');
    await expect(audience).toContainText('監理所（站）');
  });

  test('tabs switch content and keep shared header size', async ({ page }) => {
    test.skip(!isCompact(page), 'bottom tabs are compact-layout only');

    const header = page.locator('.shared-page-header');
    await expect(header).toBeVisible();
    await expect(page.locator('.mobile-tabbar')).toBeVisible();

    const measure = async () =>
      page.evaluate(() => {
        const h = document.querySelector('.shared-page-header').getBoundingClientRect();
        return {
          tab: document.querySelector('.app').dataset.mobileTab,
          scrollY: window.scrollY,
          top: Math.round(h.top),
          height: Math.round(h.height),
          width: Math.round(h.width),
        };
      });

    await page.locator('#tabSections').click();
    const sections = await measure();
    expect(sections.tab).toBe('sections');
    expect(sections.scrollY).toBe(0);
    await expect(page.locator('#sectionList')).toBeVisible();
    await expect(page.locator('#quizCard')).toBeHidden();

    await page.locator('#tabIntro').click();
    const intro = await measure();
    expect(intro.tab).toBe('intro');
    expect(intro.scrollY).toBe(0);
    await expect(page.locator('#panelIntro')).toBeVisible();
    await expect(page.locator('#quizCard')).toBeHidden();

    await page.evaluate(() => window.scrollTo(0, 120));
    await page.locator('#tabQuiz').click();
    await page.waitForFunction(() => window.scrollY === 0);
    const quiz = await measure();
    expect(quiz.tab).toBe('quiz');
    expect(quiz.scrollY).toBe(0);
    await expect(page.locator('#quizCard')).toBeVisible();

    expect(quiz.top).toBe(sections.top);
    expect(quiz.height).toBe(sections.height);
    expect(quiz.width).toBe(sections.width);
    expect(intro.height).toBe(sections.height);
  });

  test('quiz action bar does not cover answer options', async ({ page }) => {
    test.skip(!isCompact(page), 'fixed action bar is compact layout');
    await goQuizTab(page);

    const overlap = await page.evaluate(() => {
      const actions = document.querySelector('.quiz-actions').getBoundingClientRect();
      return [...document.querySelectorAll('.option')].some((el) => {
        const r = el.getBoundingClientRect();
        return r.bottom > actions.top + 2 && r.top < actions.bottom - 2;
      });
    });
    expect(overlap).toBe(false);

    const position = await page.evaluate(
      () => getComputedStyle(document.querySelector('.quiz-actions')).position
    );
    expect(position).toBe('fixed');
  });

  test('select, confirm, feedback, and next/prev work', async ({ page }) => {
    await goQuizTab(page);

    await expect(page.locator('#qid')).toHaveText('A1');
    await expect(page.locator('#prevBtn')).toBeDisabled();

    await page.locator('.option').nth(0).click();
    await expect(page.locator('.option').nth(0)).toHaveClass(/selected/);
    await page.locator('#submitBtn').click();
    await expect(page.locator('#feedback')).toHaveClass(/show/);
    await expect(page.locator('#feedback')).toContainText('答錯了');
    await expect(page.locator('#progressText')).toContainText('已完成 1 / 79');

    await page.locator('#nextBtn').click();
    await expect(page.locator('#qid')).toHaveText('A2');
    await expect(page.locator('#prevBtn')).toBeEnabled();
    await expect(page.locator('#feedback')).not.toHaveClass(/show/);

    await page.locator('#prevBtn').click();
    await expect(page.locator('#qid')).toHaveText('A1');
    await expect(page.locator('#feedback')).toHaveClass(/show/);
  });

  test('section jump opens quiz at that chapter', async ({ page }) => {
    await goSectionsTab(page);
    await page.locator('.section-btn[data-section="B"]').click();
    if (isCompact(page)) {
      await expect(page.locator('.app')).toHaveAttribute('data-mobile-tab', 'quiz');
    }
    await expect(page.locator('#qid')).toHaveText('B1');
    await expect(page.locator('#qmeta')).toContainText('建立單筆派課');
  });

  test('progress persists in localStorage across reload', async ({ page }) => {
    await goQuizTab(page);

    await page.locator('.option').nth(1).click();
    await page.locator('#submitBtn').click();
    await expect(page.locator('#feedback')).toContainText('答對了');

    await page.goto('/?e2e=1');
    await goQuizTab(page);

    await expect(page.locator('#progressText')).toContainText('已完成 1 / 79');
    await expect(page.locator('#qid')).toHaveText('A1');
    await expect(page.locator('#feedback')).toHaveClass(/show/);
    await expect(page.locator('#feedback')).toHaveClass(/good/);
  });

  test('reset clears progress', async ({ page }) => {
    if (isCompact(page)) {
      await goQuizTab(page);
      await page.locator('.option').nth(1).click();
      await page.locator('#submitBtn').click();
      await goSectionsTab(page);
      page.once('dialog', (d) => d.accept());
      await page.locator('#resetBtnMobile').click();
    } else {
      await page.locator('.option').nth(1).click();
      await page.locator('#submitBtn').click();
      page.once('dialog', (d) => d.accept());
      await page.locator('#resetBtn').click();
    }

    await expect(page.locator('#progressText')).toContainText('已完成 0 / 79');
    const stored = await page.evaluate(() => localStorage.getItem('org-training-quiz-v2'));
    expect(stored).toBeNull();
  });

  test('desktop shows sidebar guide header and static quiz actions', async ({ page }) => {
    test.skip(isCompact(page), 'desktop / wide layout only');
    await expect(page.locator('.mobile-tabbar')).toBeHidden();
    await expect(page.locator('.shared-page-header')).toBeHidden();
    await expect(page.locator('.guide-head')).toBeVisible();
    await expect(page.locator('.guide-head .page-title')).toHaveText(
      '路老師自學系統｜需求單位教學'
    );
    const position = await page.evaluate(
      () => getComputedStyle(document.querySelector('.quiz-actions')).position
    );
    expect(position).toBe('static');
  });

  test('tab bar lifts above simulated browser chrome', async ({ page }) => {
    test.skip(!isCompact(page), 'compact shell only');
    await page.evaluate(() => {
      document.documentElement.style.setProperty('--browser-chrome-bottom', '48px');
    });
    const metrics = await page.evaluate(() => {
      const bar = document.querySelector('.mobile-tabbar');
      const actions = document.querySelector('.quiz-actions');
      return {
        tabBottom: parseFloat(getComputedStyle(bar).bottom),
        actionsBottom: parseFloat(getComputedStyle(actions).bottom),
      };
    });
    expect(metrics.tabBottom).toBe(48);
    expect(metrics.actionsBottom).toBeGreaterThanOrEqual(48 + 60);
  });

  test('tablet uses wider compact styles while keeping tab shell', async ({
    page,
  }, testInfo) => {
    test.skip(
      !['tablet', 'tablet-landscape'].includes(testInfo.project.name),
      'tablet projects only'
    );

    await expect(page.locator('.mobile-tabbar')).toBeVisible();
    await expect(page.locator('.shared-page-header')).toBeVisible();
    await expect(page.locator('.guide-head')).toBeHidden();

    // Must be able to leave the quiz tab — no dead-end without nav.
    await page.locator('#tabQuiz').click();
    await expect(page.locator('#quizCard')).toBeVisible();
    await page.locator('#tabSections').click();
    await expect(page.locator('#sectionList')).toBeVisible();
    await expect(page.locator('#quizCard')).toBeHidden();

    const metrics = await page.evaluate(() => {
      const header = document.querySelector('.shared-page-header');
      const cs = getComputedStyle(header);
      return {
        minHeight: parseFloat(cs.minHeight),
        marginLeft: parseFloat(cs.marginLeft),
        tabbarDisplay: getComputedStyle(document.querySelector('.mobile-tabbar'))
          .display,
      };
    });

    expect(metrics.tabbarDisplay).toBe('grid');
    // @media (min-width:560px) tablet styles
    expect(metrics.minHeight).toBeGreaterThanOrEqual(80);
    expect(metrics.marginLeft).toBeGreaterThanOrEqual(16);
  });
});
