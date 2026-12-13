import { CALLOS_DECK } from '@/components/community/lecture/callosDeck';
import { CALLOS_COMMUTE_SLIDES as CALLOS_SLIDES } from '@/components/community/lecture/callosDeckCommute';
import { SlideCanvas, SLIDE_H, SLIDE_W } from '@/components/community/lecture/SlideCanvas';

export const metadata = { title: '포트폴리오 · Hoegilab' };

// PDF용: 10장을 1600×900 한 장씩 이어 붙인다. 브라우저 인쇄(또는 headless Chrome --print-to-pdf)로 16:9 PDF가 된다
export default function CallosCommutePrintPage() {
  const total = CALLOS_SLIDES.length;
  return (
    <>
      <style>{`
        @page { size: ${SLIDE_W}px ${SLIDE_H}px; margin: 0; }
        html, body { margin: 0; padding: 0; background: #1A1610; scrollbar-width: none; }
        html::-webkit-scrollbar { display: none; }
        * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
        .print-slide { width: ${SLIDE_W}px; height: ${SLIDE_H}px; overflow: hidden; break-after: page; }
        .print-slide:last-child { break-after: auto; }
        .print-slide .dot-cluster { display: none; } /* 점 무늬 배경은 PDF에서 큰 점으로 뭉개진다 */
      `}</style>
      {CALLOS_SLIDES.map((s, i) => (
        <section key={i} className="print-slide">
          <SlideCanvas fit="none" theme="commute" index={i} total={total} deckTitle={CALLOS_DECK.title}>
            {s.body}
          </SlideCanvas>
        </section>
      ))}
    </>
  );
}
