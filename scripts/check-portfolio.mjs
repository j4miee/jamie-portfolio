import assert from 'node:assert/strict';
import { readFileSync, statSync } from 'node:fs';
import { resolve } from 'node:path';

const projects = JSON.parse(readFileSync(new URL('../src/content/originalProjects.json', import.meta.url), 'utf8'));
const dimensions = JSON.parse(readFileSync(new URL('../src/site/imageDimensions.json', import.meta.url), 'utf8'));
const publicRoot = new URL('../public/', import.meta.url);
const slugs = new Set();
let assets = 0;
function checkAsset(url) {
  assert.equal(typeof url, 'string');
  assert.ok(url.startsWith('/assets/portfolio/'), 'Expected version-controlled portfolio asset: ' + url);
  const file = resolve(decodeURIComponent(publicRoot.pathname), '.' + url);
  assert.ok(file.startsWith(resolve(decodeURIComponent(publicRoot.pathname)) + '/assets/portfolio/'));
  assert.ok(statSync(file).size > 0, 'Empty asset: ' + url);
  if (/\.(gif|webp|png|jpe?g)$/i.test(url)) {
    assert.ok(dimensions[url]?.width > 0 && dimensions[url]?.height > 0, 'Missing intrinsic image dimensions: ' + url);
  }
  assets++;
}
for (const project of projects) {
  assert.ok(project.title && project.category && project.slug, 'Project metadata is required');
  assert.match(project.slug, /^[a-z0-9-]+$/);
  assert.ok(!slugs.has(project.slug), 'Duplicate project slug: ' + project.slug);
  slugs.add(project.slug);
  checkAsset(project.cover_image);
  for (const media of project.content?.media ?? []) checkAsset(media.url);
}
for (const slug of ['thekirb', 'being', 'pulp', 'missguided', 'barbour', 'tfs', 'runriot']) {
  assert.ok(projects.some(project => project.slug === slug && project.is_published !== false), 'Missing featured project: ' + slug);
}
checkAsset('/assets/portfolio/runriot-01.webp');
checkAsset('/assets/portfolio/portrait.webp');
checkAsset('/assets/portfolio/hero-texture.gif');
assert.deepEqual(dimensions['/assets/portfolio/hero-texture.gif'], {width: 1162, height: 313});
console.log('Verified ' + projects.length + ' projects and ' + assets + ' asset references.');
