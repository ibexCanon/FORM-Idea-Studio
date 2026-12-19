import test from 'node:test';
import assert from 'node:assert/strict';
import { searchGuide, calculateGuideProgressSummary } from './guideStorage.ts';
import { GUIDE_MODULES, GUIDE_REFERENCE_TOPICS, getGuideModuleById, getGuideReferenceTopicById } from '../data/guideContent.ts';

test('GUIDE_MODULES contains all 6 methodology stages in sequence', () => {
  assert.equal(GUIDE_MODULES.length, 6);
  assert.equal(GUIDE_MODULES[0].id, 'discover');
  assert.equal(GUIDE_MODULES[1].id, 'clarify');
  assert.equal(GUIDE_MODULES[2].id, 'examine');
  assert.equal(GUIDE_MODULES[3].id, 'develop');
  assert.equal(GUIDE_MODULES[4].id, 'validate');
  assert.equal(GUIDE_MODULES[5].id, 'build');

  for (const m of GUIDE_MODULES) {
    assert.ok(m.purpose.length > 20, `Module ${m.id} should have substantive purpose`);
    assert.ok(m.questionsToConsider.length >= 3, `Module ${m.id} should have questions`);
    assert.ok(m.workedExample.title.length > 5, `Module ${m.id} should have worked example`);
    assert.ok(m.interactiveExercise.checklist.length >= 3, `Module ${m.id} should have checklist`);
    assert.ok(m.commonPitfalls.length >= 2, `Module ${m.id} should have common pitfalls`);
  }
});

test('GUIDE_REFERENCE_TOPICS contains all required cross-stage subjects', () => {
  assert.ok(GUIDE_REFERENCE_TOPICS.length >= 7);
  const ids = GUIDE_REFERENCE_TOPICS.map(t => t.id);
  assert.ok(ids.includes('understanding-assumptions'));
  assert.ok(ids.includes('evaluating-evidence'));
  assert.ok(ids.includes('making-revisiting-decisions'));
  assert.ok(ids.includes('working-with-form-ai'));
  assert.ok(ids.includes('understanding-readiness'));
  assert.ok(ids.includes('creating-useful-roadmap'));
  assert.ok(ids.includes('when-to-revisit-stages'));
});

test('getGuideModuleById and getGuideReferenceTopicById return valid items', () => {
  const examine = getGuideModuleById('examine');
  assert.ok(examine);
  assert.equal(examine?.number, 3);

  const topic = getGuideReferenceTopicById('understanding-assumptions');
  assert.ok(topic);
  assert.equal(topic?.category, 'evaluation');
});

test('searchGuide finds relevant modules and topics with case-insensitivity', () => {
  const assumptionResults = searchGuide('assumption');
  assert.ok(assumptionResults.length >= 2, 'Should find multiple matches for assumption');
  assert.ok(assumptionResults.some(r => r.id === 'understanding-assumptions'));
  assert.ok(assumptionResults.some(r => r.id === 'examine'));

  const roadmapResults = searchGuide('ROADMAP');
  assert.ok(roadmapResults.some(r => r.id === 'build'));
  assert.ok(roadmapResults.some(r => r.id === 'creating-useful-roadmap'));

  const emptyResults = searchGuide('');
  assert.equal(emptyResults.length, 0);

  const nonsenseResults = searchGuide('xyznonexistentterm12345');
  assert.equal(nonsenseResults.length, 0);
});

test('calculateGuideProgressSummary calculates accurate percentages', () => {
  const emptyProgress = {
    userId: 'test_user',
    completedTopics: [],
    checklists: {},
    exerciseNotes: {},
    updatedAt: new Date().toISOString()
  };
  const summary0 = calculateGuideProgressSummary(emptyProgress);
  assert.equal(summary0.percentage, 0);
  assert.ok(summary0.totalChecklistItems > 0);

  // Mark 4 checklists and 2 topics
  const partialProgress = {
    ...emptyProgress,
    completedTopics: ['discover', 'clarify'],
    checklists: { 'disc-chk-1': true, 'disc-chk-2': true, 'clar-chk-1': true, 'clar-chk-2': true }
  };
  const summaryPartial = calculateGuideProgressSummary(partialProgress);
  assert.ok(summaryPartial.percentage > 0 && summaryPartial.percentage < 100);
  assert.equal(summaryPartial.completedChecklistCount, 4);
  assert.equal(summaryPartial.completedTopicsCount, 2);
});
