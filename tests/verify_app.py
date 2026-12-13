import json
import re
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
JSC_PATH = Path("/System/Library/Frameworks/JavaScriptCore.framework/Versions/A/Helpers/jsc")


def assert_true(cond, msg):
    if not cond:
        print(f"FAIL: {msg}")
        sys.exit(1)


def test_pwa_and_assets():
    manifest_path = ROOT / "manifest.webmanifest"
    assert_true(manifest_path.exists(), "manifest.webmanifest missing")
    manifest = json.loads(manifest_path.read_text(encoding="utf-8"))
    assert_true(manifest.get("dir") == "rtl", "manifest dir must be rtl")
    assert_true(manifest.get("lang") == "he", "manifest lang must be he")
    assert_true(manifest.get("display") == "standalone", "manifest display must be standalone")

    for icon_entry in manifest.get("icons", []):
        rel = icon_entry["src"].lstrip("./")
        p = ROOT / rel
        assert_true(p.exists() and p.stat().st_size > 100, f"Manifest icon missing/empty: {rel}")

    sw_text = (ROOT / "sw.js").read_text(encoding="utf-8")
    shell_matches = re.findall(r"'(\./[^']*)'", sw_text)
    assert_true(len(shell_matches) >= 28, f"Unexpectedly few SW shell assets: {len(shell_matches)}")
    for entry in shell_matches:
        if entry == "./":
            continue
        p = ROOT / entry.lstrip("./")
        assert_true(p.exists(), f"SW APP_SHELL asset missing on disk: {entry}")
    print(f"OK: PWA manifest & {len(shell_matches)} SW cached assets verified.")


def test_es_imports():
    js_files = list((ROOT / "src").rglob("*.js"))
    assert_true(len(js_files) >= 20, f"Expected >= 20 JS modules, found {len(js_files)}")
    import_re = re.compile(r"from\s+['\"](\.\.?/[^'\"]+)['\"]")
    count = 0
    for jf in js_files:
        text = jf.read_text(encoding="utf-8")
        for rel in import_re.findall(text):
            target = (jf.parent / rel).resolve()
            assert_true(target.exists(), f"Broken import '{rel}' in {jf.relative_to(ROOT)}")
            count += 1
    print(f"OK: {count} ES module imports across {len(js_files)} files resolved cleanly.")


def test_html_entrypoints():
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    assert_true('lang="he"' in html and 'dir="rtl"' in html, "index.html must declare Hebrew RTL")
    assert_true("./src/app.js" in html, "index.html missing app.js module entrypoint")
    assert_true("./manifest.webmanifest" in html, "index.html missing manifest link")
    print("OK: index.html RTL & PWA metadata verified.")


def test_qr_format_and_version_bch():
    qr_text = (ROOT / "src/components/qrcode.js").read_text(encoding="utf-8")
    expected_fmt = []
    for mask in range(8):
        data = (0b01 << 3) | mask
        rem = data << 10
        for i in range(4, -1, -1):
            if rem & (1 << (i + 10)):
                rem ^= 0x537 << i
        expected_fmt.append(((data << 10) | rem) ^ 0x5412)
    actual_fmt = [int(x, 16) for x in re.findall(r"0x[0-9a-f]{4}", qr_text.split("FORMAT_INFO_L")[1].split("]")[0])]
    assert_true(actual_fmt == expected_fmt, f"FORMAT_INFO_L mismatch: {actual_fmt} vs {expected_fmt}")

    for v in range(7, 11):
        rem = v << 12
        for i in range(5, -1, -1):
            if rem & (1 << (i + 12)):
                rem ^= 0x1f25 << i
        expected_v = (v << 12) | rem
        m = re.search(rf"\b{v}:\s*(0x[0-9a-f]+)", qr_text)
        assert_true(m and int(m.group(1), 16) == expected_v, f"VERSION_INFO_BITS[{v}] mismatch")
    print("OK: QR Code ISO/IEC 18004 BCH format & version polynomials verified.")


