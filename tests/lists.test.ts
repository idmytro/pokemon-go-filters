import assert from 'node:assert/strict';
import { test } from 'node:test';
import { isData, toQuery } from '../src/lib/lists.ts';

test('toQuery', () => {
	assert.equal(toQuery(''), '');
	assert.equal(toQuery('7, 1\n150 - 151; 7 #25'), '1,7,25,150-151');
	assert.equal(toQuery('abc - , 3-'), '');
});

test('isData', () => {
	assert.ok(isData({ accounts: [] }));
	assert.ok(isData({ accounts: [{ id: 'a', name: 'b', lists: [{ id: 'c', name: 'd', numbers: '' }] }] }));
	assert.ok(!isData(null));
	assert.ok(!isData({ accounts: [{ id: 'a', name: 'b', lists: [{ id: 'c' }] }] }));
});
