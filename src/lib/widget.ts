// 아이폰 홈 화면 위젯 (Scriptable 앱용) 만들기
//
// 앱에서 갈무리 글꼴·픽셀 그림을 PNG로 미리 그려 두고,
// 위젯은 날짜만 보고 D-day 글자 조각을 이어 붙여 그린다.
// 그리는 순서(COMPOSE)는 앱 미리보기와 위젯이 같은 코드를 쓴다.

import { createElement } from 'react';
import type { Theme } from '../themes';
import type { Trip } from '../types';
import { buildTimeline } from './timeline';
import { fmtDate } from './dates';
import { sortTodos } from './todos';
import { summarize, won } from './budget';

/** 1pt = 3px 로 그린다 (아이폰 화면 배율) */
const S = 3;
const SMALL = { w: 158, h: 158 };
const MEDIUM = { w: 338, h: 158 };

/** 위젯과 미리보기가 함께 쓰는 그리기 순서. 바깥 변수를 쓰지 않는 순수 JS 문자열로 둔다. */
const COMPOSE = `function compose(D, fam, now, A) {
  var S = 3, M = fam !== 'small';
  function day(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function ymd(d) { var m = d.getMonth() + 1, x = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (x < 10 ? '0' : '') + x; }
  var t0 = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  var phase = 'none', label = 'D-?', sub = '날짜 미정', n = 0;
  if (D.start) {
    var st = day(D.start), en = day(D.end || D.start);
    var diff = Math.round((st - t0) / 864e5);
    if (diff > 0) { phase = 'before'; label = 'D-' + diff; sub = '출발까지 ' + diff + '일'; }
    else if (t0 <= en) { phase = 'during'; n = 1 - diff; label = diff === 0 ? 'D-DAY' : n + '일차'; sub = '여행 중 ✨'; }
    else { phase = 'after'; label = 'CLEAR!'; sub = '여행 완료 🎉'; }
  }
  function toks(s, set) {
    var out = [], i = 0, list = D.tok[set];
    while (i < s.length) {
      var hit = null;
      for (var j = 0; j < list.length; j++) if (s.substr(i, list[j].length) === list[j]) { hit = list[j]; break; }
      if (!hit) hit = s.charAt(i);
      out.push(set + ':' + hit); i += hit.length;
    }
    return out;
  }
  function width(keys) { var w = 0; for (var i = 0; i < keys.length; i++) if (D.g[keys[i]]) w += D.g[keys[i]][0]; return w; }
  function text(keys, x, y) {
    for (var i = 0; i < keys.length; i++) { var g = D.g[keys[i]]; if (!g) continue; A.img(keys[i], x, y, g[0], g[1]); x += g[0]; }
  }
  A.img(M ? 'bgM' : 'bgS', 0, 0, (M ? 338 : 158) * S, 158 * S);
  // D-day 배지
  var bx = (M ? 168 : 14) * S, by = (M ? 34 : 78) * S, bh = (M ? 28 : 24) * S;
  var lk = toks(label, 'b'), lw = width(lk), gh = D.g['b:D'][1];
  var bw = lw + 16 * S;
  var c = D.c;
  A.fill(bx, by + 3 * S, bw, bh, c.shadow);
  A.fill(bx, by, bw, bh, c.ink);
  A.fill(bx + 2 * S, by + 2 * S, bw - 4 * S, bh - 4 * S, phase === 'after' ? c.mint : c.yellow);
  A.fill(bx + 2 * S, by + bh - 6 * S, bw - 4 * S, 4 * S, phase === 'after' ? c.mintDark : c.yellowDark);
  text(lk, bx + 8 * S, by + Math.round((bh - 4 * S - gh) / 2) + 3 * S);
  // 한 줄 설명 (중간 크기만)
  if (M) text(toks(sub, 's'), 168 * S, 70 * S);
  // 작은 크기: 출발 전엔 제일 급한 할 일, 여행 중엔 오늘 일정 + 쓴 돈
  if (!M) {
    var y0 = 110 * S, X = 14 * S;
    function img(k, x, y) { var q = D.g[k]; if (q) A.img(k, x, y, q[0], q[1]); return q ? q[0] : 0; }
    if (phase === 'during') {
      var dk = 'sd:' + ymd(t0);
      img(D.g[dk] ? dk : 'sdFree', X, y0 + S);
      img('money', X, y0 + 30 * S);
    } else if (phase === 'after') {
      text(toks(sub, 's'), X, y0);
      img('money', X, y0 + 18 * S);
    } else if (D.todo) {
      img('tS', X, y0);
      var cx = X, cy = y0 + 20 * S;
      if (D.todo.due) {
        var dd = Math.round((day(D.todo.due) - t0) / 864e5);
        var dl = dd > 0 ? 'D-' + dd + '까지' : dd === 0 ? '오늘까지' : (-dd) + '일 지남';
        var dkeys = toks(dl, 'c'), dw = width(dkeys) + 8 * S, ch = 15 * S;
        A.fill(cx, cy, dw, ch, c.ink);
        A.fill(cx + S, cy + S, dw - 2 * S, ch - 2 * S, dd < 0 ? c.pink : dd <= 3 ? c.yellow : '#ffffff');
        text(dkeys, cx + 4 * S, cy + 2 * S);
        cx += dw + 4 * S;
      }
      img('tMore', cx, cy + 2 * S);
    } else {
      img('tDone', X, y0);
    }
  }
  // 중간 크기: 여행 중이면 오늘 일정, 아니면 준비 현황
  if (M) {
    var key = phase === 'during' && D.g['d:' + ymd(t0)] ? 'd:' + ymd(t0) : 'info';
    var g = D.g[key];
    if (g) A.img(key, 168 * S, 90 * S, g[0], g[1]);
  }
}`;

