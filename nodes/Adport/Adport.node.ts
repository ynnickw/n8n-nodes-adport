import { NodeConnectionTypes, NodeApiError, NodeOperationError } from 'n8n-workflow';
import type {
	IExecuteFunctions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
} from 'n8n-workflow';

export class Adport implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Adport',
		name: 'adport',
		icon: { light: 'file:../../icons/adport.svg', dark: 'file:../../icons/adport.dark.svg' },
		subtitle: '={{$parameter["operation"]}}',
		group: ['transform'],
		version: 1,
		description: 'Get advertising spend and returns by account and currency',
		defaults: { name: 'Adport' },
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'adportApi', required: true }],
		properties: [
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				options: [
					{
						name: 'Get Report',
						value: 'getReport',
						action: 'Get an advertising performance report',
					},
				],
				default: 'getReport',
			},
			{
				displayName: 'Period',
				required: true,
				name: 'period',
				type: 'options',
				options: [
					{ name: 'Today', value: 'today' },
					{ name: 'Yesterday', value: 'yesterday' },
					{ name: 'Last 7 Days', value: 'last_7_days' },
				],
				default: 'yesterday',
				description: 'Date range for the account performance report',
			},
		],
		usableAsTool: true,
	};
	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const inputs = this.getInputData();
		const results: INodeExecutionData[] = [];
		for (let i = 0; i < inputs.length; i++) {
			const pairedItem = { item: i };
			try {
				const period = this.getNodeParameter('period', i) as string;
				if (!['today', 'yesterday', 'last_7_days'].includes(period))
					throw new NodeOperationError(this.getNode(), 'Choose a supported reporting period', {
						itemIndex: i,
					});
				const json = await this.helpers.httpRequestWithAuthentication.call(this, 'adportApi', {
					method: 'POST',
					url: 'https://app.adport.dev/api/v1/tools/report',
					json: true,
					disableFollowRedirect: true,
					body: {
						date_range: period,
						level: 'account',
						limit: 1000,
						metrics: ['spend', 'conversions', 'conversion_value', 'roas'],
					},
				});
				results.push({ json, pairedItem });
			} catch (error) {
				if (this.continueOnFail()) {
					results.push({
						json: { error: 'Could not load the Adport report. Check the period and project key.' },
						pairedItem,
					});
					continue;
				}
				if (error instanceof NodeOperationError)
					throw new NodeOperationError(this.getNode(), error.message, { itemIndex: i });
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}
		return [results];
	}
}
