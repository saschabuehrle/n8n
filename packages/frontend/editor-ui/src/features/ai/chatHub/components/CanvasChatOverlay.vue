<script lang="ts" setup>
import { computed, ref, useTemplateRef, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useChatPanelStore } from '@/features/ai/assistant/chatPanel.store';
import { useWorkflowsStore } from '@/app/stores/workflows.store';
import { usePopOutWindow } from '@/features/execution/logs/composables/usePopOutWindow';
import CanvasChatFloatingWindow from './CanvasChatFloatingWindow.vue';

const route = useRoute();
const chatPanelStore = useChatPanelStore();
const workflowsStore = useWorkflowsStore();

const canvasChatFloatingWindowRef = ref<InstanceType<typeof CanvasChatFloatingWindow>>();

const popOutContainer = useTemplateRef<HTMLElement>('popOutContainer');
const popOutContent = useTemplateRef<HTMLElement>('popOutContent');

const isChatHubMode = computed(() => chatPanelStore.isChatHubModeActive);
const isPoppedOut = computed(() => chatPanelStore.isPoppedOut);
const isVisible = computed(() => isChatHubMode.value && chatPanelStore.isOpen);

const popOutWindowTitle = computed(() => `Chat - ${workflowsStore.workflowName || 'Workflow'}`);
const shouldPopOut = computed(() => isPoppedOut.value && isChatHubMode.value);

usePopOutWindow({
	title: popOutWindowTitle,
	initialWidth: 560,
	initialHeight: 700,
	container: popOutContainer,
	content: popOutContent,
	shouldPopOut,
	onRequestClose: () => {
		chatPanelStore.close();
	},
});

// Close the pop-out window when navigating away from the canvas (e.g. Executions tab).
// The overlay stays mounted inside WorkflowLayout, but the pop-out window's DOM
// references become stale when the canvas view unmounts.
watch(
	() => route.meta.nodeView,
	(isNodeView) => {
		if (!isNodeView && isPoppedOut.value) {
			chatPanelStore.close();
		}
	},
);

function onClose() {
	chatPanelStore.close();
}

function onPopOut() {
	chatPanelStore.popOut();
}

function focusInput() {
	canvasChatFloatingWindowRef.value?.focusInput();
}

defineExpose({ focusInput });
</script>

<template>
	<div ref="popOutContainer" :class="$style.popOutContainer">
		<div ref="popOutContent" :class="[$style.popOutContent, { [$style.poppedOut]: isPoppedOut }]">
			<CanvasChatFloatingWindow
				v-if="isVisible"
				ref="canvasChatFloatingWindowRef"
				@close="onClose"
				@pop-out="onPopOut"
			/>
		</div>
	</div>
</template>

<style lang="scss" module>
.popOutContainer {
	height: 100%;
}

.popOutContent {
	height: 100%;

	&.poppedOut {
		height: 100vh;
	}
}
</style>
