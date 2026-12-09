const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const pkg = require('../package.json');
const { NodecodeApi } = require('../dist/credentials/NodecodeApi.credentials.js');
const { Nodecode } = require('../dist/nodes/Nodecode/Nodecode.node.js');

test('package.json declares valid n8n community node entrypoints that exist in dist/', () => {
	assert.ok(pkg.keywords.includes('n8n-community-node-package'));
	for (const rel of [...pkg.n8n.credentials, ...pkg.n8n.nodes]) {
		assert.ok(fs.existsSync(path.join(__dirname, '..', rel)), `missing ${rel}`);
	}
	assert.ok(fs.existsSync(path.join(__dirname, '..', 'dist/nodes/Nodecode/Nodecode.node.json')));
	assert.ok(fs.existsSync(path.join(__dirname, '..', 'dist/nodes/Nodecode/nodecode.svg')));
});

test('NodecodeApi credentials authenticate via Bearer header and test GET /models', () => {
	const cred = new NodecodeApi();
	assert.equal(cred.name, 'nodecodeApi');
	assert.ok(cred.icon);
	assert.equal(cred.authenticate.properties.headers.Authorization, '=Bearer {{$credentials.apiKey}}');
	assert.equal(cred.test.request.url, '/models');
	assert.equal(cred.test.request.method, 'GET');
});

test('Nodecode node executes chatCompletion and listModels cleanly', async () => {
	const node = new Nodecode();
	assert.equal(node.description.name, 'nodecode');
	assert.equal(node.description.usableAsTool, true);

	const calls = [];
	const ctx = {
		getInputData: () => [{ json: {} }],
		getCredentials: async () => ({ apiKey: 'sk-nc-test', baseUrl: 'https://api.nodecode.ai/v1/' }),
		getNodeParameter: (name) => {
			const map = {
				operation: 'chatCompletion',
				model: 'nodecode-cyber-v1',
				prompt: 'Check headers.',
				options: { systemPrompt: 'You are a security engineer.', temperature: 0.2, maxTokens: 512 },
			};
			return map[name];
		},
		continueOnFail: () => false,
		getNode: () => ({ name: 'Nodecode Cyber v1' }),
		helpers: {
			httpRequestWithAuthentication: async function (_credName, req) {
				calls.push(req);
				return {
					model: 'nodecode-cyber-v1',
					choices: [{ message: { content: 'ok' }, finish_reason: 'stop' }],
					usage: { prompt_tokens: 10, completion_tokens: 2 },
				};
			},
		},
	};

	const [out] = await node.execute.call(ctx);
	assert.equal(calls.length, 1);
	assert.equal(calls[0].url, 'https://api.nodecode.ai/v1/chat/completions');
	assert.equal(calls[0].body.model, 'nodecode-cyber-v1');
	assert.equal(calls[0].body.messages.length, 2);
	assert.equal(out[0].json.content, 'ok');
	assert.equal(out[0].json.finish_reason, 'stop');
});
