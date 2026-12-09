import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	Icon,
	INodeProperties,
} from 'n8n-workflow';

export class NodecodeApi implements ICredentialType {
	name = 'nodecodeApi';

	displayName = 'Nodecode API';

	icon: Icon = { light: 'file:../nodes/Nodecode/nodecode.svg', dark: 'file:../nodes/Nodecode/nodecode.dark.svg' };

	documentationUrl = 'https://nodecode.ai/docs/cyber';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			placeholder: 'sk-nc-...',
			description: 'Your Nodecode API key from https://nodecode.ai/account/keys',
		},
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'https://api.nodecode.ai/v1',
			required: true,
			description: 'OpenAI-compatible Nodecode API base URL',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/models',
			method: 'GET',
		},
	};
}
