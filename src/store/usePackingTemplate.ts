import { useCallback, useEffect, useState } from 'react';
import type { PackingTemplateItem } from '../types';
import { tripRepository } from '../repository';
import { DEFAULT_TEMPLATE } from '../lib/packing';

export function usePackingTemplate() {
  const [template, setTemplate] = useState<PackingTemplateItem[]>(DEFAULT_TEMPLATE);
  useEffect(() => {
    void tripRepository.getPackingTemplate().then((t) => t && setTemplate(t));
  }, []);
  const save = useCallback((items: PackingTemplateItem[]) => {
    setTemplate(items);
    void tripRepository.savePackingTemplate(items);
  }, []);
  return { template, saveTemplate: save };
}
