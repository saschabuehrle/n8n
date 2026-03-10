import type { INodeUi } from '@/Interface';
import type { INodeParameters } from 'n8n-workflow';
// eslint-disable-next-line import-x/extensions
import { useAIGatewayStore } from './aiGateway.store';

const LLM_CHAT_NODE_PREFIX = '@n8n/n8n-nodes-langchain.lmChat';

/**
 * Returns true if the node type is one of the LLM chat model nodes
 * that should be prepopulated with AI Gateway defaults.
 */
export function isLlmChatNode(nodeType: string): boolean {
	return nodeType.startsWith(LLM_CHAT_NODE_PREFIX);
}

/**
 * Apply AI Gateway default model and credential to a newly-created LLM node.
 * Only mutates when the node's model parameter is empty / at default.
 */
export function applyAIGatewayDefaultsToLlmNode(node: INodeUi): void {
	const store = useAIGatewayStore();
	store.initialize();

	if (!store.selectedModel) return;

	const mapping = store.getProviderNodeMapping();

	if (node.type !== mapping.nodeType) return;

	const currentModel = node.parameters?.model as string | undefined;
	if (currentModel && currentModel !== '') return;

	node.parameters = {
		...node.parameters,
		model: store.selectedModel,
	};

	node.credentials = {
		...node.credentials,
		[mapping.credentialType]: {
			id: 'n8nAiGateway',
			name: 'N8n AI Gateway',
		},
	};
}

/**
 * Returns the node type + parameters for creating an LLM node
 * that matches the current AI Gateway selection.
 */
export function getGatewayLlmNodeData(): {
	type: string;
	parameters: INodeParameters;
	credentials: Record<string, { id: string | null; name: string }>;
} | null {
	const store = useAIGatewayStore();
	store.initialize();

	if (!store.selectedModel) return null;

	const mapping = store.getProviderNodeMapping();

	return {
		type: mapping.nodeType,
		parameters: {
			model: store.selectedModel,
		},
		credentials: {
			[mapping.credentialType]: {
				id: 'n8nAiGateway',
				name: 'N8n AI Gateway',
			},
		},
	};
}
