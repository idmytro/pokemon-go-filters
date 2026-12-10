import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildQuery } from '../src/lib/filters.ts';

test('buildQuery', () => {
	assert.equal(buildQuery([]), '');
	assert.equal(buildQuery(['3*', '4*']), '4*,3*');
	assert.equal(buildQuery(['!traded', 'shiny', '4*', '!favorite']), '4*&shiny&!favorite&!traded');
});
