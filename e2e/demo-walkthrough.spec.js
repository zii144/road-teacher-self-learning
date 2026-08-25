import { expect, test } from '@playwright/test';
import fs from 'node:fs';
import path from 'node:path';

const VIDEO_DIR = path.join(process.cwd(), 'videos');
const PROJECT_FILE = {
  mobile: 'phone',
  tablet: 'tablet',
  desktop: 'web',
};

function isCompact(page) {
  return (page.viewportSize()?.width || 0) < 1100;
}

async function beat(page, ms = 700) {
  await page.waitForTimeout(ms);
}

async function tap(locator, page, after = 650) {
  await locator.scrollIntoViewIfNeeded();
  await beat(page, 180);
  await locator.click();
  await beat(page, after);
}

test.describe('platform operation videos', () => {
  test.skip(
    process.env.RECORD_VIDEO !== '1',
    'Run with RECORD_VIDEO=1 (npm run record:videos)'
  );

  test('records a smooth walkthrough', async ({ page }, testInfo) => {
    const compact = isCompact(page);
    const fileKey = PROJECT_FILE[testInfo.project.name];
    test.skip(!fileKey, 'phone / tablet / web projects only');

    await page.goto('/');
    await page.evaluate(() => localStorage.removeItem('org-training-quiz-v1'));
    await page.goto('/');

    await expect(page.locator('#mobileTipModal')).toHaveClass(/show/);
    await beat(page, 1100);
    await tap(page.locator('#mobileTipOk'), page, 900);

    if (compact) {
      await expect(page.locator('#quizCard')).toBeVisible();
      await beat(page, 800);

      await tap(page.locator('#tabSections'), page, 900);
      await expect(page.locator('#sectionList')).toBeVisible();
      await tap(page.locator('.section-btn[data-section="B"]'), page, 1000);
      await expect(page.locator('#qid')).toHaveText('B1');

      await tap(page.locator('#tabIntro'), page, 900);
      const audience = page.locator('details.ref', {
        has: page.locator('summary', { hasText: '適用對象與用途' }),
      });
      await tap(audience.locator('summary'), page, 900);
      await expect(audience).toHaveAttribute('open', '');
      await beat(page, 800);

      await tap(page.locator('#tabQuiz'), page, 950);
    } else {
      await beat(page, 800);
      await page.evaluate(() => window.scrollTo({ top: 120, behavior: 'smooth' }));
      await beat(page, 700);
      await tap(page.locator('.section-btn[data-section="B"]'), page, 1000);
      await expect(page.locator('#qid')).toHaveText('B1');
    }

    await expect(page.locator('#quizCard')).toBeVisible();
    await beat(page, 600);

    await tap(page.locator('.option').nth(0), page, 750);
    await expect(page.locator('.option').nth(0)).toHaveClass(/selected/);
    await tap(page.locator('#submitBtn'), page, 1100);
    await expect(page.locator('#feedback')).toHaveClass(/show/);

    await tap(page.locator('#nextBtn'), page, 900);
    await tap(page.locator('.option').nth(1), page, 750);
    await tap(page.locator('#submitBtn'), page, 1100);
    await expect(page.locator('#feedback')).toHaveClass(/show/);

    await tap(page.locator('#prevBtn'), page, 900);
    await expect(page.locator('#qid')).toHaveText('B1');
    await beat(page, 1000);

    const dest = path.join(VIDEO_DIR, `${fileKey}.webm`);
    fs.mkdirSync(VIDEO_DIR, { recursive: true });
    await page.close();
    await page.video()?.saveAs(dest);
    await testInfo.attach(`${fileKey}-walkthrough`, {
      path: dest,
      contentType: 'video/webm',
    });
  });
});
