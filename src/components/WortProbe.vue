<script setup lang="ts">
// K-03 Proben: WortProbe. Kopie aus lernapps/deutsch-wortarten (src/components/WortProbe.vue, Commit d3db694).
// Oben der Satz mit der Lücke, darunter erst die Probe, dann der Schluss. Logik: WortProbe.ts.
import { computed, ref, useId, watch } from "vue";
import Wahl from "./Wahl.vue";
import { generate, type Answer } from "./WortProbe.ts";

const props = defineProps<{
  /** verlaengern, ableiten oder ersetzen-das. @verbatim */
  probe: string;
  /** Die Sätze der Proben (src/data/proben.yaml). */
  saetze: {
    id: string;
    probe: string;
    satz: string;
    wahl: string[];
    versuche: string[];
    erklaerung: string;
    formen?: string[];
  }[];
  /** Die Texte der App (src/data/meldungen.yaml). */
  texte: { id: string; text: string }[];
  /** Die Aufgabennummer, die der Explainer gibt. */
  seed: number;
  /** Ob der Explainer die Antwort geprüft hat. */
  checked: boolean;
}>();
const emit = defineEmits<{ answer: [Answer | undefined] }>();

const task = computed(() => generate(props.seed, props));
const ergebnis = ref("");
const schluss = ref("");
watch(
  () => props.seed,
  () => {
    ergebnis.value = "";
    schluss.value = "";
  },
);
const t = (key: string) => props.texte.find((x) => x.id === key)?.text ?? key;
const id = useId();
const teile = computed(() => task.value.satz.split("_"));

function melde(): void {
  emit("answer", ergebnis.value || schluss.value ? { ergebnis: ergebnis.value, schluss: schluss.value } : undefined);
}
function waehle(was: "e" | "s", v: string): void {
  if (was === "e") ergebnis.value = v;
  else schluss.value = v;
  melde();
}
</script>

<template>
  <div class="wortprobe">
    <p>{{ task.auftrag }}</p>
    <p class="wortprobe-satz">
      {{ teile[0]
      }}<span class="luecke"
        ><span class="sr">{{ t("probe.luecke") }}</span
        >?</span
      >{{ teile[1] }}
    </p>
    <label v-if="task.formen.length" class="feld" :for="id">
      <span>{{ t("probe.titel") }}: {{ task.frage }}</span>
      <input
        :id="id"
        :value="ergebnis"
        type="text"
        autocomplete="off"
        autocapitalize="none"
        spellcheck="false"
        @input="waehle('e', ($event.target as HTMLInputElement).value)"
      />
    </label>
    <Wahl
      v-else
      :legende="`${t('probe.titel')}: ${task.frage}`"
      :optionen="task.ergebnisse"
      :wert="ergebnis"
      @wahl="waehle('e', $event)"
    />
    <Wahl
      v-if="!task.formen.length || ergebnis.trim()"
      :legende="t('schluss.titel')"
      :optionen="task.schluesse"
      :wert="schluss"
      @wahl="waehle('s', $event)"
    />
  </div>
</template>

<style scoped>
.wortprobe-satz {
  font-size: 1.2rem;
  overflow-wrap: anywhere;
}
.luecke {
  display: inline-block;
  min-width: 1.4em;
  text-align: center;
  font-weight: 700;
  border: 2px dashed var(--page-accent);
  border-radius: 0.2rem;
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
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
</style>
