<script setup lang="ts">
// Woerterbuchseite: ordnen, Grundform, Leitwörter, Rechtschreibhilfe. Logik: Woerterbuchseite.ts.
import { computed, ref, useId, watch } from "vue";
import Wahl from "./Wahl.vue";
import { generate, type Answer } from "./Woerterbuchseite.ts";

const props = defineProps<{
  /** ordnen, grundform, finden, seite oder hilfe. @verbatim */
  modus: string;
  /** Die Aufgaben (src/data/woerterbuch.yaml). */
  daten: { id: string; modus: string; woerter: string[]; erstes: string; letztes: string }[];
  /** Die Texte der App (src/data/meldungen.yaml). */
  texte: { id: string; text: string }[];
  /** Die Aufgabennummer, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const gewaehlt = ref<string[]>([]);
const eingabe = ref("");
const lage = ref("");
watch(
  () => props.seed,
  () => {
    gewaehlt.value = [];
    eingabe.value = "";
    lage.value = "";
  },
);
const id = useId();
const t = (key: string) => props.texte.find((x) => x.id === key)?.text ?? key;

function melde(): void {
  emit("answer", gewaehlt.value.length ? [...gewaehlt.value] : undefined);
}
function tippe(v: string): void {
  gewaehlt.value = gewaehlt.value.includes(v) ? gewaehlt.value.filter((x) => x !== v) : [...gewaehlt.value, v];
  melde();
}
function leeren(): void {
  gewaehlt.value = [];
  melde();
}
function finde(): void {
  const g = eingabe.value.trim();
  emit("answer", g || lage.value ? [g, lage.value] : undefined);
}
function schreibe(): void {
  emit("answer", eingabe.value.trim() ? [eingabe.value.trim()] : undefined);
}
</script>

<template>
  <div class="wb">
    <p>{{ task.auftrag }}</p>

    <template v-if="task.modus === 'ordnen'">
      <div class="chips">
        <button
          v-for="w in task.woerter"
          :key="w"
          type="button"
          class="chip"
          :disabled="gewaehlt.includes(w)"
          @click="tippe(w)"
        >
          {{ w }}
        </button>
      </div>
      <p aria-live="polite">{{ t("wb.reihe") }}</p>
      <ol class="reihe">
        <li v-for="w in gewaehlt" :key="w">{{ w }}</li>
      </ol>
      <button type="button" class="chip" @click="leeren">{{ t("wb.neu") }}</button>
    </template>

    <label v-else-if="task.modus === 'grundform'" class="feld" :for="id">
      <span>{{ t("wb.grundform") }}</span>
      <input
        :id="id"
        v-model="eingabe"
        type="text"
        autocomplete="off"
        autocapitalize="none"
        spellcheck="false"
        @input="schreibe"
      />
    </label>

    <template v-else-if="task.modus === 'finden'">
      <p class="leitwoerter">
        <strong>{{ task.erstes }}</strong> <span>{{ t("wb.seite.bis") }}</span> <strong>{{ task.letztes }}</strong>
      </p>
      <label class="feld" :for="id">
        <span>{{ t("wb.grundform") }}</span>
        <input
          :id="id"
          v-model="eingabe"
          type="text"
          autocomplete="off"
          autocapitalize="none"
          spellcheck="false"
          @input="finde"
        />
      </label>
      <Wahl
        :legende="t('wb.lage')"
        :optionen="['davor', 'hier', 'danach'].map((x) => ({ id: x, text: t(`wb.lage.${x}`) }))"
        :wert="lage"
        @wahl="
          lage = $event;
          finde();
        "
      />
    </template>

    <template v-else-if="task.modus === 'seite'">
      <p class="leitwoerter">
        <strong>{{ task.erstes }}</strong> <span>{{ t("wb.seite.bis") }}</span> <strong>{{ task.letztes }}</strong>
      </p>
      <div class="chips">
        <button
          v-for="w in task.woerter"
          :key="w"
          type="button"
          class="chip"
          :aria-pressed="gewaehlt.includes(w)"
          @click="tippe(w)"
        >
          {{ w }}
        </button>
      </div>
    </template>

    <p v-else class="satz">
      <template v-for="(w, i) in task.woerter" :key="i">
        <button
          type="button"
          class="chip"
          :class="{ unterstrichen: task.markiert.includes(i) }"
          :aria-pressed="gewaehlt.includes(String(i))"
          :disabled="task.markiert.includes(i)"
          @click="tippe(String(i))"
        >
          {{ w }}<span v-if="task.markiert.includes(i)" class="sr"> ({{ t("wb.hilfe.markiert") }})</span></button
        >{{ " " }}
      </template>
    </p>
  </div>
</template>

<style scoped>
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin-bottom: 0.75rem;
}
.chip {
  min-height: 44px;
  min-width: 44px;
  padding: 0 0.7rem;
  font: inherit;
  color: var(--page-text);
  background: var(--page-background);
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
}
.chip[aria-pressed="true"] {
  border: 3px solid var(--page-accent);
  font-weight: 700;
}
.chip:disabled {
  color: var(--page-muted);
  border-style: dashed;
  cursor: default;
}
.unterstrichen {
  text-decoration: underline wavy;
  text-underline-offset: 4px;
}
.satz {
  line-height: 3.2rem;
}
.leitwoerter {
  border-bottom: 2px solid var(--page-text);
  display: flex;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 0.5rem;
}
.feld {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
}
.feld input {
  min-height: 44px;
  font: inherit;
  padding: 0 0.6rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  background: var(--page-background);
  color: var(--page-text);
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