type Img = HTMLCanvasElement;
interface Built { data: WidgetData; canvases: Record<string, Img> }
interface WidgetData {
  start: string; end: string; url: string;
  c: Record<string, string>;
  tok: Record<string, string[]>;
  g: Record<string, [number, number]>;
  img: Record<string, string>;
  todo: { due?: string } | null;
}

const canvas = (wPt: number, hPt: number) => {
  const c = document.createElement('canvas');
  c.width = Math.ceil(wPt * S); c.height = Math.ceil(hPt * S);
  const ctx = c.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  return [c, ctx] as const;
};

const FONT = {
  name: `700 ${12 * S}px Galmuri11`,
  body: `400 ${12 * S}px Galmuri11`,
  big: `400 ${14 * S}px Galmuri14`,
  small: `400 ${10 * S}px Galmuri9`,
};

async function loadFonts() {
  await Promise.all(Object.values(FONT).map((f) => document.fonts.load(f, '가A1')));
}

/** 글자를 maxW(px)에 맞게 자르기 */
function fit(ctx: CanvasRenderingContext2D, s: string, maxW: number) {
  if (ctx.measureText(s).width <= maxW) return s;
  let t = s;
  while (t.length > 1 && ctx.measureText(t + '…').width > maxW) t = t.slice(0, -1);
  return t + '…';
}

/** 테마 무대(160×72 픽셀 그림)를 그림으로 */
async function sceneImage(theme: Theme): Promise<HTMLImageElement> {
  const { renderToStaticMarkup } = await import('react-dom/server');
  const svg = renderToStaticMarkup(createElement('svg', {
    xmlns: 'http://www.w3.org/2000/svg', viewBox: '0 0 160 72', width: 160 * S, height: 72 * S, shapeRendering: 'crispEdges',
  }, theme.scene()));
  const img = new Image();
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  return img;
}

