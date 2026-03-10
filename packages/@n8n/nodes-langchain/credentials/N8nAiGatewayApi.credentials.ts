import type { ICredentialType, INodeProperties } from 'n8n-workflow';

export class N8nAiGatewayApi implements ICredentialType {
	name = 'n8nAiGatewayApi';

	displayName = 'N8n AI Gateway';

	properties: INodeProperties[] = [];

	documentationUrl = 'https://docs.n8n.io/ai-gateway/'; // TODO: Add documentation
}
