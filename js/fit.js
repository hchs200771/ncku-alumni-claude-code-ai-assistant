// 讓每張投影片剛好一頁看完：找出塞得下的最大字級，不夠才縮截圖。
const MIN_ZOOM = 0.6; // 再小就看不清楚，寧可捲動
const COMFORT = 1; // 字級至少維持原本大小，才算「不用縮截圖」
const SHOT_STEPS = [1, 0.9, 0.8, 0.7, 0.6];
const phone = matchMedia('(max-width: 750px)');

function fits(slide) {
  return slide.scrollHeight <= slide.clientHeight + 1 && slide.scrollWidth <= slide.clientWidth + 1;
}

function largestZoom(slide, max) {
  const ok = zoom => {
    slide.style.zoom = zoom;
    return fits(slide);
  };
  if (ok(max)) return max;
  let low = MIN_ZOOM,
    high = max;
  if (!ok(low)) return 0;
  while (high - low > 0.01) {
    const middle = (low + high) / 2;
    if (ok(middle)) low = middle;
    else high = middle;
  }
  return low;
}

export function fitSlide(slide) {
  slide.style.zoom = '';
  slide.style.removeProperty('--shot');
  // 手機是拿在手上看，字縮小反而難讀，維持上下捲動
  if (phone.matches) return;

  // 上限跟著螢幕走，內容少的投影片才不會字大得不成比例
  const { clientWidth, clientHeight } = slide;
  const max = Math.max(COMFORT, Math.min(clientWidth / 1200, clientHeight / 600));
  const steps = slide.querySelector('.shot-frame, .vercel-frame') ? SHOT_STEPS : [1];
  let best = { zoom: 0, shot: 1 };
  for (const shot of steps) {
    slide.style.setProperty('--shot', shot);
    const zoom = largestZoom(slide, max);
    if (zoom > best.zoom + 0.01) best = { zoom, shot };
    if (best.zoom >= Math.min(COMFORT, max)) break;
  }
  slide.style.setProperty('--shot', best.shot);
  slide.style.zoom = best.zoom || MIN_ZOOM;
}
