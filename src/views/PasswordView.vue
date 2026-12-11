<script setup lang="ts">
  import { nextTick, onMounted, onUnmounted, ref } from 'vue';
  import SquareButton from '@/components/common/SquareButton.vue';
  import ScalingContainer from '@/components/common/ScalingContainer.vue';
  import { usePasswordStore } from '@/stores/passwordStore';
  import TackIcon from '@/components/icons/password/TackIcon.vue';
  import PegHole from '@/components/password/PegHole.vue';
  import ResetIcon from '@/components/icons/password/ResetIcon.vue';
  import SendIcon from '@/components/icons/password/SendIcon.vue';
  import Header from '@/components/password/Header.vue';

  const passwordStore = usePasswordStore();
  const replyTackColors = ["gray", "white", "black"];

  const attempt = ref<(number | null)[]>(
    new Array(passwordStore.password.length).fill(null).map(() => null)
  );
  const guessHistory = ref<HTMLElement | null>(null);

  function getBalancedColumnCount(itemCount: number, maxItemsPerRow: number) {
    if (itemCount === 0) return 1;
    return Math.ceil(itemCount / Math.ceil(itemCount / maxItemsPerRow));
  }

  function handleSelect(option: string) {
    if (passwordStore.activeColor != option) {
      passwordStore.setActiveColor(option);
    } else {
      passwordStore.setActiveColor(null);
    }
  }

  function handleRightClick(event: MouseEvent) {
    if (passwordStore.activeColor != null) {
      event.preventDefault();
      passwordStore.setActiveColor(null);
    }
  }

  function placeTack(index: number) {
    if (passwordStore.activeColor != null) {
      attempt.value[index] =
        passwordStore.colorOptions.indexOf(passwordStore.activeColor);
    } else {
      attempt.value[index] = null;
    }
  }

  async function submitAttempt() {
    if (attempt.value.includes(null)) return;
    passwordStore.makeAttempt(attempt.value as number[]);
    attempt.value = new Array(passwordStore.password.length).fill(null).map(() => null);
    await nextTick();
    const history = guessHistory.value;
    if (history) history.scrollTop = history.scrollHeight;
  }

  function handleReset() {
    passwordStore.reset();
    attempt.value = new Array(passwordStore.password.length).fill(null).map(() => null);
  }

  onMounted(() => {
    window.addEventListener('contextmenu', handleRightClick);
  });

  onUnmounted(() => {
    window.removeEventListener('contextmenu', handleRightClick);
  });

</script>

