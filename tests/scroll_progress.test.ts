import { describe, expect, it } from "vitest";
import {
  chapter_index,
  clamp_progress,
  compute_snap_target,
  word_progress,
} from "../src/lib/scroll_progress";

describe("clamp_progress", () => {
  it("keeps values inside the zero to one range", () => {
    expect(clamp_progress(0)).toBe(0);
    expect(clamp_progress(0.42)).toBe(0.42);
    expect(clamp_progress(1)).toBe(1);
  });

  it("clamps out of range values", () => {
    expect(clamp_progress(-3)).toBe(0);
    expect(clamp_progress(7)).toBe(1);
  });

  it("treats non finite input as the start of the range", () => {
    expect(clamp_progress(Number.NaN)).toBe(0);
    expect(clamp_progress(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe("chapter_index", () => {
  it("returns the chapter that owns the progress value", () => {
    expect(chapter_index(0, 3)).toBe(0);
    expect(chapter_index(0.34, 3)).toBe(1);
    expect(chapter_index(0.67, 3)).toBe(2);
  });

  it("never overflows the last chapter", () => {
    expect(chapter_index(1, 3)).toBe(2);
    expect(chapter_index(0.999, 3)).toBe(2);
  });

  it("rejects an empty or invalid count", () => {
    expect(() => chapter_index(0.5, 0)).toThrow("Invalid chapter count: 0");
    expect(() => chapter_index(0.5, -2)).toThrow("Invalid chapter count: -2");
    expect(() => chapter_index(0.5, 1.5)).toThrow(
      "Invalid chapter count: 1.5",
    );
  });
});

describe("word_progress", () => {
  it("returns zero before the word starts", () => {
    expect(word_progress(0, 1, 4)).toBe(0);
  });

  it("returns one after the word ends", () => {
    expect(word_progress(1, 1, 4)).toBe(1);
  });

  it("interpolates inside the word slot", () => {
    expect(word_progress(0.375, 1, 4)).toBeCloseTo(0.5);
  });

  it("clamps out of range progress", () => {
    expect(word_progress(-1, 0, 4)).toBe(0);
    expect(word_progress(2, 3, 4)).toBe(1);
  });

  it("rejects invalid totals and indexes", () => {
    expect(() => word_progress(0.5, 0, 0)).toThrow("Invalid word count: 0");
    expect(() => word_progress(0.5, -1, 4)).toThrow("Invalid word index: -1");
    expect(() => word_progress(0.5, 4, 4)).toThrow("Invalid word index: 4");
  });
});

describe("compute_snap_target", () => {
  const positions = [0, 900, 1800, 2700, 3600, 4000];

  it("returns scroll_y unchanged for degenerate inputs", () => {
    expect(compute_snap_target(200, [], 900, 1)).toBe(200);
    expect(compute_snap_target(200, [0], 900, 1)).toBe(200);
    expect(compute_snap_target(200, positions, 0, 1)).toBe(200);
    expect(compute_snap_target(Number.NaN, positions, 900, 1)).toBeNaN();
  });

  it("clamps outside the first and last snap points", () => {
    expect(compute_snap_target(-20, positions, 900, -1)).toBe(0);
    expect(compute_snap_target(4200, positions, 900, 1)).toBe(4000);
  });

  it("returns the exact position when already on a snap point", () => {
    expect(compute_snap_target(900, positions, 900, 1)).toBe(900);
    expect(compute_snap_target(1800, positions, 900, -1)).toBe(1800);
  });

  it("snaps forward on downward scroll even on a single wheel tick", () => {
    expect(compute_snap_target(40, positions, 900, 1)).toBe(900);
    expect(compute_snap_target(120, positions, 900, 1)).toBe(900);
    expect(compute_snap_target(2, positions, 900, 1)).toBe(0);
  });

  it("snaps backward on upward scroll even on a single wheel tick", () => {
    expect(compute_snap_target(860, positions, 900, -1)).toBe(0);
    expect(compute_snap_target(780, positions, 900, -1)).toBe(0);
    expect(compute_snap_target(898, positions, 900, -1)).toBe(900);
  });

  it("scales commit threshold for shorter segments such as the contact footer", () => {
    expect(compute_snap_target(3620, positions, 900, 1)).toBe(4000);
    expect(compute_snap_target(3602, positions, 900, 1)).toBe(3600);
    expect(compute_snap_target(3980, positions, 900, -1)).toBe(3600);
  });

  it("leaves the middle of tall mobile sections free and snaps only near edges", () => {
    const mobile_positions = [0, 700, 2100];
    expect(compute_snap_target(1200, mobile_positions, 700, 1)).toBe(1200);
    expect(compute_snap_target(1900, mobile_positions, 700, 1)).toBe(2100);
    expect(compute_snap_target(900, mobile_positions, 700, -1)).toBe(700);
    expect(compute_snap_target(1400, mobile_positions, 700, -1)).toBe(1400);
  });

  it("picks the closest edge when direction is neutral", () => {
    expect(compute_snap_target(200, positions, 900, 0)).toBe(0);
    expect(compute_snap_target(700, positions, 900, 0)).toBe(900);
  });
});
