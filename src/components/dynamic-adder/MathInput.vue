<script setup lang="ts">
  import { evaluateExpression } from '@/utils/MathMagic';
  import {
    activateMathInputKeypad,
    getMathInputContentElement,
    isMathInputKeypadActive,
    releaseMathInputKeypad,
    scheduleMathInputKeypadClose,
  } from '@/components/dynamic-adder/mathInputViewport';
  import { computed, nextTick, onUnmounted, ref, watch } from 'vue';
  import { useI18n } from 'vue-i18n';

  const { t } = useI18n();

  const props = defineProps<{
    class?: string;
    name?: string;
    placeholder?: string;
  }>();

  const modelValue = defineModel<string | null>({ required: true });

  const isFocused = ref(false);
  const inputValue = ref(modelValue.value ?? '');
  const inputElement = ref<HTMLInputElement | null>(null);
  const keypadOwnerId = Symbol();
  const keypadViewportStyle = ref<Record<string, string>>({
    '--keypad-left': '0px',
    '--keypad-bottom': '0px',
    '--keypad-scale': '1',
  });
  const acceptedKeys = [
    '7', '8', '9', '(', ')',
    '4', '5', '6', '+', '-',
    '1', '2', '3', '*', '/',
    '0', '.', '%', '^',
  ];

  function isViewportZoomed() {
    return (window.visualViewport?.scale ?? 1) > 1;
  }

  watch(
    modelValue,
    (value) => {
      inputValue.value = value ?? '';
    },
    { immediate: true },
  );

  function updateKeypadViewport() {
    const viewport = window.visualViewport;
    const viewportZoomed = isViewportZoomed();

    keypadViewportStyle.value = {
      '--keypad-left': `${viewport?.offsetLeft ?? 0}px`,
      '--keypad-bottom': `${window.innerHeight - (viewport?.offsetTop ?? 0) - (viewport?.height ?? window.innerHeight)}px`,
      '--keypad-scale': `${1 / (viewport?.scale ?? 1)}`,
    };

    if (viewportZoomed) {
      return;
    }

    updateContentHeight();
  }

  function updateContentHeight() {
    const contentElement = getMathInputContentElement();
    if (!contentElement || isViewportZoomed()) {
      return;
    }

    const viewportHeight = window.visualViewport?.height ?? window.innerHeight;
    const keypadHeight = document.querySelector<HTMLElement>('.keypad')?.getBoundingClientRect().height ?? 0;
    contentElement.style.height = `${Math.max(0, viewportHeight - keypadHeight)}px`;
  }

  function removeViewportListeners() {
    window.visualViewport?.removeEventListener('resize', updateKeypadViewport);
    window.visualViewport?.removeEventListener('scroll', updateKeypadViewport);
    window.removeEventListener('resize', updateKeypadViewport);
  }

  watch(
    isFocused,
    (focused) => {
      if (focused) {
        activateMathInputKeypad(keypadOwnerId, inputElement.value);
        updateKeypadViewport();
        window.visualViewport?.addEventListener('resize', updateKeypadViewport);
        window.visualViewport?.addEventListener('scroll', updateKeypadViewport);
        window.addEventListener('resize', updateKeypadViewport);
        if (isMathInputKeypadActive(keypadOwnerId)) {
          inputElement.value?.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
        }
      } else {
        removeViewportListeners();
      }
    },
    { flush: 'post' },
  );

  onUnmounted(() => {
    removeViewportListeners();
    releaseMathInputKeypad(keypadOwnerId);
  });

  function onFocus() {
    isFocused.value = true;
  }

  function onBlur() {
    isFocused.value = false;
    scheduleMathInputKeypadClose(keypadOwnerId);
  }

  function insertCharacter(character: string) {
    const input = inputElement.value;
    inputValue.value = `${inputValue.value}${character}`;
    modelValue.value = inputValue.value;
    nextTick(() => {
      input?.focus();
    });
  }

  function backspace() {
    const input = inputElement.value;
    inputValue.value = inputValue.value.slice(0, -1);
    modelValue.value = inputValue.value;
    nextTick(() => {
      input?.focus();
    });
  }

  function clearInput() {
    inputValue.value = '';
    modelValue.value = '';
    nextTick(() => {
      inputElement.value?.focus();
    });
  }

  function finishInput() {
    inputElement.value?.blur();
  }

  const displayValue = computed(() => {
    const expression = inputValue.value ?? '';

    if (!expression) {
      return '';
    }

    try {
      return evaluateExpression(expression);
    } catch {
      return expression;
    }
  });

  function onKeydown(event: KeyboardEvent) {
    if (acceptedKeys.includes(event.key)) {
      event.preventDefault();
      insertCharacter(event.key);
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      backspace();
    } else if (event.key === 'Enter') {
      event.preventDefault();
      finishInput();
    }
  }

  function focusNextInput() {
    const focusableElements = Array.from(
      document.querySelectorAll<HTMLElement>(
        'input, select, textarea, [tabindex]:not([tabindex="-1"])'
      )
    ).filter(el => !el.hasAttribute('disabled') && el.offsetParent !== null);

    const currentIndex = focusableElements.indexOf(
      document.activeElement as HTMLElement
    );

    focusableElements[currentIndex + 1]?.focus();
  }