function drawSprite(ctx: CanvasRenderingContext2D, theme: Theme, cx: number, bottom: number, px: number) {
  const { grid, colors } = theme.character;
  const w = Math.max(...grid.map((r) => r.length)) * px;
  const x0 = Math.round(cx - w / 2), y0 = bottom - grid.length * px;
  grid.forEach((row, y) => [...row].forEach((ch, x) => {
    if (ch === '.' || !colors[ch]) return;
    ctx.fillStyle = colors[ch];
    ctx.fillRect(x0 + x * px, y0 + y * px, px, px);
  }));
}

/** 두 색 섞기 (#rrggbb) */
function mix(a: string, b: string, t: number) {
  const h = (c: string, i: number) => parseInt(c.slice(1 + i * 2, 3 + i * 2), 16);
  if (a.length !== 7 || b.length !== 7) return a;
  return '#' + [0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * t).toString(16).padStart(2, '0')).join('');
}

/** 픽셀 상자: 잉크 테두리 + 안쪽 색 */
function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, ink: string, fill?: string) {
  ctx.fillStyle = ink; ctx.fillRect(x * S, y * S, w * S, h * S);
  if (fill) { ctx.fillStyle = fill; ctx.fillRect((x + 2) * S, (y + 2) * S, (w - 4) * S, (h - 4) * S); }
}

/** 무대(하늘 + 테마 그림 + 캐릭터) */
function stage(ctx: CanvasRenderingContext2D, theme: Theme, scene: HTMLImageElement, x: number, y: number, w: number, h: number, charPx: number) {
  const p = theme.palette;
  box(ctx, x, y, w, h, p.ink);
  const ix = x + 2, iy = y + 2, iw = w - 4, ih = h - 4;
  ctx.save();
  ctx.beginPath(); ctx.rect(ix * S, iy * S, iw * S, ih * S); ctx.clip();
  // 하늘 (픽셀 띠 그라데이션)
  const bands = 6;
  for (let i = 0; i < bands; i++) {
    ctx.fillStyle = mix(p.screen, p.screen2, i / (bands - 1));
    ctx.fillRect(ix * S, (iy + (ih * i) / bands) * S, iw * S, Math.ceil(ih / bands + 1) * S);
  }
  // 그림은 1pt = 1픽셀, 아래에 붙여서 가운데 맞춤
  const sx = ix + Math.round((iw - 160) / 2), sy = iy + ih - 72;
  ctx.drawImage(scene, sx * S, sy * S, 160 * S, 72 * S);
  // 위쪽이 비면 반짝이 몇 개
  if (sy > iy + 8) {
    ctx.fillStyle = p.sparkle;
    [[0.2, 0.3], [0.75, 0.18], [0.5, 0.55]].forEach(([fx, fy]) => {
      const cx = Math.round((ix + iw * fx) * S), cy = Math.round((iy + (sy - iy) * fy) * S);
      ctx.fillRect(cx - S, cy - 3 * S, 2 * S, 6 * S); ctx.fillRect(cx - 3 * S, cy - S, 6 * S, 2 * S);
    });
  }
  drawSprite(ctx, theme, (ix + iw / 2) * S, (sy + 66) * S, charPx * S);
  ctx.restore();
  // 네 모서리를 계단식으로 둥글게
  const cuts = [4, 2, 1, 1];
  const px = (xx: number, yy: number, ww: number, color: string) => { ctx.fillStyle = color; ctx.fillRect(xx * S, yy * S, ww * S, S); };
  cuts.forEach((c, r) => {
    for (const [cx, dir] of [[x, 1], [x + w, -1]] as const) for (const ry of [y + r, y + h - 1 - r]) {
      const cutX = dir === 1 ? cx : cx - c;
      px(cutX, ry, c, p.frame);
      if (r >= 2) px(dir === 1 ? cx + c : cx - c - 2, ry, 2, p.ink);
    }
  });
}

