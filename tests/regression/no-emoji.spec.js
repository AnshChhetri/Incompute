import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { test, expect } from '@playwright/test';

const emojiPattern = /(?:\p{Emoji_Presentation}|\p{Extended_Pictographic}\uFE0F|\p{Regional_Indicator}{2}|[#*0-9]\uFE0F?\u20E3)/u;
const sourceExtensions = new Set(['.css', '.html', '.js', '.jsx', '.ts', '.tsx']);

async function listSourceFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const entryPath = path.join(directory, entry.name);
    if (entry.isDirectory()) return listSourceFiles(entryPath);
    return sourceExtensions.has(path.extname(entry.name)) ? [entryPath] : [];
  }));
  return nested.flat();
}

test('application and demo source contain no emoji characters', async () => {
  const files = [
    ...(await listSourceFiles(path.resolve('src'))),
    ...(await listSourceFiles(path.resolve('demo frontend'))),
  ];
  const matches = [];

  for (const file of files) {
    const contents = await readFile(file, 'utf8');
    if (emojiPattern.test(contents)) matches.push(path.relative(process.cwd(), file));
  }

  expect(matches).toEqual([]);
});
