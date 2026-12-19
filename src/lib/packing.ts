import type { PackingItem, PackingTemplateItem } from '../types';
import { uid } from './id';

export const CATEGORIES = [
  { id: '서류', icon: '🛂' },
  { id: '기내용품', icon: '✈️' },
  { id: '전자기기', icon: '🔌' },
  { id: '의류', icon: '👕' },
  { id: '세면·위생', icon: '🪥' },
  { id: '숙소·생활', icon: '🏨' },
  { id: '상비약', icon: '💊' },
  { id: '물놀이', icon: '🏖️' },
  { id: '기타', icon: '🎒' },
] as const;

export const catIcon = (c?: string) => CATEGORIES.find((x) => x.id === c)?.icon ?? '🎒';

export const DEFAULT_TEMPLATE: PackingTemplateItem[] = [
  ...['여권', '항공권(e-티켓)', '숙소 바우처', '보험 증서', '신용카드·현금'].map((label) => ({ label, category: '서류' })),
  ...['휴대폰 충전기', '보조배터리', '멀티 어댑터', '이어폰'].map((label) => ({ label, category: '전자기기' })),
  ...['갈아입을 옷', '속옷·양말', '잠옷', '편한 신발'].map((label) => ({ label, category: '의류' })),
  ...['칫솔·치약', '스킨케어', '선크림'].map((label) => ({ label, category: '세면·위생' })),
  ...['소화제', '진통제', '밴드'].map((label) => ({ label, category: '상비약' })),
  ...['우산', '에코백'].map((label) => ({ label, category: '기타' })),
];

const norm = (s: string) => s.replace(/\s+/g, '').toLowerCase();

/** 템플릿을 기존 목록에 합치기 (이름이 같은 항목은 건너뜀) → [새 목록, 추가된 개수] */
export function mergeTemplate(list: PackingItem[], tpl: PackingTemplateItem[]): [PackingItem[], number] {
  const have = new Set(list.map((i) => norm(i.label)));
  const add = tpl
    .filter((t) => !have.has(norm(t.label)))
    .map((t) => ({ id: uid(), label: t.label, category: t.category, done: false }));
  return [[...list, ...add], add.length];
}

export const toTemplate = (list: PackingItem[]): PackingTemplateItem[] =>
  list.map((i) => ({ label: i.label, category: i.category ?? '기타' }));
