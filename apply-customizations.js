#!/usr/bin/env node
/*
 * apply-customizations.js
 * Re-applies hand-made UI customizations onto a freshly exported Design Canvas
 * bundle (index.html). Idempotent: running it on an already-patched file makes
 * no change. Safe: if the exported markup no longer matches (builder changed
 * the section), it logs a warning and leaves the file untouched instead of
 * corrupting it.
 *
 * Usage:  node apply-customizations.js [index.html]
 *
 * Customizations included:
 *   - #kenapa "Kenapa Kami" reason cards -> A1 "Kraft Tag" style
 *     (white cards, icon chip per card via CSS nth-child mask, index number,
 *      hover: left accent + icon fill + title underline + lift; scoped to
 *      #kenapa; whyCards data untouched; reduced-motion + focus-within aware)
 */
'use strict';
const fs = require('fs');

const FILE = process.argv[2] || 'index.html';
const raw = fs.readFileSync(FILE, 'utf8');
const lines = raw.split('\n');

// Locate the single <script type="__bundler/template"> JSON line.
let ti = lines.findIndex(l => /^"<!DOCTYPE html>/.test(l.replace(/^﻿/, '')));
if (ti === -1) { console.error('[customize] template line not found — is this a Design Canvas bundle? Leaving file untouched.'); process.exit(0); }
let line = lines[ti];
let cr = ''; if (line.endsWith('\r')) { cr = '\r'; line = line.slice(0, -1); }
let tpl = JSON.parse(line);

// ── Idempotency guard ──
if (tpl.includes('id="kck-a1"')) { console.log('[customize] A1 already applied — no change.'); process.exit(0); }

// ── Customization: A1 "Kenapa Kami" cards ──
const OLD = '<div style="display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:clamp(16px,2vw,30px);">\n      <sc-for list="{{ whyCards }}" as="w" hint-placeholder-count="4">\n        <div style="border-top:2px solid #C4212B; padding-top:22px;">\n          <div style="font-family:\'Bricolage Grotesque\',sans-serif; font-weight:700; font-size:1.1rem; color:#C89A3E; margin-bottom:14px;">{{ w.n }}</div>\n          <h3 style="font-family:\'Bricolage Grotesque\',sans-serif; font-weight:700; font-size:1.2rem; margin:0 0 8px; color:#1C1917;">{{ w.title }}</h3>\n          <p style="margin:0; color:#6A635C; font-size:.92rem; line-height:1.55;">{{ w.desc }}</p>\n        </div>\n      </sc-for>\n    </div>';

if (!tpl.includes(OLD)) {
  console.warn('[customize] WARNING: #kenapa card block not found in export — the builder markup may have changed. Skipping A1 (file left untouched). Update OLD block in apply-customizations.js.');
  process.exit(0);
}

const NEW = '<div class="kck-grid" style="display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:clamp(16px,2vw,30px);">\n      <sc-for list="{{ whyCards }}" as="w" hint-placeholder-count="4">\n        <div class="kck-card">\n          <div class="kck-top">\n            <span class="kck-ic" aria-hidden="true"></span>\n            <span class="kck-idx" style="font-family:\'Bricolage Grotesque\',sans-serif;">{{ w.n }}</span>\n          </div>\n          <h3 class="kck-title" style="font-family:\'Bricolage Grotesque\',sans-serif; font-weight:700; font-size:1.2rem; margin:0 0 8px; color:#1C1917;"><span class="kck-tu">{{ w.title }}</span></h3>\n          <p class="kck-desc" style="margin:0; color:#6A635C; font-size:.92rem; line-height:1.55;">{{ w.desc }}</p>\n        </div>\n      </sc-for>\n    </div>';

const IC = {
  pot: '<path d="M4 10h16M6 10l1 8a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-8"/><path d="M4 10a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3"/><path d="M9 4c0 1 1 1 1 2M14 4c0 1-1 1-1 2"/>',
  repeat: '<path d="M4 8a7 7 0 0 1 12-3l2 2"/><path d="M18 4v4h-4"/><path d="M20 16a7 7 0 0 1-12 3l-2-2"/><path d="M6 20v-4h4"/>',
  shield: '<path d="M12 3l7 3v5c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z"/><path d="M9 12l2 2 4-4"/>',
  bulb: '<path d="M9 18h6M10 21h4"/><path d="M12 3a6 6 0 0 0-4 10.5c.7.7 1 1.2 1 2.5h6c0-1.3.3-1.8 1-2.5A6 6 0 0 0 12 3z"/>'
};
const svg = p => 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">' + p + '</svg>');
const order = ['pot', 'repeat', 'shield', 'bulb'];
const iconRules = order.map((k, i) => `#kenapa .kck-card:nth-child(${i + 1}) .kck-ic{--ic:url("${svg(IC[k])}")}`).join('\n');

const E = 'cubic-bezier(.2,.7,.2,1)';
const STYLE = `<style id="kck-a1">
#kenapa .kck-card{position:relative;background:#fff;border:1px solid rgba(28,25,23,.10);border-radius:16px;padding:24px 22px 22px;overflow:hidden;box-shadow:0 1px 2px rgba(28,25,23,.05),0 8px 22px -16px rgba(28,25,23,.28);transition:transform .3s ${E},box-shadow .3s ${E},border-color .3s ${E}}
#kenapa .kck-card::before{content:"";position:absolute;left:0;top:0;bottom:0;width:3px;background:linear-gradient(#C4212B,#9E1922);transform:scaleY(0);transform-origin:top;transition:transform .3s ${E}}
#kenapa .kck-top{display:flex;align-items:center;justify-content:space-between;margin-bottom:20px}
#kenapa .kck-ic{width:48px;height:48px;border-radius:14px;background:#F1EADB;border:1px solid rgba(28,25,23,.10);display:grid;place-items:center;transition:background .3s ${E},border-color .3s ${E},transform .3s ${E}}
#kenapa .kck-ic::after{content:"";width:24px;height:24px;background:#1C1917;-webkit-mask:var(--ic) center/contain no-repeat;mask:var(--ic) center/contain no-repeat;transition:background .3s ${E}}
${iconRules}
#kenapa .kck-idx{font-weight:800;font-size:1.05rem;color:rgba(28,25,23,.20);letter-spacing:.02em;transition:color .3s ${E}}
#kenapa .kck-tu{display:inline;background-image:linear-gradient(#C4212B,#C4212B);background-repeat:no-repeat;background-position:0 100%;background-size:0% 2px;padding-bottom:3px;transition:background-size .32s ${E}}
@media(hover:hover){
#kenapa .kck-card:hover{transform:translateY(-6px);border-color:transparent;box-shadow:0 2px 6px rgba(28,25,23,.06),0 22px 46px -22px rgba(158,25,34,.42)}
#kenapa .kck-card:hover::before{transform:scaleY(1)}
#kenapa .kck-card:hover .kck-ic{background:#C4212B;border-color:#C4212B;transform:rotate(-4deg)}
#kenapa .kck-card:hover .kck-ic::after{background:#fff}
#kenapa .kck-card:hover .kck-idx{color:#C4212B}
#kenapa .kck-card:hover .kck-tu{background-size:100% 2px}
}
#kenapa .kck-card:focus-within{border-color:transparent;box-shadow:0 2px 6px rgba(28,25,23,.06),0 22px 46px -22px rgba(158,25,34,.42)}
@media(prefers-reduced-motion:reduce){#kenapa .kck-card,#kenapa .kck-card::before,#kenapa .kck-ic,#kenapa .kck-tu{transition:none!important}}
</style>
  `;

tpl = tpl.replace(OLD, NEW).replace('<section id="kenapa"', STYLE + '<section id="kenapa"');

// Re-escape "</script" so the template's inner </script> does not close the
// outer <script type="__bundler/template"> tag.
const encoded = JSON.stringify(tpl).replace(/<\/script/gi, '<\\u002Fscript');
lines[ti] = encoded + cr;
fs.writeFileSync(FILE, lines.join('\n'));
console.log('[customize] A1 applied to #kenapa cards.');
