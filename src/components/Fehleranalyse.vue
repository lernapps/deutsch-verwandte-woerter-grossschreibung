<script setup lang="ts">
// Fehleranalyse: Fehler im Text finden, berichtigen, Fehlerart und Probe wählen. Logik: Fehleranalyse.ts.
import { computed, ref, useId, watch } from "vue";
import Wahl from "./Wahl.vue";
import { ARTEN, generate, PROBEN, type Answer } from "./Fehleranalyse.ts";

const props = defineProps<{
  /** Die Texte mit Fehlern (src/data/fehlertexte.yaml). */
  saetze: { id: string; text: string }[];
  /** Die Texte der App (src/data/meldungen.yaml). */
  texte: { id: string; text: string }[];
  /** "finden": nur finden und berichtigen. */
  stufe?: string;
  /** Die Aufgabennummer, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
type Eintrag = { wort: string; art: string; probe: string };
const eintraege = ref<Record<number, Eintrag>>({});
const aktiv = ref(-1);
watch(
  () => props.seed,
  () => {
    eintraege.value = {};
    aktiv.value = -1;
  },
);
const id = useId();
const t = (key: string) => props.texte.find((x) => x.id === key)?.text ?? key;

function melde(): void {
  const a = Object.entries(eintraege.value).map(([i, e]) => `${i}|${e.wort.trim()}|${e.art}|${e.probe}`);
  emit("answer", a.length ? a : undefined);
}
function waehle(i: number): void {
  eintraege.value[i] ??= { wort: task.value.woerter[i]?.zeigt ?? "", art: "", probe: "" };
  aktiv.value = i;
  melde();
}
function entferne(): void {
  delete eintraege.value[aktiv.value];
  aktiv.value = -1;
  melde();
}
function setze(feld: keyof Eintrag, v: string): void {
  const e = eintraege.value[aktiv.value];
  if (!e) return;
  e[feld] = v;
  melde();
}
</script>

<template>
  <div class="ft">
    <p>{{ t(task.nurFinden ? "ft.auftrag.finden" : "ft.auftrag") }}</p>
    <p class="satz">
      <template v-for="(w, i) in task.woerter" :key="i">
        <button
          type="button"
          class="wort"
          :class="{ markiert: eintraege[i] }"
          :aria-pressed="aktiv === i"
          @click="waehle(i)"
        >
          {{ eintraege[i]?.wort || w.zeigt }}</button
        >{{ w.nach }}{{ " " }}
      </template>
    </p>

    <div v-if="aktiv >= 0 && eintraege[aktiv]" class="karte">
      <label class="feld" :for="id">
        <span>{{ t("ft.richtig").replace("{wort}", task.woerter[aktiv]?.zeigt ?? "") }}</span>
        <input
          :id="id"
          :value="eintraege[aktiv]?.wort"
          type="text"
          autocomplete="off"
          autocapitalize="none"
          spellcheck="false"
          @input="setze('wort', ($event.target as HTMLInputElement).value)"
        />
      </label>
      <template v-if="!task.nurFinden">
        <Wahl
          :legende="t('ft.artwahl')"
          :optionen="ARTEN.map((a) => ({ id: a, text: t(`ft.art.${a}`) }))"
          :wert="eintraege[aktiv]?.art ?? ''"
          @wahl="setze('art', $event)"
        />
        <Wahl
          :legende="t('ft.probewahl')"
          :optionen="PROBEN.map((a) => ({ id: a, text: t(`ft.probename.${a}`) }))"
          :wert="eintraege[aktiv]?.probe ?? ''"
          @wahl="setze('probe', $event)"
        />
      </template>
      <button type="button" class="wort" @click="entferne">{{ t("ft.doch") }}</button>
    </div>
  </div>
</template>

<style scoped>
.satz {
  font-size: 1.2rem;
  line-height: 3.2rem;
  overflow-wrap: anywhere;
}
.wort {
  min-height: 44px;
  min-width: 44px;
  padding: 0 0.4rem;
  font: inherit;
  color: var(--page-text);
  background: var(--page-background);
  border: 2px solid var(--page-border);
  border-radius: 0.3rem;
  cursor: pointer;
}
.wort.markiert {
  border: 3px dashed var(--page-accent);
}
.wort[aria-pressed="true"] {
  border: 3px solid var(--page-accent);
  font-weight: 700;
}
.karte {
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  padding: 0.6rem;
}
.feld {
  display: flex;
  flex-direction: column;
  gap: 0.3rem;
  margin-bottom: 0.75rem;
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
</style>
