<script setup lang="ts">
  import Header from '@/components/dynamic-adder/Header.vue';
  import { useFontStore } from '@/stores/fontStore';
  import { useDynamicAdderStore } from '@/stores/dynamicAdderStore';
  import TrashIcon from '@/components/icons/TrashIcon.vue';
  import EraserIcon from '@/components/icons/EraserIcon.vue';
  import SquareButton from '@/components/common/SquareButton.vue';
  import AddPlayerIcon from '@/components/icons/dynamicAdder/AddPlayerIcon.vue';
  import AddRowIcon from '@/components/icons/dynamicAdder/AddRowIcon.vue';
  import ScalingContainer from '@/components/common/ScalingContainer.vue';
  import MathInput from '@/components/dynamic-adder/MathInput.vue';

  const fontStore = useFontStore();
  const dynamicAdder = useDynamicAdderStore();
</script>

<template>
  <div class="backdrop">
    <ScalingContainer :height="700" :width="320">
      <div class="base">
        <Header />
        <div class="row">
          <table>
            <tbody>
            <tr>
              <td class="row-label">
              </td>
              <td v-for="(_, pIndex) in dynamicAdder.players" :key="`player-actions-${pIndex}`" class="player-column">
                <SquareButton
                  :width="24"
                  :height="24"
                  color="#202723"
                  :action="() => dynamicAdder.clearPlayer(pIndex)"
                  :aria-label="`Clear ${dynamicAdder.players[pIndex] || `player ${pIndex + 1}`}`"
                  title="Clear player scores"
                >
                  <EraserIcon :width="15" :height="15" color="#a8b7ac" />
                </SquareButton>
                <SquareButton
                  :width="24"
                  :height="24"
                  color="#202723"
                  :action="() => dynamicAdder.removePlayer(pIndex)"
                  :aria-label="`Remove ${dynamicAdder.players[pIndex] || `player ${pIndex + 1}`}`"
                  title="Remove player"
                >
                  <TrashIcon :width="15" :height="15" color="#a8b7ac" />
                </SquareButton>
              </td>
            </tr>
            <tr>
              <td class="row-label">
                <SquareButton
                  :width="24"
                  :height="24"
                  color="#b5e66c"
                  :action="() => dynamicAdder.addPlayer()"
                  aria-label="Add player"
                  title="Add player"
                >
                  <AddPlayerIcon :width="16" :height="16" color="#182014" />
                </SquareButton>
              </td>
              <td v-for="(_, pIndex) in dynamicAdder.players" :key="`player-name-${pIndex}`" class="player-column">
                <div class="cell player-cell">
                  <input
                    v-model="dynamicAdder.players[pIndex]"
                    :name="`p${pIndex}-name`"
                    :class="`font-${fontStore.font}`"
                    :placeholder="`${$t('generic-score-sheet.player-placeholder')} ${pIndex + 1}`"
                    :aria-label="`${$t('generic-score-sheet.player-placeholder')} ${pIndex + 1}`"
                  />
                </div>
              </td>
            </tr>
            <tr v-for="(_, rIndex) in dynamicAdder.rows" :key="`score-row-${rIndex}`">
              <td class="row-label">
                <div class="cell label-cell">
                  <input
                    v-model="dynamicAdder.rows[rIndex]"
                    :name="`p${rIndex}-name`"
                    :class="`font-${fontStore.font}`"
                    :placeholder="`${$t('generic-score-sheet.row-placeholder')} ${rIndex + 1}`"
                    :aria-label="`${$t('generic-score-sheet.row-placeholder')} ${rIndex + 1}`"
                  />
                </div>
              </td>
              <td v-for="(_, pIndex) in dynamicAdder.players" :key="`score-${rIndex}-${pIndex}`" class="player-column">
                <div class="cell score-cell">
                  <MathInput
                    v-model="dynamicAdder.data[pIndex]![rIndex]!"
                    :name="`p${rIndex}-name`"
                    :class="`font-${fontStore.font}`"
                    :placeholder="'—'"
                  />
                </div>
              </td>
              <td class="void row-action">
                <SquareButton
                  :width="24"
                  :height="24"
                  color="#202723"
                  :action="() => dynamicAdder.clearRow(rIndex)"
                  :aria-label="`Clear ${dynamicAdder.rows[rIndex] || `row ${rIndex + 1}`}`"
                  title="Clear row scores"
                >
                  <EraserIcon :width="15" :height="15" color="#a8b7ac" />
                </SquareButton>
              </td>
              <td class="void row-action">
                <SquareButton
                  :width="24"
                  :height="24"
                  color="#202723"
                  :action="() => dynamicAdder.removeRow(rIndex)"
                  :aria-label="`Remove ${dynamicAdder.rows[rIndex] || `row ${rIndex + 1}`}`"
                  title="Remove row"
                >
                  <TrashIcon :width="15" :height="15" color="#a8b7ac" />
                </SquareButton>
              </td>
            </tr>
            <tr>
              <td class="row-label">
                <SquareButton
                  :width="24"
                  :height="24"
                  color="#b5e66c"
                  :action="() => dynamicAdder.addRow()"
                  aria-label="Add scoring category"
                  title="Add scoring category"
                >
                  <AddRowIcon :width="16" :height="16" color="#182014" />
                </SquareButton>
              </td>
              <td v-for="(playerTotal, pIndex) in dynamicAdder.totals" :key="`total-${pIndex}`" class="player-column">
                <div :class="`cell total-cell font-${fontStore.font}`" :aria-label="`Total: ${playerTotal}`">
                  {{ playerTotal }}
                </div>
              </td>
            </tr>
            </tbody>
          </table>
        </div>
      </div>
    </ScalingContainer>
  </div>
