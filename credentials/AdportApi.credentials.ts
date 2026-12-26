import type {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
	Icon,
} from 'n8n-workflow';

export class AdportApi implements ICredentialType {
	name = 'adportApi';
	displayName = 'Adport API';
	icon: Icon = { light: 'file:../icons/adport.svg', dark: 'file:../icons/adport.dark.svg' };
	documentationUrl = 'https://github.com/ynnickw/n8n-nodes-adport#credentials';
	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			required: true,
			default: '',
			description: 'Use a read-only Adport project key with tools:read access',
		},
	];
	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: { headers: { Authorization: '=Bearer {{$credentials.apiKey}}' } },
	};
	test: ICredentialTestRequest = {
		request: { baseURL: 'https://app.adport.dev/api/v1', url: '/accounts', method: 'GET' },
	};
}
