import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

function checkFixture(t, html) {
  const cwd = mkdtempSync(join(tmpdir(), 'teknopulse-check-anchors-'));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const postDir = join(cwd, 'dist', 'posts', 'fixture');
  mkdirSync(postDir, { recursive: true });
  writeFileSync(join(postDir, 'index.html'), html);
  const script = fileURLToPath(new URL('./check-anchors.mjs', import.meta.url));
  const { error, status, stdout, stderr } = spawnSync(process.execPath, [script], {
    cwd,
    encoding: 'utf8',
  });
  if (error) throw error;
  return { status, stdout, stderr };
}

test('checks single-quoted attributes and decodes fragments', (t) => {
  const result = checkFixture(
    t,
    `<a href='#caf%C3%A9'>Link</a><h2 id='café'>Target</h2>
     <a href="#single">Link</a><h2 id='single'>Target</h2>
     <a href='#caf&eacute;'>Link</a>`
  );
  assert.deepEqual(result, {
    status: 0,
    stdout: '3 anchor link diperiksa, 0 rusak.\n',
    stderr: '',
  });
});

test('ignores lookalike markup and reports genuinely missing targets', (t) => {
  const result = checkFixture(
    t,
    `<!-- <div id="comment"><a href="#ignored"></a></div> -->
     <script>const example = '<div id="script"></div><a href="#ignored"></a>';</script>
     <div data-id="data" data-href="#ignored"></div>
     <a href="#comment"></a><a href="#script"></a><a href="#data"></a>`
  );
  assert.deepEqual(result, {
    status: 1,
    stdout: '3 anchor link diperiksa, 3 rusak.\n',
    stderr: 'BROKEN fixture: #comment\nBROKEN fixture: #script\nBROKEN fixture: #data\n',
  });
});

test('checks malformed percent escapes as literal fragments without aborting', (t) => {
  const result = checkFixture(
    t,
    `<a href="#a&#37;b">Link</a><h2 id="a%b">Target</h2>
     <a href="#50%">Link</a><h2 id="50%">Target</h2>
     <a href="#missing%">Link</a>`
  );
  assert.deepEqual(result, {
    status: 1,
    stdout: '3 anchor link diperiksa, 1 rusak.\n',
    stderr: 'BROKEN fixture: #missing%\n',
  });
});

test('decodes valid percent escapes alongside literal percent signs', (t) => {
  const result = checkFixture(
    t,
    `<a href="#caf%C3%A9%20off%">Link</a><h2 id="café off%">Target</h2>`
  );
  assert.deepEqual(result, {
    status: 0,
    stdout: '1 anchor link diperiksa, 0 rusak.\n',
    stderr: '',
  });
});

test('checks literal targets for fragments with mixed percent escapes', (t) => {
  const result = checkFixture(t, `<a href="#a%20b%">Link</a><h2 id="a%20b%">Target</h2>`);
  assert.deepEqual(result, {
    status: 0,
    stdout: '1 anchor link diperiksa, 0 rusak.\n',
    stderr: '',
  });
});

test('checks the URL-serialized fragment rather than the href attribute text', (t) => {
  const result = checkFixture(t, `<a href="#café%20x">Link</a><h2 id="café%20x">Target</h2>`);
  assert.deepEqual(result, {
    status: 1,
    stdout: '1 anchor link diperiksa, 1 rusak.\n',
    stderr: 'BROKEN fixture: #café%20x\n',
  });
});