function textImg(lines: { t: string; font: string; color: string; bar?: { done: number; total: number; color: string } }[], wPt: number, lineH: number): Img {
  const [c, ctx] = canvas(wPt, lines.length * lineH);
  ctx.textBaseline = 'top';
  lines.forEach((l, i) => {
    ctx.font = l.font; ctx.fillStyle = l.color;
    const y = i * lineH * S;
    if (l.bar) {
      // 🎒 준비물 [■■■□□] 7/21
      const label = l.t, num = `${l.bar.done}/${l.bar.total}`;
      const lw = ctx.measureText(label).width, nw = ctx.measureText(num).width;
      ctx.fillText(label, 0, y);
      ctx.fillText(num, wPt * S - nw, y);
      const bx = lw + 4 * S, bw = wPt * S - nw - 4 * S - bx, by = y + 2 * S, bh = 9 * S;
      if (bw > 10 * S) {
        ctx.fillStyle = l.color; ctx.fillRect(bx, by, bw, bh);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(bx + S, by + S, bw - 2 * S, bh - 2 * S);
        const r = l.bar.total ? l.bar.done / l.bar.total : 0;
        ctx.fillStyle = l.bar.color; ctx.fillRect(bx + S, by + S, Math.round((bw - 2 * S) * r), bh - 2 * S);
      }
    } else {
      ctx.fillText(fit(ctx, l.t, wPt * S), 0, y);
    }
  });
  return c;
}

function glyph(ch: string, font: string, color: string, hPt: number): Img {
  const m = document.createElement('canvas').getContext('2d')!;
  m.font = font;
  const w = Math.max(1, Math.ceil(m.measureText(ch).width));
  const c = document.createElement('canvas');
  c.width = w; c.height = Math.ceil(hPt * S);
  const ctx = c.getContext('2d')!;
  ctx.font = font; ctx.fillStyle = color; ctx.textBaseline = 'top';
  ctx.fillText(ch, 0, Math.round(S));
  return c;
}

const md = (iso: string) => (iso ? `${+iso.slice(5, 7)}.${+iso.slice(8, 10)}` : '');

