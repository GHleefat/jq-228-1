<script setup lang="ts">
import { computed } from "vue";
import {
  calculateSpecificity,
  type SpecificityResult,
} from "@/utils/specificity";

interface Props {
  modelValue: string;
  side: "A" | "B";
  label: string;
  status?: "idle" | "winner" | "loser";
  disabled?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  status: "idle",
  disabled: false,
});

const emit = defineEmits<{
  (e: "update:modelValue", value: string): void;
}>();

const specificity = computed<SpecificityResult>(() =>
  calculateSpecificity(props.modelValue),
);

const hasAnyBreakdown = computed(() => {
  const b = specificity.value.breakdown;
  return (
    b.ids.length > 0 ||
    b.classes.length > 0 ||
    b.attributes.length > 0 ||
    b.pseudoClasses.length > 0 ||
    b.elements.length > 0 ||
    b.pseudoElements.length > 0
  );
});

const cardClass = computed(() => {
  const base = "card-neon transition-all duration-500 p-6 md:p-7";
  if (props.side === "A") {
    if (props.status === "winner")
      return `${base} card-cyan card-winner-cyan animate-scale-in`;
    if (props.status === "loser") return `${base} card-cyan card-loser`;
    return `${base} card-cyan`;
  } else {
    if (props.status === "winner")
      return `${base} card-pink card-winner-pink animate-scale-in`;
    if (props.status === "loser") return `${base} card-pink card-loser`;
    return `${base} card-pink`;
  }
});

const inputClass = computed(() => {
  return `input-selector ${props.side === "B" ? "input-selector-pink" : ""}`;
});

const titleClass = computed(() => {
  return props.side === "A" ? "neon-text-cyan" : "neon-text-pink";
});
</script>

<template>
  <div :class="cardClass">
    <div class="flex items-center justify-between mb-4">
      <div class="flex items-center gap-3">
        <div
          class="w-10 h-10 rounded-full flex items-center justify-center font-display font-black text-lg"
          :class="
            side === 'A'
              ? 'bg-arena-cyan/20 neon-text-cyan border border-arena-cyan/50'
              : 'bg-arena-pink/20 neon-text-pink border border-arena-pink/50'
          "
        >
          {{ side }}
        </div>
        <div>
          <h3
            :class="[
              'font-display font-bold text-lg tracking-wider',
              titleClass,
            ]"
          >
            {{ label }}
          </h3>
          <p class="text-arena-muted text-xs font-mono mt-0.5">
            输入 CSS 选择器
          </p>
        </div>
      </div>
      <div
        v-if="status === 'winner'"
        class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-arena-gold/15 border border-arena-gold/40 animate-pulse-glow"
      >
        <span class="text-base">🏆</span>
        <span
          class="neon-text-gold font-display font-bold text-sm tracking-wide"
          >WIN</span
        >
      </div>
      <div
        v-else-if="status === 'loser'"
        class="flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/5 border border-white/10"
      >
        <span class="text-base">💀</span>
        <span
          class="text-arena-muted font-display font-bold text-sm tracking-wide"
          >LOSE</span
        >
      </div>
    </div>

    <input
      type="text"
      :value="modelValue"
      @input="
        emit('update:modelValue', ($event.target as HTMLInputElement).value)
      "
      :class="inputClass"
      :placeholder="
        side === 'A'
          ? '例如: div.container .btn'
          : '例如: #main > a.active:hover'
      "
      :disabled="disabled"
      spellcheck="false"
      autocomplete="off"
    />

    <div class="mt-5">
      <div class="flex items-center justify-between mb-2">
        <span class="text-arena-muted text-xs font-mono tracking-wider"
          >特异性分数 (a, b, c)</span
        >
        <span class="text-arena-muted text-xs font-mono">
          总分:
          <span :class="['font-display font-bold text-lg ml-1', titleClass]">{{
            specificity.valid ? specificity.total : "—"
          }}</span>
        </span>
      </div>

      <div class="grid grid-cols-3 gap-3">
        <div class="text-center">
          <div class="score-pill score-pill-a w-full justify-center">
            {{ specificity.valid ? specificity.a : 0 }}
          </div>
          <p
            class="text-arena-muted text-[10px] font-mono mt-1.5 uppercase tracking-wider"
          >
            a · ID
          </p>
        </div>
        <div class="text-center">
          <div class="score-pill score-pill-b w-full justify-center">
            {{ specificity.valid ? specificity.b : 0 }}
          </div>
          <p
            class="text-arena-muted text-[10px] font-mono mt-1.5 uppercase tracking-wider"
          >
            b · 类/属性/伪类
          </p>
        </div>
        <div class="text-center">
          <div class="score-pill score-pill-c w-full justify-center">
            {{ specificity.valid ? specificity.c : 0 }}
          </div>
          <p
            class="text-arena-muted text-[10px] font-mono mt-1.5 uppercase tracking-wider"
          >
            c · 元素/伪元素
          </p>
        </div>
      </div>
    </div>

    <div
      v-if="specificity.valid && hasAnyBreakdown"
      class="mt-5 pt-4 border-t border-white/5 animate-fade-in"
    >
      <p class="text-arena-muted text-xs font-mono tracking-wider mb-2">
        选择器分解
      </p>
      <div class="flex flex-wrap gap-1.5">
        <span
          v-for="(id, idx) in specificity.breakdown.ids"
          :key="'id-' + idx"
          class="tag-item tag-id"
          >{{ id }}</span
        >
        <span
          v-for="(cls, idx) in specificity.breakdown.classes"
          :key="'cls-' + idx"
          class="tag-item tag-class"
          >{{ cls }}</span
        >
        <span
          v-for="(attr, idx) in specificity.breakdown.attributes"
          :key="'attr-' + idx"
          class="tag-item tag-attr"
          >{{ attr }}</span
        >
        <span
          v-for="(pc, idx) in specificity.breakdown.pseudoClasses"
          :key="'pc-' + idx"
          class="tag-item tag-pseudo"
          >{{ pc }}</span
        >
        <span
          v-for="(el, idx) in specificity.breakdown.elements"
          :key="'el-' + idx"
          class="tag-item tag-element"
          >{{ el }}</span
        >
        <span
          v-for="(pe, idx) in specificity.breakdown.pseudoElements"
          :key="'pe-' + idx"
          class="tag-item tag-pseudo-el"
          >{{ pe }}</span
        >
      </div>
    </div>

    <div
      v-else-if="!specificity.valid && modelValue.trim()"
      class="mt-5 pt-4 border-t border-white/5 animate-fade-in"
    >
      <p class="text-red-400 text-xs font-mono flex items-center gap-2">
        <span>⚠️</span>
        {{ specificity.error || "无效的选择器" }}
      </p>
    </div>
  </div>
</template>
