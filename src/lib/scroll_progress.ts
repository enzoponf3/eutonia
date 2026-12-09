export function clamp_progress(progress: number): number {
  if (!Number.isFinite(progress)) {
    return 0;
  }
  return Math.min(1, Math.max(0, progress));
}

export function chapter_index(progress: number, count: number): number {
  if (!Number.isInteger(count) || count <= 0) {
    throw new Error(`Invalid chapter count: ${count}`);
  }
  const normalised = clamp_progress(progress);
  return Math.min(count - 1, Math.floor(normalised * count));
}

export function word_progress(
  progress: number,
  index: number,
  total: number,
): number {
  if (!Number.isInteger(total) || total <= 0) {
    throw new Error(`Invalid word count: ${total}`);
  }
  if (!Number.isInteger(index) || index < 0 || index >= total) {
    throw new Error(`Invalid word index: ${index}`);
  }

  const normalised = clamp_progress(progress);
  const start = index / total;
  const end = (index + 1) / total;

  if (normalised <= start) {
    return 0;
  }
  if (normalised >= end) {
    return 1;
  }
  return (normalised - start) / (end - start);
}

const TALL_PANEL_RATIO = 1.15;
const EDGE_PROXIMITY_RATIO = 0.35;
const COMMIT_MIN_PX = 4;
const COMMIT_SPAN_RATIO = 0.05;

export function compute_snap_target(
  scroll_y: number,
  positions: readonly number[],
  viewport_height: number,
  direction: number,
): number {
  if (
    !Number.isFinite(scroll_y) ||
    !Number.isFinite(viewport_height) ||
    viewport_height <= 0 ||
    positions.length <= 1
  ) {
    return scroll_y;
  }

  const first = positions[0];
  const last = positions[positions.length - 1];

  if (scroll_y <= first) {
    return first;
  }
  if (scroll_y >= last) {
    return last;
  }

  let prev = first;
  let next = last;

  for (let i = 0; i < positions.length - 1; i += 1) {
    if (scroll_y >= positions[i] && scroll_y <= positions[i + 1]) {
      prev = positions[i];
      next = positions[i + 1];
      break;
    }
  }

  if (scroll_y === prev || scroll_y === next) {
    return scroll_y;
  }

  const span = next - prev;

  if (span > viewport_height * TALL_PANEL_RATIO) {
    const edge_zone = viewport_height * EDGE_PROXIMITY_RATIO;
    if (direction >= 0 && next - scroll_y <= edge_zone) {
      return next;
    }
    if (direction <= 0 && scroll_y - prev <= edge_zone) {
      return prev;
    }
    return scroll_y;
  }

  const commit = Math.min(COMMIT_MIN_PX, span * COMMIT_SPAN_RATIO);

  if (direction > 0) {
    return scroll_y - prev >= commit ? next : prev;
  }
  if (direction < 0) {
    return next - scroll_y >= commit ? prev : next;
  }

  return scroll_y - prev <= next - scroll_y ? prev : next;
}
