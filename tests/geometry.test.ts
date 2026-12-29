import { describe, expect, it } from 'vitest';
import { cameraToStage, stageToCamera, visibleFraction } from '../src/geometry';

describe('visibleFraction', () => {
  it('shows the whole frame when the aspect ratios match', () => {
    expect(visibleFraction({ w: 1600, h: 900 }, { w: 1280, h: 720 })).toEqual({ w: 1, h: 1 });
  });

  it('crops top and bottom on a wider stage, and the sides on a taller one', () => {
    const camera = { w: 1600, h: 900 };
    expect(visibleFraction({ w: 3200, h: 900 }, camera)).toEqual({ w: 1, h: 0.5 });
    expect(visibleFraction({ w: 800, h: 900 }, camera)).toEqual({ w: 0.5, h: 1 });
  });
});

describe('camera and stage space', () => {
  const visible = { w: 0.5, h: 1 };

  it('mirrors horizontally but not vertically', () => {
    const p = cameraToStage({ x: 0.4, y: 0.2 }, visible);
    expect(p.x).toBeCloseTo(0.7);
    expect(p.y).toBeCloseTo(0.2);
  });

  it('round-trips', () => {
    const p = stageToCamera(cameraToStage({ x: 0.31, y: 0.77 }, visible), visible);
    expect(p.x).toBeCloseTo(0.31);
    expect(p.y).toBeCloseTo(0.77);
  });
});