export async function buildWidget(trip: Trip, theme: Theme, url: string): Promise<Built> {
  await loadFonts();
  const p = theme.palette;
  const scene = await sceneImage(theme);
  const canvases: Record<string, Img> = {};

  // ── 작은 위젯 바탕 ──
  {
    const [c, ctx] = canvas(SMALL.w, SMALL.h);
    ctx.fillStyle = p.frame; ctx.fillRect(0, 0, c.width, c.height);
    stage(ctx, theme, scene, 13, 12, 132, 46, 2);
    ctx.font = FONT.name; ctx.fillStyle = p.ink; ctx.textBaseline = 'top';
    ctx.fillText(fit(ctx, trip.name, 130 * S), 14 * S, 62 * S);
    canvases.bgS = c;
  }
  // ── 중간 위젯 바탕 ──
  {
    const [c, ctx] = canvas(MEDIUM.w, MEDIUM.h);
    ctx.fillStyle = p.frame; ctx.fillRect(0, 0, c.width, c.height);
    stage(ctx, theme, scene, 12, 12, 148, 134, 3);
    ctx.font = FONT.name; ctx.fillStyle = p.ink; ctx.textBaseline = 'top';
    ctx.fillText(fit(ctx, trip.name, 160 * S), 168 * S, 12 * S);
    canvases.bgM = c;
  }
  // ── 준비 현황 (중간 위젯 아래칸) ──
  const out = [...trip.flights].filter((f) => f.direction === 'outbound').sort((a, b) => a.departAt.localeCompare(b.departAt))[0] ?? trip.flights[0];
  const pkDone = trip.packing.filter((x) => x.done).length, tdDone = trip.todos.filter((x) => x.done).length;
  const info: Parameters<typeof textImg>[0] = [];
  if (out) info.push({ t: `✈️ ${md(out.departAt.split('T')[0])} ${out.departAt.split('T')[1] ?? ''} ${(out.departAirport || '').split(' ')[0]}→${(out.arriveAirport || '').split(' ')[0]}`.replace(/\s+/g, ' '), font: FONT.body, color: p.ink });
  else if (trip.startDate) info.push({ t: `🗓️ ${fmtDate(trip.startDate)} 출발`, font: FONT.body, color: p.ink });
  info.push({ t: '🎒 준비물', font: FONT.body, color: p.ink, bar: { done: pkDone, total: trip.packing.length, color: p.mint } });
  if (trip.todos.length) info.push({ t: '✅ 할 일', font: FONT.body, color: p.ink, bar: { done: tdDone, total: trip.todos.length, color: p.yellow } });
  else if (trip.stays[0]) info.push({ t: `🏨 ${trip.stays[0].name}`, font: FONT.body, color: p.ink });
  canvases.info = textImg(info, 162, 20);

  // ── 여행 날마다 오늘 일정 ──
  for (const d of buildTimeline(trip)) {
    if (!d.date || (trip.startDate && d.date < trip.startDate) || (trip.endDate && d.date > trip.endDate)) continue;
    const ents = d.entries.slice(0, 3).map((e) => {
      const name = e.kind === 'user' ? e.item.place : e.title;
      return { t: `${e.time || '·'} ${name}`, font: FONT.body, color: p.ink };
    });
    if (!ents.length) ents.push({ t: d.stayTonight ? `🏨 ${d.stayTonight.name}` : '🌿 자유 시간', font: FONT.body, color: p.ink });
    canvases[`d:${d.date}`] = textImg(ents, 162, 20);
  }

  // ── 작은 위젯: 급한 할 일 · 오늘 일정 · 쓴 돈 ──
  const undone = sortTodos(trip.todos).filter((t) => !t.done);
  const top = undone[0];
  let todo: WidgetData['todo'] = null;
  if (top) {
    todo = top.due ? { due: top.due } : {};
    canvases.tS = textImg([{ t: /^\p{Extended_Pictographic}/u.test(top.label) ? top.label : `⏰ ${top.label}`, font: FONT.name, color: p.ink }], 130, 16);
    if (undone.length > 1) canvases.tMore = textImg([{ t: `외 ${undone.length - 1}개`, font: FONT.small, color: p.ink }], 60, 13);
  } else {
    canvases.tDone = textImg([{ t: trip.todos.length ? '✅ 할 일 다 했어요!' : `🎒 준비물 ${pkDone}/${trip.packing.length}`, font: FONT.body, color: p.ink }], 130, 15);
  }
  const spent = summarize(trip.budget).spent;
  canvases.money = textImg([{ t: `💰 쓴 돈 ${won(spent)}`, font: FONT.small, color: p.ink }], 130, 13);
  canvases.sdFree = textImg([{ t: '🌿 오늘은 자유 시간', font: FONT.small, color: p.ink }], 130, 13);
  for (const d of buildTimeline(trip)) {
    if (!d.date || (trip.startDate && d.date < trip.startDate) || (trip.endDate && d.date > trip.endDate)) continue;
    const ents = d.entries.slice(0, 2).map((e) => ({ t: `${e.time || '·'} ${e.kind === 'user' ? e.item.place : e.title}`, font: FONT.small, color: p.ink }));
    if (!ents.length) ents.push({ t: d.stayTonight ? `🏨 ${d.stayTonight.name}` : '🌿 오늘은 자유 시간', font: FONT.small, color: p.ink });
    canvases[`sd:${d.date}`] = textImg(ents, 130, 14);
  }

  // ── 글자 조각 ──
  const tok = { b: ['일차'], c: ['오늘까지', '일 지남', '까지', 'D-'], s: ['출발까지 ', '여행 중 ✨', '여행 완료 🎉', '날짜 미정', '오늘까지', '일 지남', '까지', 'D-', '일'] };
  for (const ch of '0123456789D-AYCLER!?') canvases[`b:${ch}`] = glyph(ch, FONT.big, p.ink, 18);
  canvases['b:일차'] = glyph('일차', FONT.big, p.ink, 18);
  for (const ch of '0123456789') canvases[`s:${ch}`] = glyph(ch, FONT.body, p.ink, 15);
  for (const t of tok.s) canvases[`s:${t}`] = glyph(t, FONT.body, p.ink, 15);
  for (const ch of '0123456789') canvases[`c:${ch}`] = glyph(ch, FONT.small, p.ink, 12);
  for (const t of tok.c) canvases[`c:${t}`] = glyph(t, FONT.small, p.ink, 12);

  const g: WidgetData['g'] = {}, img: WidgetData['img'] = {};
  for (const [k, c] of Object.entries(canvases)) {
    g[k] = [c.width, c.height];
    img[k] = c.toDataURL('image/png').split(',')[1];
  }
  const data: WidgetData = {
    start: trip.startDate, end: trip.endDate, url,
    todo,
    c: { ink: p.ink, pink: p.pink, yellow: p.yellow, yellowDark: p.yellowDark, mint: p.mint, mintDark: p.grassDark, shadow: p.frameDark },
    tok, g, img,
  };
  return { data, canvases };
}

