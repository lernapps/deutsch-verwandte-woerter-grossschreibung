<script setup lang="ts">
// Eine Gruppe Radiofelder mit Überschrift, für die Komponenten dieser App. Ein angekreuztes Feld ist am Rahmen und
// an der fetten Schrift zu erkennen, nicht nur an der Farbe.
import { useId } from "vue";

defineProps<{
  legende: string;
  optionen: { id: string; text: string }[];
  wert: string;
}>();
const emit = defineEmits<{ wahl: [string] }>();
const id = useId();
</script>

<template>
  <fieldset class="wahl">
    <legend>{{ legende }}</legend>
    <label v-for="o in optionen" :key="o.id" class="wahl-option">
      <input type="radio" :name="id" :value="o.id" :checked="wert === o.id" @change="emit('wahl', o.id)" />
      <span>{{ o.text }}</span>
    </label>
  </fieldset>
</template>

<style scoped>
.wahl {
  border: 1px solid var(--page-border);
  border-radius: 0.4rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
  margin: 0 0 0.75rem;
  padding: 0.5rem 0.7rem 0.7rem;
  min-width: 0;
}
.wahl legend {
  font-weight: 700;
  padding: 0 0.3rem;
}
.wahl-option {
  display: inline-flex;
  align-items: center;
  gap: 0.4rem;
  min-height: 44px;
  padding: 0 0.7rem;
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
}
.wahl-option:has(input:checked) {
  border-color: var(--page-accent);
  font-weight: 700;
}
.wahl-option input:focus-visible {
  outline: 3px solid var(--page-text);
  outline-offset: 2px;
}
</style>
