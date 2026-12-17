import { useState } from 'react';
import { useOnOpen } from '../lib/useOnOpen';
import type { Flight, Stay, Trip } from '../types';
import { uid } from '../lib/id';
import { Modal, Field } from './pixel/Modal';
import { PixelButton } from './pixel/PixelUI';
import { useToast } from '../lib/toast';

interface EditorProps<T> {
  open: boolean;
  initial: T | null;
  trip: Trip;
  onClose: () => void;
  onSave: (v: T) => void;
  onDelete: (id: string) => void;
}

function Footer({ isEdit, onDelete, onClose, onSave }: { isEdit: boolean; onDelete: () => void; onClose: () => void; onSave: () => void }) {
  return (
    <>
      {isEdit && <PixelButton variant="white" size="sm" sound="error" onClick={() => confirm('삭제할까요?') && onDelete()}>삭제</PixelButton>}
      <span style={{ flex: 1 }} />
      <PixelButton variant="white" onClick={onClose}>취소</PixelButton>
      <PixelButton variant="yellow" sound="check" onClick={onSave}>저장</PixelButton>
    </>
  );
}

/** 입력 상태 관리 헬퍼 */
function useDraft<T>(open: boolean, key: unknown, make: () => T) {
  const [d, setD] = useState<T>(make);
  useOnOpen(open, key, () => setD(make()));
  const bind = (k: keyof T) => ({
    value: String(d[k] ?? ''),
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setD((p) => ({ ...p, [k]: e.target.value })),
  });
  return { d, setD, bind };
}

export function FlightEditor({ open, initial, trip, onClose, onSave, onDelete }: EditorProps<Flight>) {
  const hasOut = trip.flights.some((f) => f.direction === 'outbound');
  const { d, bind } = useDraft<Flight>(open, initial, () => initial ?? {
    id: uid(),
    direction: hasOut ? 'return' : 'outbound',
    airline: '', flightNo: '',
    departAt: `${(hasOut ? trip.endDate : trip.startDate) || ''}${(hasOut ? trip.endDate : trip.startDate) ? 'T' : ''}`,
    departAirport: '', departTerminal: '',
    arriveAt: '', arriveAirport: '', arriveTerminal: '', bookingRef: '',
  });
  const toast = useToast();
  const fixDT = (v: string) => (v.endsWith('T') ? '' : v);
  const build = (): Flight => ({ ...d, departAt: fixDT(d.departAt), arriveAt: fixDT(d.arriveAt), bookingRef: d.bookingRef.trim() });
  /** ✕·바깥 누르기·Esc 로 닫으면 자동 저장 ('취소' 버튼만 버림) */
  const dismiss = () => {
    const v = build();
    const blank = ![v.airline, v.flightNo, v.departAirport, v.departTerminal, v.arriveAt, v.arriveAirport, v.arriveTerminal, v.bookingRef].some((x) => x.trim());
    const changed = initial ? JSON.stringify(v) !== JSON.stringify(initial) : !blank;
    if (changed) { onSave(v); toast('💾 닫으면서 자동 저장했어요'); } else onClose();
  };
  return (
    <Modal open={open} title={initial ? '항공편 수정' : '항공편 추가'} onClose={dismiss}
      footer={<Footer isEdit={!!initial} onClose={onClose} onDelete={() => onDelete(d.id)}
        onSave={() => onSave(build())} />}>
      <Field label="구분">
        <select className="px-input" {...bind('direction')}>
          <option value="outbound">가는 편</option>
          <option value="return">오는 편</option>
          <option value="other">기타 이동(경유·국내선)</option>
        </select>
      </Field>
      <div className="px-row2">
        <Field label="항공사"><input className="px-input" placeholder="대한항공" {...bind('airline')} /></Field>
        <Field label="편명"><input className="px-input" placeholder="KE703" {...bind('flightNo')} /></Field>
      </div>
      <fieldset className="px-fieldset">
        <legend>출발 🛫</legend>
        <Field label="출발 일시"><input className="px-input" type="datetime-local" {...bind('departAt')} value={fixDT(d.departAt)} /></Field>
        <div className="px-row2">
          <Field label="공항"><input className="px-input" placeholder="ICN 인천" {...bind('departAirport')} /></Field>
          <Field label="터미널"><input className="px-input" placeholder="T1" {...bind('departTerminal')} /></Field>
        </div>
      </fieldset>
      <fieldset className="px-fieldset">
        <legend>도착 🛬</legend>
        <Field label="도착 일시"><input className="px-input" type="datetime-local" {...bind('arriveAt')} /></Field>
        <div className="px-row2">
          <Field label="공항"><input className="px-input" placeholder="NRT 나리타" {...bind('arriveAirport')} /></Field>
          <Field label="터미널"><input className="px-input" placeholder="T2" {...bind('arriveTerminal')} /></Field>
        </div>
      </fieldset>
      <Field label="예약번호"><input className="px-input" placeholder="ABC123" {...bind('bookingRef')} /></Field>
    </Modal>
  );
}

export function StayEditor({ open, initial, trip, onClose, onSave, onDelete }: EditorProps<Stay>) {
  const lastOut = [...trip.stays].sort((a, b) => b.checkOutDate.localeCompare(a.checkOutDate))[0]?.checkOutDate;
  const { d, bind } = useDraft<Stay>(open, initial, () => initial ?? {
    id: uid(), name: '',
    checkInDate: lastOut || trip.startDate, checkInTime: '15:00',
    checkOutDate: trip.endDate, checkOutTime: '11:00',
    address: '', bookingRef: '', mapUrl: '',
  });
  const toast = useToast();
  const dismiss = () => {
    const blank = ![d.name, d.address, d.bookingRef, d.mapUrl].some((x) => x.trim());
    const changed = initial ? JSON.stringify(d) !== JSON.stringify(initial) : !blank;
    if (changed) { onSave(d); toast('💾 닫으면서 자동 저장했어요'); } else onClose();
  };
  return (
    <Modal open={open} title={initial ? '숙소 수정' : '숙소 추가'} onClose={dismiss}
      footer={<Footer isEdit={!!initial} onClose={onClose} onDelete={() => onDelete(d.id)} onSave={() => onSave(d)} />}>
      <Field label="숙소 이름"><input className="px-input" placeholder="OO 호텔" {...bind('name')} /></Field>
      <div className="px-row2">
        <Field label="체크인 날짜"><input className="px-input" type="date" {...bind('checkInDate')} /></Field>
        <Field label="시간"><input className="px-input" type="time" {...bind('checkInTime')} /></Field>
      </div>
      <div className="px-row2">
        <Field label="체크아웃 날짜"><input className="px-input" type="date" {...bind('checkOutDate')} /></Field>
        <Field label="시간"><input className="px-input" type="time" {...bind('checkOutTime')} /></Field>
      </div>
      <Field label="주소"><input className="px-input" placeholder="현지 주소 (복사해서 택시 기사님께!)" {...bind('address')} /></Field>
      <Field label="예약번호"><input className="px-input" {...bind('bookingRef')} /></Field>
      <Field label="지도 링크" hint="비워 두면 주소로 구글 지도를 찾아요">
        <input className="px-input" type="url" placeholder="https://maps..." {...bind('mapUrl')} />
      </Field>
    </Modal>
  );
}
