<script setup lang="ts">
// Fehlerkartei: eigene Wörter in Fächer (Fehlerarten) legen. Nur auf diesem Gerät (@lernapps/tooling/storage), keine
// Übung, keine Bewertung. Je Fach ein Verweis auf das passende Kapitel.
import { createStorage } from "@lernapps/tooling/storage";
import { onMounted, ref, useId } from "vue";
import Wahl from "./Wahl.vue";
import { ARTEN } from "./Fehleranalyse.ts";

const props = defineProps<{
  /** Die Texte der App (src/data/meldungen.yaml). */
  texte: { id: string; text: string }[];
}>();

type Karte = { wort: string; fach: string };
const karten = ref<Karte[]>([]);
const wort = ref("");
const fach = ref("");
const hinweis = ref("");
const id = useId();
const t = (key: string) => props.texte.find((x) => x.id === key)?.text ?? key;
const speicher = () => createStorage("deutsch-verwandte-woerter-grossschreibung");
const istKarten = (v: unknown): v is Karte[] =>
  Array.isArray(v) && v.every((k) => typeof k?.wort === "string" && typeof k?.fach === "string");

onMounted(() => {
  karten.value = speicher().load("kartei", istKarten) ?? [];
});
function sichere(): void {
  if (!speicher().save("kartei", karten.value)) hinweis.value = t("kartei.nichtgespeichert");
}
function lege(): void {
  const w = wort.value.trim().slice(0, 40);
  if (!w || !fach.value) {
    hinweis.value = t("kartei.fehlt");
    return;
  }
  karten.value = [...karten.value, { wort: w, fach: fach.value }];
  wort.value = "";
  hinweis.value = t("kartei.gelegt").replace("{wort}", w);
  sichere();
}
function nimm(k: Karte): void {
  karten.value = karten.value.filter((x) => x !== k);
  sichere();
}
const inFach = (f: string) => karten.value.filter((k) => k.fach === f);
const meiste = () => Math.max(0, ...ARTEN.map((a) => inFach(a).length));
const voll = (f: string) => inFach(f).length > 0 && inFach(f).length === meiste();
</script>

<template>
  <div class="kartei">
    <label class="feld" :for="id">
      <span>{{ t("kartei.wort") }}</span>
      <input
        :id="id"
        v-model="wort"
        type="text"
        maxlength="40"
        autocomplete="off"
        autocapitalize="none"
        spellcheck="false"
      />
    </label>
    <Wahl
      :legende="t('ft.artwahl')"
      :optionen="ARTEN.map((a) => ({ id: a, text: t(`ft.art.${a}`) }))"
      :wert="fach"
      @wahl="fach = $event"
    />
    <button type="button" class="knopf" @click="lege">{{ t("kartei.legen") }}</button>
    <p aria-live="polite">{{ hinweis }}</p>

    <ul class="faecher">
      <li v-for="a in ARTEN" :key="a" class="fach" :class="{ voll: voll(a) }">
        <p>
          <strong>{{ t(`ft.art.${a}`) }}</strong
          >: {{ inFach(a).length }}<span v-if="voll(a)"> {{ t("kartei.voll") }}</span>
        </p>
        <ul v-if="inFach(a).length">
          <li v-for="(k, i) in inFach(a)" :key="i">
            {{ k.wort }}
            <button type="button" class="knopf" :aria-label="`${k.wort}: ${t('kartei.raus')}`" @click="nimm(k)">
              {{ t("kartei.raus") }}
            </button>
          </li>
        </ul>
        <a :href="t(`kartei.seite.${a}`)">{{ t("kartei.ueben") }}</a>
      </li>
    </ul>
  </div>
</template>

<style scoped>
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
.knopf {
  min-height: 44px;
  min-width: 44px;
  padding: 0 0.8rem;
  font: inherit;
  color: var(--page-text);
  background: var(--page-background);
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  cursor: pointer;
}
.faecher {
  list-style: none;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(12rem, 1fr));
  gap: 0.75rem;
}
.fach.voll {
  border: 4px double var(--page-accent);
}
.fach {
  border: 2px solid var(--page-border);
  border-radius: 0.4rem;
  padding: 0.5rem 0.7rem;
}
</style>
