import { beforeEach, describe, expect, it, vi } from 'vitest';
import { coverRect, MAX_SIZE, MIN_SIZE, Scene } from '../src/scene';

const stage = { w: 1600, h: 900 };

describe('Scene', () => {
  const changed = vi.fn();
  let scene: Scene;

  beforeEach(() => {
    changed.mockClear();
    scene = new Scene(changed);
  });

  const order = () => scene.covers.map((cover) => cover.album);

  it('puts the first cover on the person, then one to each side', () => {
    const [a, b, c] = ['a', 'b', 'c'].map((album) => scene.add(album, stage));
    expect(a.x).toBe(0.5);
    expect(b.x).toBeGreaterThan(0.7);
    expect(c.x).toBeLessThan(0.3);
    expect(changed).toHaveBeenCalledTimes(3);
  });

  it('lines covers up vertically on a portrait stage', () => {
    scene.add('a', { w: 400, h: 800 });
    const second = scene.add('b', { w: 400, h: 800 });
    expect(second.y).toBeGreaterThan(0.7);
    expect(second.x).toBeCloseTo(0.46);
  });

  it('allows the same album more than once', () => {
    const [a, b] = [scene.add('a', stage), scene.add('a', stage)];
    scene.remove(a.id);
    expect(scene.covers).toEqual([b]);
  });

  it('reorders one step at a time and stops at both ends', () => {
    const a = scene.add('a', stage);
    scene.add('b', stage);
    scene.add('c', stage);
    scene.reorder(a.id, 1);
    expect(order()).toEqual(['b', 'a', 'c']);
    scene.reorder(a.id, 1);
    scene.reorder(a.id, 1);
    expect(order()).toEqual(['b', 'c', 'a']);
    scene.reorder(scene.covers[0].id, -1);
    expect(order()).toEqual(['b', 'c', 'a']);
  });

  it('keeps covers reachable and within the size limits', () => {
    const { id } = scene.add('a', stage);
    scene.move(id, { x: 3, y: -2 });
    expect(scene.get(id)).toMatchObject({ x: 1, y: 0 });
    scene.resize(id, 99);
    expect(scene.get(id)!.size).toBe(MAX_SIZE);
    scene.resize(id, 0);
    expect(scene.get(id)!.size).toBe(MIN_SIZE);
  });
});

it('coverRect is square in pixels, whatever the shape of the stage', () => {
  const rect = coverRect({ x: 0.5, y: 0.5, size: 0.5 }, stage);
  expect(rect.w * stage.w).toBeCloseTo(450);
  expect(rect.h * stage.h).toBeCloseTo(450);
  expect(rect.x + rect.w / 2).toBeCloseTo(0.5);
});
