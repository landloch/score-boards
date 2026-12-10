<script setup lang="ts">
  import Settings from '../common/Settings.vue';
  import ReturnButton from '../common/ReturnButton.vue';
</script>

<template>
  <div class="header">
    <ReturnButton />
    <div class="title-card">
      <h1>{{ $t('generic-score-sheet.title') }}</h1>
    </div>
    <span class="right-element">
      <slot name="actions" />
      <Settings />
    </span>
  </div>
</template>

<style scoped>
  .header {
    width: 100%;
    display: grid;
    align-items: center;
    grid-template-columns: 1fr auto 1fr;
  }

  .title-card {
    grid-column: 2;
    text-align: center;
    vertical-align: middle;
    justify-self: center;
  }

  .right-element {
    justify-self: end;
    display: flex;
    align-items: center;
    gap: 4px;
  }

  h1 {
    font-size: 25px;
    font-weight: bold;
    color: white;
    margin: 0;
  }

  h2 {
    font-size: 23px;
    font-weight: bold;
    color: white;
    margin: 0;
  }
</style>