</template>

<style scoped>
  table {
    table-layout: fixed;
    border-collapse: separate;
    border-spacing: 2px;
    background: transparent;
    width: max-content;
    min-width: 100%;
  }

  td {
    overflow: hidden;
    padding: 0;
    vertical-align: middle;
  }

  .row-label {
    width: 68px;
  }

  .player-column {
    width: 44px;
  }

  .row-action {
    width: 22px;
  }

  .backdrop {
    background-color: #111513;
    width: 100vw;
    height: 100vh;
    display: flex;
    justify-content: center;
    overflow: auto;
  }

  .base {
    color: #e8eee9;
    background-color: #111513;
    padding: 8px 0;
    box-sizing: border-box;
  }

  .row {
    width: 100%;
    overflow-x: auto;
    scrollbar-color: #46534a transparent;
    scrollbar-width: thin;
  }

  .cell {
    height: 30px;
    width: 100%;
    display: flex;
    overflow: hidden;
    padding: 0;
    box-sizing: border-box;
    background-color: #1c2220;
    border: 1px solid #303a34;
    text-align: center;
    font-size: inherit;
    align-items: center;
    justify-content: center;
  }

  .player-cell {
    background-color: #202923;
    border-color: #36443a;
  }

  .label-cell {
    justify-content: flex-start;
    border-color: #303a34;
    background-color: #191e1c;
  }

  .score-cell {
    color: #e8eee9;
  }

  .total-cell {
    height: 32px;
    color: #c7f28a;
    background-color: #202b20;
    border-color: #40533b;
    font-weight: 700;
    font-size: 15px;
  }

  input {
    padding: 0;
    width: 100%;
    height: 100%;
    border: none;
    outline: none;
    text-align: center;
    font-size: inherit;
    color: inherit;
    background: transparent;
  }

  .label-cell input {
    padding: 0 5px;
    text-align: left;
  }

  .player-cell input {
    color: #d3e2d5;
    font-weight: 600;
  }

  input::placeholder {
    color: #78837b;
    opacity: 1;
  }

  .score-cell :deep(input) {
    color: #eef4ef;
    caret-color: #b5e66c;
  }

  :deep(.button) {
    padding: 0;
    border: 1px solid #354139;
    border-radius: 4px;
    cursor: pointer;
    transition: background-color 120ms ease, border-color 120ms ease;
  }

  :deep(.button:hover) {
    border-color: #71866f;
    filter: brightness(1.12);
  }

  :deep(.button:focus-visible) {
    outline: 2px solid #b5e66c;
    outline-offset: 1px;
  }

  .row-label :deep(.button) {
    border-color: transparent;
  }

  .row-label :deep(.button:hover) {
    filter: brightness(1.08);
  }
</style>
