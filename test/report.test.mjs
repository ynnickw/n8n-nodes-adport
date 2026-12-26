import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Adport } from '../dist/nodes/Adport/Adport.node.js';
import { AdportApi } from '../dist/credentials/AdportApi.credentials.js';

const node = new Adport();
const credential = new AdportApi();
function run(periods, request, keep = false) {
	return node.execute.call({
		getNode: () => ({ name: 'Adport', type: 'adport', typeVersion: 1 }),
		getInputData: () => periods.map(() => ({ json: {} })),
		getNodeParameter: (key, i) => periods[i],
		continueOnFail: () => keep,
		helpers: { httpRequestWithAuthentication: request },
	});
}
test('Existing workflows use the same credential and preserve input order', async () => {
	assert.equal(credential.name, 'adportApi');
	assert.equal(node.description.credentials[0].name, credential.name);
	assert.equal(credential.test.request.url, '/accounts');
	const periods = ['yesterday', 'today', 'last_7_days'];
	const [results] = await run(periods, async (name, opts) => {
		assert.equal(name, credential.name);
		assert.equal(opts.method, 'POST');
		assert.equal(opts.url, 'https://app.adport.dev/api/v1/tools/report');
		assert.equal(opts.disableFollowRedirect, true);
		assert.deepEqual(opts.body.metrics, ['spend', 'conversions', 'conversion_value', 'roas']);
		return { period: opts.body.date_range, summary: { complete: false }, warnings: ['partial'] };
	});
	assert.deepEqual(
		results.map((r) => r.json.period),
		periods,
	);
	assert.deepEqual(
		results.map((r) => r.pairedItem.item),
		[0, 1, 2],
	);
	assert.equal(results[0].json.summary.complete, false);
});
test('Invalid periods never leave the node', async () => {
	let calls = 0;
	await assert.rejects(
		run(['bad'], async () => {
			calls++;
		}),
		/supported reporting period/,
	);
	assert.equal(calls, 0);
});
test('Continue on fail keeps subsequent reports without leaking error details', async () => {
	const [rows] = await run(
		['today', 'yesterday'],
		async (_, opts) => {
			if (opts.body.date_range === 'today') throw Error('private');
			return { ok: true };
		},
		true,
	);
	assert.ok(rows[0].json.error);
	assert.doesNotMatch(rows[0].json.error, /private/);
	assert.equal(rows[1].json.ok, true);
});
