import { describe, expect, it } from 'vitest';
import { getStoryAllowedTools, parseRollCheckResult } from '../pages/storyAgent';

describe('parseRollCheckResult', () => {
  it('parses a success result', () => {
    const text = [
      '判定行动：撬开地窖的铜锁',
      '判定结果：【成功】（成功概率 65%，骰值 23）',
      '请按成功方向继续叙事：行动达成、进展、收获，或化解阻碍后向前推进。',
    ].join('\n');

    expect(parseRollCheckResult(text)).toEqual({
      outcome: '成功',
      probability: 65,
      roll: 23,
      action: '撬开地窖的铜锁',
    });
  });

  it('parses a failure result', () => {
    const text = [
      '判定行动：偷袭守卫',
      '判定结果：【失败】（成功概率 30%，骰值 78）',
      '请按失败方向继续叙事：行动受挫、付出代价、遭遇阻碍或出现反转。',
    ].join('\n');

    expect(parseRollCheckResult(text)).toEqual({
      outcome: '失败',
      probability: 30,
      roll: 78,
      action: '偷袭守卫',
    });
  });

  it('parses boundary values', () => {
    expect(parseRollCheckResult('判定结果：【失败】（成功概率 100%，骰值 100）').outcome).toBe('失败');
    expect(parseRollCheckResult('判定结果：【失败】（成功概率 0%，骰值 0）').outcome).toBe('失败');
    const parsed = parseRollCheckResult('判定结果：【成功】（成功概率 0%，骰值 0）');
    expect(parsed.probability).toBe(0);
    expect(parsed.roll).toBe(0);
  });

  it('returns nulls for empty text', () => {
    expect(parseRollCheckResult('')).toEqual({
      outcome: null,
      probability: null,
      roll: null,
      action: null,
    });
  });

  it('returns nulls when the text cannot be parsed', () => {
    expect(parseRollCheckResult('工具执行失败：网络异常')).toEqual({
      outcome: null,
      probability: null,
      roll: null,
      action: null,
    });
  });

  it('degrades partially when only some fields are present', () => {
    const parsed = parseRollCheckResult('判定结果：【成功】（成功概率 65%）');
    expect(parsed.outcome).toBe('成功');
    expect(parsed.probability).toBe(65);
    expect(parsed.roll).toBeNull();
    expect(parsed.action).toBeNull();
  });
});

describe('getStoryAllowedTools', () => {
  it('returns no tools when both switches are off', () => {
    expect(getStoryAllowedTools({ dynamicRoleLoadingEnabled: false, diceEnabled: false })).toEqual([]);
  });

  it('returns only role_play when dynamic loading is on', () => {
    expect(getStoryAllowedTools({ dynamicRoleLoadingEnabled: true, diceEnabled: false })).toEqual(['role_play']);
  });

  it('returns only roll_check when dice is on', () => {
    expect(getStoryAllowedTools({ dynamicRoleLoadingEnabled: false, diceEnabled: true })).toEqual(['roll_check']);
  });

  it('returns both tools when both switches are on', () => {
    expect(getStoryAllowedTools({ dynamicRoleLoadingEnabled: true, diceEnabled: true })).toEqual([
      'role_play',
      'roll_check',
    ]);
  });

  it('treats a missing diceEnabled as off', () => {
    expect(getStoryAllowedTools({ dynamicRoleLoadingEnabled: true })).toEqual(['role_play']);
  });
});
