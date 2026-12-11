import type { Directive } from 'vue';

export const vNaturalNumber: Directive<HTMLInputElement> = {
  mounted(el) {
    el.addEventListener('input', () => {
      el.value = el.value.replace(/\D/g, '');
    });
  }
};