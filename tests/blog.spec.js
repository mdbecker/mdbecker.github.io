const { test, expect } = require('@playwright/test');
const { isolateNetwork, copySource, buildSource } = require('./helpers.cjs');
const fs = require('node:fs');

test('Blog discovery offers readable previews, archive discovery and a matching TOC', async ({ page }) => {
  await isolateNetwork(page);
  await page.goto('/');
  await expect(page.locator('#writing article')).toHaveCount(7);
  await expect(page.getByRole('link', { name: 'Read the blog →' })).toHaveAttribute('href', '/blog/');
  await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name: 'Blog', exact: true }).click();
  await expect(page).toHaveURL(/\/blog\/$/);
  await expect(page.locator('main h1')).toHaveText('Blog');
  await expect(page.locator('.blog-index article')).toHaveCount(7);
  await expect(page.getByRole('navigation', { name: 'On this page' })).toHaveCount(1);
  expect(await page.locator('.toc a').allTextContents()).toEqual(await page.locator('.blog-index h3 a').allTextContents());
  for (const article of await page.locator('.blog-index article').all()) {
    await expect(article.locator('time')).toBeVisible();
    expect(await article.locator('.meta a').count()).toBeLessThanOrEqual(3);
    const excerpt = await article.locator('.excerpt').textContent();
    expect(excerpt.trim().split(/\s+/).length).toBeLessThanOrEqual(85);
    expect(excerpt.trim().length).toBeGreaterThan(20);
    await expect(article.getByRole('link', { name: 'Read more →' })).toHaveAttribute('href', await article.locator('h3 a').getAttribute('href'));
    await expect(article.locator('img, iframe, table, pre')).toHaveCount(0);
  }
  for (const link of await page.locator('.toc a').all())
    await expect(page.locator(await link.getAttribute('href'))).toHaveCount(1);
  await page.getByRole('link', { name: 'Browse all posts in the archive →' }).click();
  await expect(page).toHaveURL(/\/blog\/archives\/$/);
  await expect(page.locator('.excerpt')).toHaveCount(0);
});

test('Twenty-three posts paginate only on Blog with bounded future excerpts and complete About', async ({ page }) => {
  const tmp = copySource('blog-pagination-');
  try {
    for (let i = 1; i <= 16; i++) fs.writeFileSync(`${tmp}/source/_posts/2026-01-${String(i).padStart(2,'0')}-preview-${i}.md`,
      `---\nlayout: post\ntitle: Preview ${i}\ndate: 2026-01-${String(i).padStart(2,'0')}\ncategories: [Python, Testing, Writing, Extra]\n---\n${'Readable **future** prose. '.repeat(100)}\n`);
    const root = buildSource(tmp);
    const titles = [];
    for (const [index, file, count] of [[1,'blog/index.html',10],[2,'blog/page/2/index.html',10],[3,'blog/page/3/index.html',3]]) {
      await page.setContent(fs.readFileSync(`${root}/${file}`, 'utf8'));
      await expect(page.locator('.blog-index article')).toHaveCount(count);
      const current = await page.locator('.blog-index h3 a').allTextContents();
      titles.push(...current);
      expect(await page.locator('.toc a').allTextContents()).toEqual(current);
      for (const link of await page.locator('.toc a').all()) await expect(page.locator(await link.getAttribute('href'))).toHaveCount(1);
      await expect(page.locator('.nav a[aria-current]')).toHaveText('Blog');
      if (index < 3) await expect(page.getByRole('link', {name:'← Older'})).toHaveAttribute('href', `/blog/page/${index+1}/`);
      if (index > 1) await expect(page.getByRole('link', {name:'Newer →'})).toHaveAttribute('href', index === 2 ? '/blog/' : '/blog/page/2/');
      if (index === 1) {
        expect(current).toEqual(['The price of uninterrupted AI', ...Array.from({length:9},(_,i)=>`Preview ${16-i}`)]);
        const excerpt = await page.locator('.excerpt').nth(1).textContent();
        expect(excerpt.trim().split(/\s+/).length).toBe(85);
        expect(excerpt).toContain('Readable future prose.');
        expect(excerpt).not.toContain('**');
        await expect(page.locator('article .meta').nth(1).locator('a')).toHaveCount(3);
      }
    }
    expect(new Set(titles).size).toBe(23);
    await page.setContent(fs.readFileSync(`${root}/index.html`, 'utf8'));
    await expect(page.locator('#writing article')).toHaveCount(23);
    expect(await page.locator('#writing article h3 a').allTextContents()).toEqual(titles);
    for (const id of ['now','selected-work','selected-talks','writing','side-quests']) await expect(page.locator(`#${id}`)).toHaveCount(1);
    await expect(page.locator('.pagination')).toHaveCount(0);
    expect(fs.existsSync(`${root}/posts/2/index.html`)).toBe(false);
    expect(fs.existsSync(`${root}/blog/page/1/index.html`)).toBe(false);
  } finally { fs.rmSync(tmp,{recursive:true,force:true}); }
});

