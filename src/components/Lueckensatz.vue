<script setup lang="ts">
// Lückensätze: je Lücke eine Wahl. Logik: Lueckensatz.ts.
import { computed, ref, watch } from "vue";
import Wahl from "./Wahl.vue";
import { generate, type Answer } from "./Lueckensatz.ts";

const props = defineProps<{
  /** Die Sätze mit Lücken (src/data/luecken.yaml). */
  saetze: { id: string; satz: string }[];
  /** Die Texte der App (src/data/meldungen.yaml). */
  texte: { id: string; text: string }[];
  /** Die Aufgabennummer, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const werte = ref<string[]>([]);
watch(
  () => props.seed,
  () => (werte.value = []),
);
const t = (key: string) => props.texte.find((x) => x.id === key)?.text ?? key;

function setze(i: number, v: string): void {
  const neu = task.value.luecken.map((_, k) => werte.value[k] ?? "");
  neu[i] = v;
  werte.value = neu;
  emit("answer", neu);
}
</script>

<template>
  <div class="luecken">
    <p>{{ t("luecken.auftrag") }}</p>
    <p class="satz">
      <template v-for="(s, i) in task.teile" :key="i"
        >{{ s
        }}<span v-if="i < task.luecken.length" class="luecke"
          ><span class="sr">{{ t("luecken.nummer").replace("{n}", String(i + 1)) }}</span
          >{{ werte[i] || i + 1 }}</span
        ></template
      >
    </p>
    <Wahl
      v-for="(l, i) in task.luecken"
      :key="i"
      :legende="t('luecken.nummer').replace('{n}', String(i + 1))"
      :optionen="l.optionen.map((o) => ({ id: o, text: o }))"
      :wert="werte[i] ?? ''"
      @wahl="setze(i, $event)"
    />
  </div>
</template>

<style scoped>
.satz {
  font-size: 1.2rem;
  overflow-wrap: anywhere;
}
.luecke {
  display: inline-block;
  min-width: 1.6em;
  text-align: center;
  font-weight: 700;
  border: 2px dashed var(--page-accent);
  border-radius: 0.2rem;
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