def test_runtime_all_130_questions_and_sync():
    assert_true(JSC_PATH.exists(), "JavaScriptCore (jsc) not found on macOS")
    js_test = f"""
globalThis.localStorage = (() => {{
  const map = new Map();
  return {{
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  }};
}})();
globalThis.window = {{ location: {{ origin: 'https://oralmog11.github.io', pathname: '/pitzuach/' }} }};
globalThis.btoa = (bin) => {{
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  let out = '';
  for (let i = 0; i < bin.length; i += 3) {{
    const a = bin.charCodeAt(i);
    const b = i + 1 < bin.length ? bin.charCodeAt(i + 1) : 0;
    const c = i + 2 < bin.length ? bin.charCodeAt(i + 2) : 0;
    const tri = (a << 16) | (b << 8) | c;
    out += chars[(tri >> 18) & 63] + chars[(tri >> 12) & 63]
      + (i + 1 < bin.length ? chars[(tri >> 6) & 63] : '=')
      + (i + 2 < bin.length ? chars[tri & 63] : '=');
  }}
  return out;
}};
globalThis.atob = (b64) => {{
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
  const clean = b64.replace(/=+$/, '');
  let out = '';
  let buf = 0, bits = 0;
  for (const ch of clean) {{
    buf = (buf << 6) | chars.indexOf(ch);
    bits += 6;
    if (bits >= 8) {{
      bits -= 8;
      out += String.fromCharCode((buf >> bits) & 0xff);
    }}
  }}
  return out;
}};
if (typeof TextEncoder === 'undefined') {{
  globalThis.TextEncoder = class {{
    encode(str) {{
      const utf8 = unescape(encodeURIComponent(str));
      const arr = new Uint8Array(utf8.length);
      for (let i = 0; i < utf8.length; i++) arr[i] = utf8.charCodeAt(i);
      return arr;
    }}
  }};
}}

import {{ QUESTIONS }} from '{ROOT}/src/data/questions.js';
import {{ TRACKS, LEVELS, CATEGORIES }} from '{ROOT}/src/data/levels.js';
import {{ PRINCIPLES }} from '{ROOT}/src/data/principles.js';
import {{ renderSolutionDiagram }} from '{ROOT}/src/components/diagrams.js';
import {{ renderQrCodeSvg }} from '{ROOT}/src/components/qrcode.js';
import {{ store }} from '{ROOT}/src/state/store.js';

const fail = (msg) => {{ print('FAIL: ' + msg); throw new Error(msg); }};

if (TRACKS.length !== 2) fail('Expected 2 tracks');
if (LEVELS.length !== 8) fail('Expected 8 levels (5 thinking + 3 SE)');
if (PRINCIPLES.length !== 13) fail('Expected 13 principles');
if (QUESTIONS.length !== 130) fail('Expected 130 questions, got ' + QUESTIONS.length);

const validCats = new Set(CATEGORIES.map((c) => c.id).filter((id) => id !== 'all'));
const validPrinc = new Set(PRINCIPLES.map((p) => p.id));
const validViz = new Set([
  'two-eggs', 'monty-hall', 'balance-scale', 'prisoners-cycles',
  'burning-ropes', 'bridge-torch', 'hundred-lockers', 'poisoned-wine-binary',
  'deadlock-sim', 'tcp-handshake'
]);

const seenIds = new Set();
const perLevel = {{ 1: 0, 2: 0, 3: 0, 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 }};
const vizUsed = new Set();

for (const q of QUESTIONS) {{
  if (!q.id || seenIds.has(q.id)) fail('Duplicate id: ' + q.id);
  seenIds.add(q.id);
  perLevel[q.level] += 1;
  if (!validCats.has(q.category)) fail('Invalid category ' + q.category + ' in ' + q.id);
  for (const pid of q.principles || []) {{
    if (!validPrinc.has(pid)) fail('Invalid principle ' + pid + ' in ' + q.id);
  }}
  if (q.visualizerId) {{
    if (!validViz.has(q.visualizerId)) fail('Unknown visualizerId ' + q.visualizerId);
    vizUsed.add(q.visualizerId);
  }}
  if ((q.hints || []).length < 3) fail('Need >= 3 hints in ' + q.id);
  if ((q.checkpoints || []).length < 2) fail('Need >= 2 checkpoints in ' + q.id);
  for (const cp of q.checkpoints) {{
    const correct = (cp.options || []).filter((o) => o.isCorrect === true).length;
    if (correct !== 1) fail('Checkpoint must have exactly 1 correct option in ' + q.id);
  }}
  const rendered = renderSolutionDiagram(q.solution.visual);
  if (!rendered.includes('sol-diagram') || rendered.includes('undefined') || rendered.includes('NaN')) {{
    fail('Bad diagram in ' + q.id);
  }}
}}

for (let l = 1; l <= 5; l++) {{
  if (perLevel[l] !== 20) fail('Level ' + l + ' expected 20, got ' + perLevel[l]);
}}
for (let l = 6; l <= 8; l++) {{
  if (perLevel[l] !== 10) fail('Level ' + l + ' expected 10, got ' + perLevel[l]);
  if (!store.isLevelUnlocked(l, QUESTIONS)) fail('SE Level ' + l + ' should be unlocked by default');
}}
if (vizUsed.size !== 10) fail('Expected all 10 interactive visualizers, got ' + vizUsed.size);

// Test 130-question PTZ3 Continue URL + QR code roundtrip
store.setFreeExplore(true);
store.updateQuestionProgress('burning-ropes', {{ status: 'solved' }}, {{ countActivity: true }});
store.updateQuestionProgress('deadlock-four-conditions', {{ status: 'solved' }}, {{ countActivity: true }});
store.updateQuestionProgress('url-to-page-lifecycle', {{ status: 'review' }}, {{ countActivity: true }});
const continueUrl = store.exportContinueUrl(QUESTIONS);
if (continueUrl.length > 150) fail('Continue URL too long: ' + continueUrl.length);
const qrSvg = renderQrCodeSvg(continueUrl);
if (!qrSvg.startsWith('<svg') || !qrSvg.includes('<path d="M')) fail('QR SVG generation failed');

// Test backward compatibility: import an older 100-question PTZ3 token into the 130-question app
const old100Token = store.exportCompactSyncToken(QUESTIONS.slice(0, 100));
store.resetAll();
store.importCompactSyncToken(old100Token, QUESTIONS);
if (store.getQuestionProgress('burning-ropes').status !== 'solved') fail('Old 100-question PTZ3 import failed');

// Test full 130-question roundtrip
store.resetAll();
store.importFromText(continueUrl, QUESTIONS);
if (store.getQuestionProgress('deadlock-four-conditions').status !== 'solved') fail('130-question PTZ3 missed deadlock');
if (store.getQuestionProgress('url-to-page-lifecycle').status !== 'review') fail('130-question PTZ3 missed url lifecycle review');

print('OK: 130 questions (100 thinking + 30 SE), 130 diagrams, 10 labs, PTZ3 Continue URL (' + continueUrl.length + ' chars), backward-compat & QR SVG verified!');
"""
    tmp_script = ROOT / "tests" / "_run_jsc_check.mjs"
    try:
        tmp_script.write_text(js_test, encoding="utf-8")
        res = subprocess.run([str(JSC_PATH), "-m", str(tmp_script)], capture_output=True, text=True)
        if res.returncode != 0:
            print(res.stdout)
            print(res.stderr)
            sys.exit(1)
        print(res.stdout.strip())
    finally:
        if tmp_script.exists():
            tmp_script.unlink()


if __name__ == "__main__":
    test_pwa_and_assets()
    test_es_imports()
    test_html_entrypoints()
    test_qr_format_and_version_bch()
    test_runtime_all_130_questions_and_sync()
    print("ALL 130-QUESTION CHECKS PASSED.")