<template>
  <div class="backdrop">
    <ScalingContainer :height="750" :width="420">
      <div class="game-layout">
        <Header />
        <section class="settings-panel" aria-label="Configurações da senha">
          <label class="setting">
            <span>{{  $t('password.colors') }}</span>
            <input
              type="number"
              v-model="passwordStore.colorOptionsCount"
            />
          </label>
          <label class="setting">
            <span>{{  $t('password.attempts') }}</span>
            <input
              type="number"
              v-model="passwordStore.passwordLength"
            />
          </label>
          <label class="setting repeat-setting">
            <span>{{  $t('password.repetitions') }}</span>
            <input
              type="checkbox"
              v-model="passwordStore.allowRepeats"
            />
          </label>
          <div class="reset">
            <SquareButton
              class="reset-button"
              :action="handleReset"
              color="#2a3d35"
              aria-label="Reiniciar jogo"
            >
              <ResetIcon />
            </SquareButton>
          </div>
        </section>

        <section class="guess-panel" aria-label="Histórico de tentativas">
          <div class="section-heading">
            <div>
              <h2>{{  $t('password.attempts') }}:</h2>
            </div>
            <span class="attempt-count">{{ passwordStore.attempts.length }}</span>
          </div>

          <div ref="guessHistory" class="guess-history">
            <div class="guess-list">
              <div
                v-for="(prevAttempt, i) in passwordStore.attempts"
                :key="i"
                class="guess-row"
              >
                <div
                  class="guess-peg-grid"
                  :style="{ gridTemplateColumns: `repeat(${getBalancedColumnCount(prevAttempt.length, 8)}, minmax(0, 1fr))` }"
                >
                  <span
                    v-for="(colorIndex, index) in prevAttempt"
                    :key="index"
                    class="guess-peg"
                  >
                    <TackIcon :color="passwordStore.colorOptions[colorIndex]" />
                  </span>
                </div>
                <div
                  class="reply-grid"
                  :style="{ gridTemplateColumns: `repeat(${getBalancedColumnCount(passwordStore.replies[i]?.length ?? 0, 4)}, minmax(0, 1fr))` }"
                  :aria-label="`Pistas da tentativa ${i + 1}`"
                >
                  <span
                    v-for="(replyColorIndex, replyIndex) in passwordStore.replies[i]"
                    :key="replyIndex"
                    :style="{ backgroundColor: replyTackColors[replyColorIndex] }"
                    class="dot"
                  />
                </div>
              </div>
            </div>

            <p v-if="passwordStore.attempts.length === 0" class="empty-hint">
              {{  $t('password.hint') }}
            </p>
          </div>

          <div class="active-guess">
            <div class="guess-row active-row">
              <div
                class="guess-peg-grid"
                :style="{ gridTemplateColumns: `repeat(${getBalancedColumnCount(attempt.length, 8)}, minmax(0, 1fr))` }"
              >
                <PegHole
                  v-for="(colorIndex, index) in attempt"
                  :key="index"
                  class="guess-hole"
                  :index="index"
                  :action="() => placeTack(index)"
                  :color="colorIndex != null ? passwordStore.colorOptions[colorIndex] : undefined"
                />
              </div>
            </div>
            <SquareButton
              class="submit-button"
              :action="submitAttempt"
              :color="attempt.includes(null) ? '#2b3a34' : '#365b49'"
              :disabled="attempt.includes(null)"
              aria-label="Enviar tentativa"
            >
              <SendIcon />
            </SquareButton>
          </div>
        </section>

        <section class="palette-panel" aria-label="Escolha uma cor">
          <div class="palette-heading">
            <div>
              <h2>{{  $t('password.color-selection') }}:</h2>
            </div>
          </div>
          <div
            class="palette"
            :style="{ gridTemplateColumns: `repeat(${getBalancedColumnCount(passwordStore.colorOptions.length, 8)}, minmax(0, 1fr))` }"
          >
            <SquareButton
              v-for="(option, index) in passwordStore.colorOptions"
              :key="index"
              class="color-button"
              :class="{ selected: passwordStore.activeColor === option }"
              :action="() => handleSelect(option)"
              :color="passwordStore.activeColor === option ? '#3d5d4d' : '#263b34'"
              :aria-label="`Selecionar cor ${index + 1}`"
              :aria-pressed="passwordStore.activeColor === option"
            >
              <TackIcon :color="option" />
            </SquareButton>
          </div>
        </section>

        <!-- <tr>
          <td v-for="(colorIndex) in passwordStore.password">
            <SquareButton color="black">
              <TackIcon :color="passwordStore.colorOptions[colorIndex]" />
            </SquareButton>
          </td>
        </tr> -->
      </div>
    </ScalingContainer>
  </div>
</template>

