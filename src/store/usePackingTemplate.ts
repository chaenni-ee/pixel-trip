import { useCallback, useEffect, useState } from 'react';
import type { PackingTemplateItem } from '../types';
import { tripRepository } from '../repository';
import { DEFAULT_TEMPLATE } from '../lib/packing';

export function usePackingTemplate(onError?: (message: string) => void) {
  const [template, setTemplate] = useState<PackingTemplateItem[]>(DEFAULT_TEMPLATE);
  useEffect(() => {
    const load = () => void tripRepository.getPackingTemplate().then((t) => t && setTemplate(t));
    load();
    return tripRepository.subscribe(load); // 다른 창에서 템플릿을 바꿔도 반영
  }, []);
  const save = useCallback((items: PackingTemplateItem[]) => {
    setTemplate(items);
    tripRepository.savePackingTemplate(items).catch((e: unknown) => onError?.(e instanceof Error ? e.message : '저장하지 못했어요'));
  }, [onError]);
  return { template, saveTemplate: save };
}
