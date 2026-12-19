import test from 'node:test';
import assert from 'node:assert/strict';
import { STAGES, getStageInfo, getNextStage, getPreviousStage, getStageProgress } from './stages.ts';

test('STAGES contains all 6 defined methodology stages', () => {
  assert.equal(STAGES.length, 6);
  assert.equal(STAGES[0].id, 'discover');
  assert.equal(STAGES[1].id, 'clarify');
  assert.equal(STAGES[2].id, 'examine');
  assert.equal(STAGES[3].id, 'develop');
  assert.equal(STAGES[4].id, 'validate');
  assert.equal(STAGES[5].id, 'build');
});

test('getStageInfo returns correct stage details or fallback', () => {
  const clarify = getStageInfo('clarify');
  assert.equal(clarify.number, 2);
  assert.equal(clarify.name, 'Clarify');

  // Unknown stage falls back to discover
  // @ts-expect-error testing invalid stage input
  const fallback = getStageInfo('unknown');
  assert.equal(fallback.id, 'discover');
});

test('stage navigation transitions correctly', () => {
  assert.equal(getNextStage('discover'), 'clarify');
  assert.equal(getNextStage('build'), null);

  assert.equal(getPreviousStage('build'), 'validate');
  assert.equal(getPreviousStage('discover'), null);
});

test('getStageProgress calculates percentage', () => {
  assert.equal(getStageProgress('discover'), 17);
  assert.equal(getStageProgress('clarify'), 33);
  assert.equal(getStageProgress('build'), 100);
});
