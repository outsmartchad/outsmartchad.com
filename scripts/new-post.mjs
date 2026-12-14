#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const args = process.argv.slice(2);
const title = args[0];
const customDate = args[1];

if (!title) {
  console.error('Usage: npm run new-post -- "Essay Title" [YYYY-MM-DD] [category]');
  process.exit(1);
}

const now = new Date();
const pad = (n) => String(n).padStart(2, '0');
const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
const date = customDate && /^\d{4}-\d{2}-\d{2}$/.test(customDate) ? customDate : today;
const category = args[2] || 'notes';

const slug = title
  .toLowerCase()
  .replace(/[^a-z0-9\s-]/g, '')
  .trim()
  .replace(/\s+/g, '-');

const filename = `${date}-${slug || 'untitled'}.md`;
const targetDir = path.resolve(process.cwd(), 'src/content/writing');
const targetPath = path.join(targetDir, filename);

if (fs.existsSync(targetPath)) {
  console.error(`File already exists: ${targetPath}`);
  process.exit(1);
}

const template = `---
title: "${title.replace(/"/g, '\\"')}"
subtitle: ""
date: "${date}"
summary: ""
category: "${category}"
tags: []
epigraph: ""
epigraphSource: ""
featured: false
draft: false
---

Write here.
`;

fs.mkdirSync(targetDir, { recursive: true });
fs.writeFileSync(targetPath, template, 'utf8');
console.log(`Created ${targetPath}`);
