import { test } from './fixtures.ts';

// Starting point for the AI agents: they open this page and explore from here.
test('seed', async ({ catalog }) => {
  await catalog.goto();
});
