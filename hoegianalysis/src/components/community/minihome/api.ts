// 미니홈피 API 부르기. 실패하면 화면에 그대로 보여 줄 수 있는 문장으로 오류를 던진다
export async function call<T = { ok: true }>(path: string, method: 'GET' | 'POST' | 'PATCH' | 'DELETE', body?: unknown): Promise<T> {
  let data: T & { error?: string };
  let ok = false;
  try {
    const res = await fetch(`/api/minihome${path}`, {
      method,
      cache: 'no-store',
      // 사진(FormData)은 브라우저가 형식을 직접 적는다
      headers: body && !(body instanceof FormData) ? { 'Content-Type': 'application/json' } : undefined,
      body: body instanceof FormData ? body : body ? JSON.stringify(body) : undefined,
    });
    ok = res.ok;
    data = await res.json();
  } catch {
    throw new Error('연결이 불안정해요. 다시 시도해 주세요.');
  }
  if (!ok) throw new Error(data.error ?? '처리하지 못했어요. 다시 시도해 주세요.');
  return data;
}
