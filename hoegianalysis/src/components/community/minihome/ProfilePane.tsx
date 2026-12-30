'use client';

import { useState } from 'react';
import { call } from './api';
import { PROFILE_GROUPS, PROFILE_KEYS, TEXT_LIMITS, type Home, type ProfileKey } from './homes';

const input = 'w-full rounded-[5px] border border-[#a3b1bb] bg-white px-2.5 text-[16px] font-normal placeholder:text-[#6b6b6b]';

// 프로필 탭: 적은 것만 보여 주고, 내 집에서는 그 자리에서 고친다
export function ProfilePane({ home, editing, onEditing, onChanged }: { home: Home; editing: boolean; onEditing: (on: boolean) => void; onChanged: (home: Home) => void }) {
  if (home.mine && editing) return <ProfileForm home={home} onClose={() => onEditing(false)} onChanged={onChanged} />;
  const s = home.settings;
  const groups = PROFILE_GROUPS.map((g) => ({ ...g, fields: g.fields.filter((f) => s[f.key]) })).filter((g) => g.fields.length > 0);
  const empty = groups.length === 0 && !s.intro;

  return (
    <div className="mt-3 flex flex-col gap-4">
      {s.intro && <p className="whitespace-pre-wrap break-words rounded-[6px] bg-[#eef1f3] px-3 py-2.5 leading-relaxed">{s.intro}</p>}
      {groups.map((g) => (
        <section key={g.label}>
          <h4 className="font-bold text-[#4d5d69]">{g.label}</h4>
          <dl className="mt-1">
            {g.fields.map((f) => (
              <div key={f.key} className="flex gap-3 border-b border-dotted border-[#c3ccd2] py-2.5">
                <dt className="w-[92px] shrink-0 text-[#555]">{f.label}</dt>
                <dd className="min-w-0 break-words font-bold">{s[f.key]}</dd>
              </div>
            ))}
          </dl>
        </section>
      ))}
      {empty && <p className="py-4 text-center text-[#555]">{home.mine ? '친구들에게 나를 소개해 보세요.' : '아직 적은 프로필이 없어요.'}</p>}
      {home.mine && (
        <button type="button" onClick={() => onEditing(true)} className="mh-point min-h-[44px] self-center px-6">
          {empty ? '프로필 적기' : '프로필 고치기'}
        </button>
      )}
    </div>
  );
}

function ProfileForm({ home, onClose, onChanged }: { home: Home; onClose: () => void; onChanged: (home: Home) => void }) {
  const [draft, setDraft] = useState(() => Object.fromEntries(PROFILE_KEYS.map((k) => [k, home.settings[k]])) as Record<ProfileKey, string>);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const set = (key: ProfileKey, value: string) => setDraft((d) => ({ ...d, [key]: value }));

  return (
    <form
      className="mt-3 flex flex-col gap-5"
      onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
          onChanged((await call<{ home: Home }>('', 'PATCH', draft)).home);
          onClose();
        } catch (err) {
          setError((err as Error).message);
          setBusy(false);
        }
      }}
    >
      <p className="text-[#555]">적고 싶은 것만 적으면 돼요. 빈칸은 보이지 않고, 회원만 볼 수 있어요.</p>
      <label className="flex flex-col gap-1 font-bold">
        소개
        <textarea rows={3} value={draft.intro} maxLength={TEXT_LIMITS.intro} onChange={(e) => set('intro', e.target.value)} placeholder="사진 아래에도 보여요" className={`${input} resize-none py-2 leading-relaxed`} />
      </label>
      {PROFILE_GROUPS.map((g) => (
        <fieldset key={g.label}>
          <legend className="mb-2 w-full border-b border-dotted border-[#93a4b0] pb-1.5 text-[14px] font-bold">{g.label}</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {g.fields.map((f) => (
              <label key={f.key} className="flex flex-col gap-1 font-bold">
                {f.label}
                {f.choices ? (
                  <select value={draft[f.key]} onChange={(e) => set(f.key, e.target.value)} className={`${input} h-11`}>
                    <option value="">고르지 않음</option>
                    {f.choices.map((c) => (
                      <option key={c}>{c}</option>
                    ))}
                  </select>
                ) : (
                  <input value={draft[f.key]} maxLength={TEXT_LIMITS[f.key]} onChange={(e) => set(f.key, e.target.value)} placeholder={f.hint} className={`${input} h-11`} />
                )}
              </label>
            ))}
          </div>
        </fieldset>
      ))}
      {error && (
        <p role="alert" className="font-bold text-seal">
          {error}
        </p>
      )}
      <div className="flex justify-end gap-2">
        <button type="button" disabled={busy} onClick={onClose} className="min-h-[44px] rounded-[5px] border border-[#a3b1bb] bg-white px-4 font-bold hover:bg-[#f4f6f7] disabled:opacity-50">
          취소
        </button>
        <button type="submit" disabled={busy} className="mh-point min-h-[44px] px-6">
          {busy ? '저장하는 중' : '저장하기'}
        </button>
      </div>
    </form>
  );
}