test('Blog stays the active section for indexes, articles and categories', async ({ page }) => {
  for (const route of ['/blog/','/blog/archives/','/blog/categories/python/','/blog/2013/02/14/working-with-email-content/']) {
    await page.goto(route);
    await expect(page.locator('.nav a[aria-current]')).toHaveText('Blog');
  }
  await page.goto('/');
  await expect(page.locator('.nav a[aria-current]')).toHaveText('About');
});

test('Interactive AI cost article follows blog navigation and runs locally', async ({ page }) => {
  test.setTimeout(90000);
  await isolateNetwork(page);
  await page.goto('/blog/');
  await page.locator('.blog-index').getByRole('link', { name: 'The price of uninterrupted AI', exact: true }).click();
  await expect(page.locator('main h1')).toHaveText('The price of uninterrupted AI');
  await expect(page.locator('.nav a[aria-current]')).toHaveText('Blog');
  const toc = page.getByRole('navigation', { name: 'On this page' });
  await expect(toc.getByRole('link', { name: 'Build your scenario' })).toHaveAttribute('href', '#build-your-scenario');
  await expect(page.locator('#status')).toContainText('Completed 20,000 draws', {timeout: 60000});
  await expect(page.getByRole('heading', {name: 'Executive summary'})).toBeVisible();
  await expect(page.locator('.plan-figure')).toHaveCount(2);
  await expect(page.locator('#winner')).toHaveText('Pro 100');
  await expect(page.locator('#saving')).toHaveText('$377');
  await expect(page.locator('#share')).toHaveText('98.95%');
  await expect(page.locator('#pro-utilization')).toHaveText('39.2%');
  await expect(page.locator('#counter-with-cap strong')).toHaveText('$639');
  await expect(page.locator('#counter-without-cap strong')).toHaveText('$132');
  await expect(page.locator('#break-even-hours')).toHaveText('1.07h');
  await page.getByRole('spinbutton', {name: 'Value of a productive hour ($)'}).fill('80');
  await expect(page.locator('#break-even-hours')).toHaveText('1.00h');
  await expect(page.locator('.plan-chart svg')).toHaveCount(3);
  await expect(page.locator('#table tbody tr')).toHaveCount(6);
  const n = page.getByRole('spinbutton', {name: 'Simulations'});
  await n.fill('99');
  await page.getByRole('button', {name: 'Run simulation'}).click();
  await expect(n).toHaveAttribute('aria-invalid', 'true');
  await n.fill('100');
  await page.getByRole('button', {name: 'Run simulation'}).click();
  await expect(page.locator('#status')).toContainText('Completed 100 draws');
  const first = await page.locator('#table').textContent();
  await page.getByRole('button', {name: 'Run simulation'}).click();
  await expect(page.locator('#status')).toContainText('Completed 100 draws');
  await expect(page.locator('#table')).toHaveText(first);
  const downloadEvent = page.waitForEvent('download');
  await page.getByRole('button', {name: 'Export simulation draws (CSV)'}).click();
  expect((await downloadEvent).suggestedFilename()).toBe('chatgpt-simulation-draws.csv');
  await page.getByText('Subscription prices & options', {exact: true}).click();
  await page.getByRole('checkbox', {name: 'Paid resets available'}).uncheck();
  await page.getByRole('button', {name: 'Run simulation'}).click();
  await expect(page.locator('#status')).toContainText('Completed 100 draws');
  await expect(page.locator('#counter-without-cap strong')).toHaveText('—');
  await expect(page.locator('#counterfactual-status')).toContainText('Enable paid resets');
  await page.setViewportSize({width: 320, height: 800});
  await page.emulateMedia({colorScheme: 'dark'});
  for (const scale of [1, 1.5, 2]) {
    await page.evaluate(scale => document.documentElement.style.fontSize = scale * 100 + '%', scale);
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await expect(page.locator('#run')).toBeEnabled();
});