/** 미리보기: 위젯과 같은 순서로 캔버스에 그리기 */
export function drawPreview(target: HTMLCanvasElement, built: Built, fam: 'small' | 'medium', now = new Date()) {
  const size = fam === 'small' ? SMALL : MEDIUM;
  target.width = size.w * S; target.height = size.h * S;
  const ctx = target.getContext('2d')!;
  ctx.imageSmoothingEnabled = false;
  const A = {
    fill: (x: number, y: number, w: number, h: number, c: string) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); },
    img: (k: string, x: number, y: number, w: number, h: number) => { const c = built.canvases[k]; if (c) ctx.drawImage(c, x, y, w, h); },
  };
  // eslint-disable-next-line @typescript-eslint/no-implied-eval
  const compose = new Function(`return (${COMPOSE})`)() as (d: WidgetData, f: string, n: Date, a: typeof A) => void;
  compose(built.data, fam, now, A);
}

/** Scriptable 앱에 붙여 넣을 코드 */
export function widgetScript(built: Built, tripName: string) {
  return `// 채니리얼트립 위젯 · ${tripName}
// Scriptable 앱에 붙여 넣고, 홈 화면에 Scriptable 위젯(작게 또는 중간)을 추가해 이 스크립트를 고르세요.
// 여행 정보를 바꿨다면 앱에서 [📲 위젯 만들기]로 코드를 다시 복사해 붙여 넣으면 돼요.
const D = ${JSON.stringify(built.data)};
${COMPOSE}
const IM = {};
const im = (k) => IM[k] || (IM[k] = Image.fromData(Data.fromBase64String(D.img[k])));
const fam = config.widgetFamily || 'medium';
const M = fam !== 'small';
const ctx = new DrawContext();
ctx.size = new Size((M ? 338 : 158) * 3, 158 * 3);
ctx.opaque = true;
ctx.respectScreenScale = false;
const A = {
  fill(x, y, w, h, c) { ctx.setFillColor(new Color(c)); ctx.fillRect(new Rect(x, y, w, h)); },
  img(k, x, y, w, h) { if (D.img[k]) ctx.drawImageInRect(im(k), new Rect(x, y, w, h)); },
};
compose(D, fam, new Date(), A);
const w = new ListWidget();
w.backgroundImage = ctx.getImage();
w.url = D.url;
const next = new Date(); next.setHours(24, 0, 30, 0);
w.refreshAfterDate = next;
if (config.runsInWidget) Script.setWidget(w);
else if (M) await w.presentMedium();
else await w.presentSmall();
Script.complete();
`;
}