<style scoped>
  .backdrop {
    background:
      radial-gradient(ellipse at 18% 20%, rgb(183 148 92 / 14%), transparent 34%),
      radial-gradient(ellipse at 84% 78%, rgb(183 148 92 / 11%), transparent 32%),
      #101b19;
    width: 100vw;
    height: 100vh;
    display: flex;
    justify-content: center;
    overflow: hidden;
    padding: 8px 0;
  }

  .game-layout {
    height: 100%;
    display: flex;
    flex-direction: column;
    gap: 0;
    color: #e8eee8;
    font-family: "Noto Sans", sans-serif;
  }

  .settings-panel,
  .guess-panel,
  .palette-panel {
    border: 0;
    border-radius: 0;
    background: transparent;
    box-shadow: none;
  }

  .settings-panel {
    display: grid;
    grid-template-columns: 2fr 2fr 2fr 1fr;
    gap: 8px;
    padding: 12px 0;
    border-bottom: 1px solid #35473f;
  }

  .setting {
    display: flex;
    flex-direction: column;
    gap: 7px;
    align-items: center;
    color: #aab8ad;
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.08em;
    text-transform: uppercase;
  }

  .setting input[type="number"] {
    width: 100%;
    height: 34px;
    padding: 0 8px;
    border: 1px solid #43574d;
    border-radius: 9px;
    outline: none;
    background: #15211e;
    color: #edf2eb;
    font: 600 16px "Noto Sans", sans-serif;
    text-align: center;
  }

  .setting input[type="number"]:focus {
    border-color: #88b394;
    box-shadow: 0 0 0 3px rgb(136 179 148 / 18%);
  }

  .repeat-setting {
    justify-content: center;
  }

  .repeat-setting input {
    width: 19px;
    height: 19px;
    margin: 3px 0;
    accent-color: #91bd9a;
  }

  .guess-panel {
    display: flex;
    flex: 1;
    min-height: 0;
    flex-direction: column;
    padding: 12px 0;
    border-bottom: 1px solid #35473f;
  }

  .section-heading,
  .palette-heading {
    display: flex;
    align-items: center;
    justify-content: space-between;
  }

  .section-heading {
    padding-bottom: 14px;
    border-bottom: 1px solid #35473f;
  }

  .eyebrow {
    color: #d3b47a;
    font-size: 9px;
    font-weight: 800;
    letter-spacing: 0.15em;
  }

  h2 {
    margin: 4px 0 0;
    color: #e8eee8;
    font-family: "Noto Sans", sans-serif;
    font-size: 19px;
    font-weight: 700;
  }

  .attempt-count {
    display: grid;
    width: 32px;
    height: 32px;
    place-items: center;
    border-radius: 50%;
    background: #2a3d35;
    color: #c3d0c6;
    font-size: 13px;
    font-weight: 700;
  }

  .guess-list {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }

  .guess-history {
    display: flex;
    flex: 1;
    min-height: 0;
    flex-direction: column;
    overflow-y: auto;
    padding: 14px 0 8px;
  }

  .guess-history .guess-list {
    flex: 0 0 auto;
  }

  .guess-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 56px;
    min-height: 44px;
    align-items: center;
    gap: 5px;
    padding: 4px;
    border-radius: 11px;
    background: #263831;
    min-width: 0;
    width: 100%;
  }

  .active-guess {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 42px;
    align-items: center;
    gap: 8px;
    flex: 0 0 auto;
    padding-top: 8px;
    border-top: 1px solid #35473f;
  }

  .active-row {
    display: block;
    /* min-height: 52px; */
    border: 1px dashed #687e70;
    background: #17241f;
  }

  .guess-peg-grid {
    display: grid;
    min-width: 0;
    align-items: center;
    justify-items: center;
    gap: 5px;
  }

  .guess-peg {
    position: relative;
    display: block;
    width: 32px;
    height: 32px;
    justify-self: center;
  }

  .guess-peg :deep(svg) {
    width: 23px;
    height: 30px;
  }

  .reply-grid {
    display: grid;
    width: 48px;
    grid-auto-flow: row;
    place-items: center;
    gap: 3px;
    justify-self: center;
  }

  .dot {
    width: 9px;
    height: 9px;
    /* border: 1px solid #83938a; */
    border-radius: 50%;
    box-shadow: 0 0 0 1px #1d2c27, inset 0 1px 2px rgb(0 0 0 / 28%);
  }

  .empty-hint {
    margin: 0;
    padding-top: 8px;
    color: #a9b5ab;
    font-size: 20px;
    text-align: center;
  }

  .palette-panel {
    padding: 4px 0 0;
  }

  .palette-heading {
    margin-bottom: 12px;
  }

  .palette-heading p {
    margin: 4px 0 0;
    color: #aab6ad;
    font-size: 10px;
  }

  .palette {
    display: grid;
    justify-items: center;
    gap: 8px;
  }

  .palette :deep(.color-button) {
    width: 44px;
    height: 44px;
    border: 1px solid #3d5247;
    border-radius: 12px;
    box-shadow: 0 2px 5px rgb(0 0 0 / 24%);
    cursor: pointer;
    transition: transform 120ms ease, box-shadow 120ms ease;
  }

  .palette :deep(.color-button:hover) {
    transform: translateY(-2px);
  }

  .palette :deep(.color-button.selected) {
    border: 2px solid #e3c98f;
    box-shadow: 0 0 0 3px rgb(227 201 143 / 23%);
  }

  .reset {
    align-content: end;
  }

  :deep(.reset-button) {
    width: 38px;
    height: 38px;
    border: 1px solid #465b50;
    border-radius: 11px;
    background: #2a3d35;
    color: #e3c98f;
    cursor: pointer;
  }

  :deep(.submit-button) {
    width: 42px;
    height: 42px;
    justify-self: center;
    border: 0;
    border-radius: 12px;
    background: #365b49;
    color: #f3dba7;
    cursor: pointer;
    transition: filter 120ms ease, transform 120ms ease;
  }

  :deep(.submit-button:not(:disabled):hover) {
    transform: translateY(-1px);
    filter: brightness(1.15);
  }

  :deep(.submit-button:disabled) {
    background: #2b3a34;
    color: #a8b7ac;
    cursor: not-allowed;
  }

  :deep(.guess-hole) {
    width: 36px;
    height: 36px;
    justify-self: center;
    border: 2px solid #52675c;
    border-radius: 50%;
    background: #23332d;
    cursor: pointer;
  }

  :deep(.guess-hole:focus-visible),
  .palette :deep(.button:focus-visible) {
    outline: 3px solid #e1c27d;
    outline-offset: 2px;
  }

  :deep(.guess-hole svg) {
    width: 23px;
    height: 30px;
  }

  * {
    box-sizing: border-box;
  }
</style>