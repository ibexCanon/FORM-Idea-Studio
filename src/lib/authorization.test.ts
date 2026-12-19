import test from 'node:test';
import assert from 'node:assert/strict';
import { db } from '../../server/db.ts';

test('Security & Tenant Isolation: Child entity operations must enforce projectId match', () => {
  // Test project 1
  const user1 = db.createUser(`test_user_${Date.now()}@example.com`, 'password123', 'Test User 1');
  const proj1 = db.createProject(user1.id, { title: 'Project 1', description: 'Desc 1' });
  const proj2 = db.createProject(user1.id, { title: 'Project 2', description: 'Desc 2' });

  // Add decision to proj1
  const dec1 = db.addDecision(proj1.id, {
    projectId: proj1.id,
    statement: 'Initial Decision 1',
    rationale: 'Rationale 1',
    status: 'proposed',
    alternativesConsidered: []
  });

  // Attempt to update dec1 using wrong projectId (proj2.id) -> MUST FAIL (return null)
  const attackerUpdate = db.updateDecision(proj2.id, dec1.id, { statement: 'Tampered Statement' });
  assert.equal(attackerUpdate, null, 'Updating decision with wrong projectId must be rejected');

  // Updating decision with correct projectId -> MUST SUCCEED
  const legitimateUpdate = db.updateDecision(proj1.id, dec1.id, { statement: 'Updated Statement' });
  assert.notEqual(legitimateUpdate, null);
  assert.equal(legitimateUpdate?.statement, 'Updated Statement');

  // Add assumption to proj1
  const asm1 = db.addAssumption(proj1.id, {
    projectId: proj1.id,
    statement: 'Assumption 1',
    importance: 'critical',
    status: 'untested',
    verificationMethod: 'Test'
  });

  // Attempt to delete asm1 using wrong projectId -> MUST FAIL (return false)
  const attackerDeleteAsm = db.deleteAssumption(proj2.id, asm1.id);
  assert.equal(attackerDeleteAsm, false, 'Deleting assumption with wrong projectId must be rejected');

  // Add task to proj1
  const tsk1 = db.addTask(proj1.id, {
    projectId: proj1.id,
    title: 'Task 1',
    description: 'Desc',
    priority: 'high',
    status: 'not_started',
    isAiRecommended: false,
    isUserApproved: true
  });

  // Attempt to delete tsk1 with wrong projectId -> MUST FAIL
  const attackerDeleteTask = db.deleteTask(proj2.id, tsk1.id);
  assert.equal(attackerDeleteTask, false, 'Deleting task with wrong projectId must be rejected');

  // Attempt to delete demo project -> MUST BE PROTECTED
  const deleteDemoResult = db.deleteProject('proj_solaris_01', 'user_demo_001');
  assert.equal(deleteDemoResult, false, 'Demo project must be protected from deletion');
});

test('Security & Privacy: Password hashes and salts are never returned in public user objects', () => {
  const email = `safe_user_${Date.now()}@example.com`;
  const user = db.createUser(email, 'securePass!45', 'Safe User');
  
  assert.equal((user as any).passwordHash, undefined);
  assert.equal((user as any).salt, undefined);

  const verified = db.verifyUser(email, 'securePass!45');
  assert.notEqual(verified, null);
  assert.equal((verified as any)?.passwordHash, undefined);
  assert.equal((verified as any)?.salt, undefined);
});
