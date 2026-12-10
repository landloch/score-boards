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

  function rowTextColor(color: string) {
    const red = parseInt(color.slice(1, 3), 16) / 255;
    const green = parseInt(color.slice(3, 5), 16) / 255;
    const blue = parseInt(color.slice(5, 7), 16) / 255;
    const luminance = [red, green, blue]
      .map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4)
      .reduce((sum, channel, index) => sum + channel * [0.2126, 0.7152, 0.0722][index]!, 0);

    return luminance > 0.179 ? '#141618' : '#f2f3f5';
  }
</script>

<template>
  <div class="backdrop">
    <ScalingContainer :height="700" :width="320">
      <div class="base">
        <Header>
          <template #actions>
            <SquareButton
              :width="32"
              :height="32"
              color="#282c30"
              :action="() => dynamicAdder.resetTable()"
              aria-label="Reset entire table"
              title="Reset scores, labels, colors, and table size"
            >
              <TrashIcon :width="18" :height="18" color="#c0c5c9" />
            </SquareButton>
          </template>
        </Header>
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
                  color="#282c30"
                  :action="() => dynamicAdder.clearPlayer(pIndex)"
                  :aria-label="`Clear ${dynamicAdder.players[pIndex] || `player ${pIndex + 1}`}`"
                  title="Clear player scores"
                >
                  <EraserIcon :width="15" :height="15" color="#c0c5c9" />
                </SquareButton>
                <SquareButton
                  :width="24"
                  :height="24"
                  color="#282c30"
                  :action="() => dynamicAdder.removePlayer(pIndex)"
                  :aria-label="`Remove ${dynamicAdder.players[pIndex] || `player ${pIndex + 1}`}`"
                  title="Remove player"
                >
                  <TrashIcon :width="15" :height="15" color="#c0c5c9" />
                </SquareButton>
              </td>
            </tr>
            <tr>
              <td class="row-label">
                <SquareButton
                  :width="24"
                  :height="24"
                  color="#c5c9cd"
                  :action="() => dynamicAdder.addPlayer()"
                  aria-label="Add player"
                  title="Add player"
                >
                  <AddPlayerIcon :width="16" :height="16" color="#17191b" />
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
              <td class="row-label" :style="{ '--row-color': dynamicAdder.rowColors[rIndex] }">
                <div class="cell label-cell">
                  <input
                    v-model="dynamicAdder.rows[rIndex]"
                    :name="`p${rIndex}-name`"
                    :class="`font-${fontStore.font}`"
                    :style="{ color: rowTextColor(dynamicAdder.rowColors[rIndex]!) }"
                    :placeholder="`${$t('generic-score-sheet.row-placeholder')} ${rIndex + 1}`"
                    :aria-label="`${$t('generic-score-sheet.row-placeholder')} ${rIndex + 1}`"
                  />
                  <input
                    v-model="dynamicAdder.rowColors[rIndex]"
                    class="row-color-picker"
                    type="color"
                    :aria-label="`Choose color for ${dynamicAdder.rows[rIndex] || `row ${rIndex + 1}`}`"
                    :title="`Choose color for ${dynamicAdder.rows[rIndex] || `row ${rIndex + 1}`}`"
                  />
                </div>
              </td>
              <td
                v-for="(_, pIndex) in dynamicAdder.players"
                :key="`score-${rIndex}-${pIndex}`"
                class="player-column"
                :style="{ '--row-color': dynamicAdder.rowColors[rIndex] }"
              >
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
                  color="#282c30"
                  :action="() => dynamicAdder.clearRow(rIndex)"
                  :aria-label="`Clear ${dynamicAdder.rows[rIndex] || `row ${rIndex + 1}`}`"
                  title="Clear row scores"
                >
                  <EraserIcon :width="15" :height="15" color="#c0c5c9" />
                </SquareButton>
              </td>
              <td class="void row-action">
                <SquareButton
                  :width="24"
                  :height="24"
                  color="#282c30"
                  :action="() => dynamicAdder.removeRow(rIndex)"
                  :aria-label="`Remove ${dynamicAdder.rows[rIndex] || `row ${rIndex + 1}`}`"
                  title="Remove row"
                >
                  <TrashIcon :width="15" :height="15" color="#c0c5c9" />
                </SquareButton>
              </td>
            </tr>
            <tr>
              <td class="row-label">
                <SquareButton
                  :width="24"
                  :height="24"
                  color="#c5c9cd"
                  :action="() => dynamicAdder.addRow()"
                  aria-label="Add scoring category"
                  title="Add scoring category"
                >
                  <AddRowIcon :width="16" :height="16" color="#17191b" />
                </SquareButton>
              </td>
              <td v-for="(playerTotal, pIndex) in dynamicAdder.totals" :key="`total-${pIndex}`" class="player-column">
                <div :class="`cell total-cell font-${fontStore.font}`" :aria-label="`Total: ${playerTotal}`">
                  {{ playerTotal }}
                </div>
              </td>
              <td class="void total-action" colspan="2">
                <SquareButton
                  :width="24"
                  :height="24"
                  color="#282c30"
                  :action="() => dynamicAdder.resetScores()"
                  aria-label="Reset all scores"
                  title="Reset all scores"
                >
                  <EraserIcon :width="15" :height="15" color="#c0c5c9" />
                </SquareButton>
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

  .total-action {
    text-align: right;
  }

  .backdrop {
    background-color: #141618;
    width: 100vw;
    height: 100vh;
    display: flex;
    justify-content: center;
    overflow: auto;
  }

  .base {
    color: #e4e7e9;
    background-color: #141618;
    padding: 8px 0;
    box-sizing: border-box;
  }

  .row {
    width: 100%;
    overflow-x: auto;
    scrollbar-color: #555b60 transparent;
    scrollbar-width: thin;
  }

  .cell {
    height: 30px;
    width: 100%;
    display: flex;
    overflow: hidden;
    padding: 0;
    box-sizing: border-box;
    background-color: #202326;
    border: 1px solid #383d41;
    text-align: center;
    font-size: inherit;
    align-items: center;
    justify-content: center;
  }

  .player-cell {
    background-color: #292d31;
    border-color: #41474c;
  }

  .label-cell {
    justify-content: flex-start;
    border-color: color-mix(in srgb, var(--row-color) 75%, #141618);
    background-color: var(--row-color);
  }

  .row-color-picker {
    flex: 0 0 18px;
    width: 18px;
    height: 18px;
    margin-right: 3px;
    padding: 0;
    border: 1px solid color-mix(in srgb, var(--row-color) 65%, #141618);
    border-radius: 50%;
    background: transparent;
    cursor: pointer;
  }

  .score-cell {
    color: #e5e8eb;
    background-color: hsl(from var(--row-color) h calc(s * 0.4) calc(l * 0.5));
  }

  .total-cell {
    height: 32px;
    color: #e1e4e7;
    background-color: #2b2f33;
    border-color: #4a5055;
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
    min-width: 0;
    padding: 0 2px 0 5px;
    text-align: left;
  }

  .player-cell input {
    color: #d6dade;
    font-weight: 600;
  }

  input::placeholder {
    color: #8b9196;
    opacity: 1;
  }

  .score-cell :deep(input) {
    color: #f0f2f4;
    caret-color: #c5c9cd;
  }

  :deep(.button) {
    padding: 0;
    border: 1px solid #3b4146;
    border-radius: 4px;
    cursor: pointer;
    transition: background-color 120ms ease, border-color 120ms ease;
  }

  :deep(.button:hover) {
    border-color: #757d83;
    filter: brightness(1.12);
  }

  :deep(.button:focus-visible) {
    outline: 2px solid #d2d7db;
    outline-offset: 1px;
  }

  .row-label :deep(.button) {
    border-color: transparent;
  }

  .row-label :deep(.button:hover) {
    filter: brightness(1.08);
  }
</style>
