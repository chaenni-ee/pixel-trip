import { useState } from 'react';
import { authMessage, cloud, useCloud } from '../cloud/cloud';
import { sfx } from '../lib/sound';
import { useToast } from '../lib/toast';
import { Field, Modal } from './pixel/Modal';
import { PixelButton } from './pixel/PixelUI';

/** 상단 ☁ 버튼 */
export function CloudButton({ onClick }: { onClick: () => void }) {
  const c = useCloud();
  if (c.status === 'disabled') return null;
  const on = c.status === 'signedIn';
  return (
    <button type="button" className={`cloud-btn ${on ? 'is-on' : ''}`} onClick={() => { sfx('open'); onClick(); }}
      aria-label={on ? '클라우드 동기화 켜짐' : '로그인해서 동기화하기'} title={on ? `동기화 중 · ${c.email ?? ''}` : '로그인해서 기기끼리 동기화'}>
      ☁{on ? <i className="cloud-btn__dot" aria-hidden /> : <span className="cloud-btn__txt">로그인</span>}
    </button>
  );
}

export function CloudSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const c = useCloud();
  const toast = useToast();
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');

  const run = async (job: () => Promise<unknown>, okMsg?: string) => {
    setBusy(true); setErr('');
    try {
      await job();
      if (okMsg) { sfx('check'); toast(okMsg); }
    } catch (e) {
      sfx('error'); setErr(authMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} title="☁ 클라우드 동기화" onClose={onClose}>
      {c.status === 'signedIn' ? (
        <div className="cloud">
          <p className="cloud__ok">✓ 동기화 중이에요</p>
          <p className="cloud__who">{c.name ? `${c.name} · ` : ''}{c.email}</p>
          <ul className="cloud__notes">
            <li>같은 계정으로 로그인한 폰·컴퓨터에 자동으로 똑같이 보여요</li>
            <li>인터넷이 없을 때 고친 내용도 연결되면 자동으로 올라가요</li>
            <li>이 기기에도 최신 내용이 백업돼요</li>
          </ul>
          <PixelButton variant="white" disabled={busy} onClick={() => {
            if (confirm('로그아웃할까요? 이 기기에는 마지막으로 동기화된 내용이 남아요.')) void run(() => cloud.signOut(), '로그아웃했어요');
          }}>로그아웃</PixelButton>
        </div>
      ) : c.status === 'loading' ? (
        <p className="cloud__loading">불러오는 중…</p>
      ) : (
        <div className="cloud">
          <p className="cloud__intro">로그인하면 폰과 컴퓨터에서 같은 여행을 볼 수 있어요. 지금 이 기기에 있는 여행은 처음 로그인할 때 자동으로 올라가요.</p>
          <PixelButton variant="white" className="cloud__google" disabled={busy}
            onClick={() => void run(() => cloud.signInGoogle(), '☁ 로그인했어요')}>
            <span className="g-logo" aria-hidden>G</span> Google로 로그인
          </PixelButton>
          <div className="cloud__or"><span>또는 이메일</span></div>
          <form className="cloud__form" onSubmit={(e) => { e.preventDefault(); void run(() => cloud.signInEmail(email.trim(), pw), '☁ 로그인했어요'); }}>
            <Field label="이메일"><input className="px-input" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} /></Field>
            <Field label="비밀번호 (6자 이상)"><input className="px-input" type="password" autoComplete="current-password" value={pw} onChange={(e) => setPw(e.target.value)} /></Field>
            <div className="cloud__row">
              <PixelButton type="submit" disabled={busy} sound={false}>로그인</PixelButton>
              <PixelButton variant="mint" disabled={busy} onClick={() => void run(() => cloud.signUpEmail(email.trim(), pw), '☁ 가입하고 로그인했어요')}>처음이에요(가입)</PixelButton>
            </div>
            <button type="button" className="cloud__link" disabled={busy} onClick={() => {
              if (!email.trim()) { setErr('비밀번호를 재설정할 이메일을 먼저 적어 주세요'); return; }
              void run(() => cloud.resetPassword(email.trim()), '📮 비밀번호 재설정 메일을 보냈어요');
            }}>비밀번호를 잊었어요</button>
          </form>
          {err && <p className="px-error" role="alert">⚠ {err}</p>}
          <p className="cloud__tip">아이폰 홈 화면 앱에서 Google 로그인이 안 되면 이메일로 로그인해 주세요.</p>
        </div>
      )}
    </Modal>
  );
}