</script>

<template>
  <input
    ref="inputElement"
    type="text"
    readonly
    :class="props.class"
    :name="props.name"
    :placeholder="placeholder"
    :value="displayValue"
    @focus="onFocus"
    @blur="onBlur"
    @keydown="onKeydown"
  />
  <Teleport to="body">
    <div
      v-if="isFocused"
      class="keypad"
      :style="keypadViewportStyle"
      role="group"
      aria-label="Calculator keypad"
    >
      <div class="keypad-display" aria-live="polite">
        <div class="preview">
          <span class="display-value">{{ displayValue }}</span>
        </div>
        <hr class="keypad-divider" />
        <div class="expression">
          <span class="display-value">{{ inputValue }}</span>
        </div>
      </div>
      <div class="keys">
        <button
          v-for="key in acceptedKeys"
          :key="key"
          type="button"
          @pointerdown.prevent
          @click="insertCharacter(key)"
        >
          {{ key }}
        </button>
        <button type="button" class="utility" aria-label="Backspace" @pointerdown.prevent @click="backspace">⌫</button>
        <button type="button" class="utility clear" @pointerdown.prevent @click="clearInput">{{ t('keypad.clear') }}</button>
        <button type="button" class="utility" aria-label="next" @pointerdown.prevent @click="focusNextInput">⇥</button>
        <button type="button" class="done" @pointerdown.prevent @click="finishInput">{{ t('keypad.done') }}</button>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
  input {
    width: 100%;
    height: 100%;
    border: none;
    outline: none;
    text-align: center;
    font-size: inherit;
    font-family: inherit;
    background: transparent;
  }

  .keypad {
    position: fixed;
    z-index: 10000;
    left: var(--keypad-left, 0px);
    bottom: var(--keypad-bottom, 0px);
    width: 100vw;
    box-sizing: border-box;
    padding: 8px 8px calc(8px + env(safe-area-inset-bottom));
    transform: scale(var(--keypad-scale, 1));
    transform-origin: bottom left;
    border-top: 1px solid #383a40;
    background: #1b1c20;
    box-shadow: 0 -4px 18px rgb(0 0 0 / 40%);
  }

  .keypad-display {
    display: grid;
    gap: 8px;
    width: min(100%, 420px);
    margin: 0 auto 8px;
    color: #f0f0f2;
  }

  .display-value {
    display: block;
    width: 100%;
    min-width: 0;
    overflow-x: auto;
    overflow-y: hidden;
    white-space: nowrap;
    text-align: right;
  }

  .preview .display-value {
    height: 18px;
    line-height: 20px;
    font-size: 14px;
    font-weight: 600;
  }

  .expression .display-value {
    height: 30px;
    line-height: 30px;
    font-size: 24px;
  }

  .keypad-divider {
    width: 100%;
    margin: 0;
    border: 0;
    border-top: 1px solid #383a40;
  }

  .keys {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 6px;
    width: min(100%, 420px);
    margin: 0 auto;
  }

  .keys button {
    min-height: 44px;
    border: 1px solid #3a3d44;
    border-radius: 6px;
    background: #292b31;
    color: #f0f0f2;
    font-size: 20px;
    font-family: inherit;
    touch-action: manipulation;
    transition: background-color 120ms ease, border-color 120ms ease, transform 120ms ease;
  }

  .keys button:active {
    transform: translateY(1px);
    background: #3a3d45;
  }

  .keys button:focus-visible {
    outline: 2px solid #b5e66c;
    outline-offset: 2px;
  }

  .keys .utility {
    border-color: #494c55;
    background: #373940;
    color: #e0e1e5;
  }

  .keys .clear,
  .keys .done {
    grid-column: span 2;
  }

  .keys .done {
    border-color: #b5e66c;
    background: #b5e66c;
    color: #182014;
  }

  .keys .done:active {
    background: #a4d75b;
  }
</style>