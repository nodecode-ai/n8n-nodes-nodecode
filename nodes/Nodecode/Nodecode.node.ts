import type {
	IDataObject,
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeConnectionTypes, NodeOperationError } from 'n8n-workflow';

export class Nodecode implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Nodecode Cyber v1',
		name: 'nodecode',
		icon: { light: 'file:nodecode.svg', dark: 'file:nodecode.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"]}}',
		description: 'Call Nodecode Cyber v1 (abliterated DeepSeek V4.1 Flash 1017, memory-only ZDR)',
		defaults: {
			name: 'Nodecode Cyber v1',
		},
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		usableAsTool: true,
		credentials: [
			{
				name: 'nodecodeApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Chat Completion',
						value: 'chatCompletion',
						description: 'Send a prompt to Nodecode Cyber v1 (/v1/chat/completions)',
						action: 'Create a chat completion',
					},
					{
						name: 'List Models',
						value: 'listModels',
						description: 'Fetch live models and pricing from /v1/models',
						action: 'List available models',
					},
				],
				default: 'chatCompletion',
			},
			{
				displayName: 'Model',
				name: 'model',
				type: 'string',
				default: 'nodecode-cyber-v1',
				required: true,
				displayOptions: {
					show: {
						operation: ['chatCompletion'],
					},
				},
				description: 'Model ID served by Nodecode (default: nodecode-cyber-v1)',
			},
			{
				displayName: 'Prompt',
				name: 'prompt',
				type: 'string',
				typeOptions: { rows: 5 },
				default: '',
				required: true,
				displayOptions: {
					show: {
						operation: ['chatCompletion'],
					},
				},
				description: 'User message sent to the model',
			},
			{
				displayName: 'Options',
				name: 'options',
				type: 'collection',
				placeholder: 'Add Option',
				default: {},
				displayOptions: {
					show: {
						operation: ['chatCompletion'],
					},
				},
				options: [
					{
						displayName: 'Max Tokens',
						name: 'maxTokens',
						type: 'number',
						typeOptions: { minValue: 1, maxValue: 131072 },
						default: 4096,
					},
					{
						displayName: 'System Prompt',
						name: 'systemPrompt',
						type: 'string',
						typeOptions: { rows: 3 },
						default: '',
						description: 'Optional system instruction prepended to messages',
					},
					{
						displayName: 'Temperature',
						name: 'temperature',
						type: 'number',
						typeOptions: { minValue: 0, maxValue: 2, numberPrecision: 2 },
						default: 0.7,
					},
				],
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];
		const credentials = await this.getCredentials('nodecodeApi');
		const baseUrl = String(credentials.baseUrl || 'https://api.nodecode.ai/v1').replace(/\/+$/, '');

		for (let i = 0; i < items.length; i++) {
			try {
				const operation = this.getNodeParameter('operation', i) as string;

				if (operation === 'listModels') {
					const response = (await this.helpers.httpRequestWithAuthentication.call(
						this,
						'nodecodeApi',
						{
							method: 'GET',
							url: `${baseUrl}/models`,
							json: true,
						},
					)) as IDataObject;
					returnData.push({ json: response, pairedItem: { item: i } });
					continue;
				}

				if (operation === 'chatCompletion') {
					const model = this.getNodeParameter('model', i) as string;
					const prompt = this.getNodeParameter('prompt', i) as string;
					const options = this.getNodeParameter('options', i) as IDataObject;
					const systemPrompt = String(options.systemPrompt ?? '');

					const messages: Array<{ role: string; content: string }> = [];
					if (systemPrompt.trim()) {
						messages.push({ role: 'system', content: systemPrompt });
					}
					messages.push({ role: 'user', content: prompt });

					const body: IDataObject = {
						model,
						messages,
					};
					if (options.temperature !== undefined) {
						body.temperature = options.temperature;
					}
					if (options.maxTokens !== undefined) {
						body.max_tokens = options.maxTokens;
					}

					const response = (await this.helpers.httpRequestWithAuthentication.call(
						this,
						'nodecodeApi',
						{
							method: 'POST',
							url: `${baseUrl}/chat/completions`,
							body,
							json: true,
						},
					)) as IDataObject;

					const choices = Array.isArray(response.choices) ? (response.choices as IDataObject[]) : [];
					const first = choices[0] as IDataObject | undefined;
					const message = (first?.message as IDataObject | undefined) ?? {};

					returnData.push({
						json: {
							content: message.content ?? null,
							model: response.model ?? model,
							usage: response.usage ?? null,
							finish_reason: first?.finish_reason ?? null,
							raw: response,
						},
						pairedItem: { item: i },
					});
					continue;
				}

				throw new NodeOperationError(this.getNode(), `Unsupported operation: ${operation}`, {
					itemIndex: i,
				});
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({
						json: { error: error instanceof Error ? error.message : String(error) },
						pairedItem: { item: i },
					});
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
