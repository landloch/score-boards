<script setup lang="ts">

</script>

<template>
  <div class="title-card">
    <h1>{{  $t('password.title').toUpperCase() }}</h1>
  </div>
</template>

<style scoped>
  .title-card {
    grid-column: 2;
    text-align: center;
    vertical-align: middle;
    justify-self: center;
  }

  h1 {
    font-size: 45px;
    font-weight: bold;
    color: white;
    margin: 0;
  }
</style>
