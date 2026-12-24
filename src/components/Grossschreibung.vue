<script setup lang="ts">
// Großschreibung: Wörter antippen, die groß beginnen. Ein gewähltes Wort zeigt den großen Buchstaben und einen
// Rahmen (nicht nur eine Farbe). Logik: Grossschreibung.ts.
import { computed, ref, watch } from "vue";
import { generate, type Answer } from "./Grossschreibung.ts";

const props = defineProps<{
  /** grund oder artikel. @verbatim */
  gruppe: string;
  /** Die Sätze (src/data/gross.yaml). */
  saetze: { id: string; gruppe: string; satz: string }[];
  /** Die Texte der App (src/data/meldungen.yaml). */
  texte: { id: string; text: string }[];
  /** Die Aufgabennummer, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const gewaehlt = ref<number[]>([]);
watch(
  () => props.seed,
  () => (gewaehlt.value = []),
);
const t = (key: string) => props.texte.find((x) => x.id === key)?.text ?? key;
const zeige = (w: string, an: boolean) => {
  const k = w.toLowerCase();
  return an ? k.charAt(0).toUpperCase() + k.slice(1) : k;
};
function tippe(i: number): void {
  gewaehlt.value = gewaehlt.value.includes(i) ? gewaehlt.value.filter((x) => x !== i) : [...gewaehlt.value, i];
  emit("answer", gewaehlt.value.length ? gewaehlt.value.map(String) : undefined);
}
</script>

<template>
  <div class="gross">
    <p>{{ t("gross.auftrag") }}</p>
    <p class="satz">
      <template v-for="(w, i) in task.woerter" :key="i">
        <button type="button" class="wort" :aria-pressed="gewaehlt.includes(i)" @click="tippe(i)">
          {{ zeige(w.text, gewaehlt.includes(i)) }}</button
        >{{ w.nach }}{{ " " }}
      </template>
    </p>
  </div>
</template>

<style scoped>
.satz {
  font-size: 1.2rem;
  line-height: 3rem;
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
.wort[aria-pressed="true"] {
  border: 3px solid var(--page-accent);
  font-weight: 700;
}
</style>
