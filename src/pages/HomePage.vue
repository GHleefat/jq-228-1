<script setup lang="ts">
import { ref, computed } from "vue";
import SelectorInput from "@/components/SelectorInput.vue";
import BattleArena from "@/components/BattleArena.vue";
import ConflictSimulator from "@/components/ConflictSimulator.vue";
import { calculateSpecificity, compareSpecificity } from "@/utils/specificity";

type TabMode = "battle" | "simulator";

const mode = ref<TabMode>("battle");
const selectorA = ref("div.container .btn-primary");
const selectorB = ref("#header > a.active:hover");
const battling = ref(false);

const canBattle = computed(() => {
  const a = calculateSpecificity(selectorA.value);
  const b = calculateSpecificity(selectorB.value);
  return a.valid && b.valid && selectorA.value.trim() && selectorB.value.trim();
});

const statusA = computed<"idle" | "winner" | "loser">(() => {
  if (!battling.value) return "idle";
  const a = calculateSpecificity(selectorA.value);
  const b = calculateSpecificity(selectorB.value);
  const cmp = compareSpecificity(a, b);
  if (cmp > 0) return "winner";
  if (cmp < 0) return "loser";
  return "idle";
});

const statusB = computed<"idle" | "winner" | "loser">(() => {
  if (!battling.value) return "idle";
  const a = calculateSpecificity(selectorA.value);
  const b = calculateSpecificity(selectorB.value);
  const cmp = compareSpecificity(a, b);
  if (cmp < 0) return "winner";
  if (cmp > 0) return "loser";
  return "idle";
});

function startBattle() {
  if (!canBattle.value) return;
  battling.value = false;
  setTimeout(() => {
    battling.value = true;
  }, 50);
}

function resetBattle() {
  battling.value = false;
}

const presets = [
  { a: "div", b: ".my-class", label: "元素 vs 类" },
  { a: ".btn", b: "#submit", label: "类 vs ID" },
  {
    a: "ul.nav li.item a.link:hover",
    b: "nav#main div > span.text[aria-hidden]::before",
    label: "复杂对决",
  },
  { a: "div:not(#x)", b: "div.a.b.c.d.e", label: ":not() vs 多类" },
];

function loadPreset(p: { a: string; b: string }) {
  selectorA.value = p.a;
  selectorB.value = p.b;
  battling.value = false;
}
</script>

<template>
  <div class="relative min-h-screen w-full">
    <div
      class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12"
    >
      <header class="text-center mb-10 md:mb-14 animate-fade-in">
        <div class="inline-flex items-center gap-3 mb-4">
          <span
            class="text-4xl md:text-5xl animate-float"
            style="animation-delay: 0.1s"
            >⚔️</span
          >
        </div>
        <h1
          class="font-display font-black text-4xl md:text-6xl tracking-tight mb-3"
        >
          <span class="neon-text-cyan">CSS</span>
          <span class="mx-2 md:mx-3 neon-text-gold">特异性</span>
          <span class="neon-text-pink">竞技场</span>
        </h1>
        <p
          class="text-arena-muted font-mono text-sm md:text-base max-w-xl mx-auto tracking-wide"
        >
          搞懂 CSS Specificity，再也不被 !important 绑架
        </p>
      </header>

      <div
        class="flex items-center justify-center mb-8 gap-2 p-1.5 rounded-full bg-arena-panel/60 border border-white/5 w-fit mx-auto animate-fade-in"
        style="animation-delay: 0.2s"
      >
        <button
          @click="mode = 'battle'"
          :class="['tab-btn', mode === 'battle' ? 'tab-btn-active' : '']"
        >
          ⚔️ 对决模式
        </button>
        <button
          @click="mode = 'simulator'"
          :class="['tab-btn', mode === 'simulator' ? 'tab-btn-active' : '']"
        >
          🎯 冲突模拟
        </button>
      </div>

      <div v-show="mode === 'battle'" class="animate-fade-in">
        <div
          class="grid grid-cols-1 lg:grid-cols-[1fr_auto_1fr] gap-6 items-start"
        >
          <SelectorInput
            v-model="selectorA"
            side="A"
            label="选手 A"
            :status="statusA"
          />

          <div
            class="lg:w-[420px] w-full flex flex-col items-center justify-start pt-0"
          >
            <BattleArena
              :selector-a="selectorA"
              :selector-b="selectorB"
              :battling="battling"
            />

            <div class="flex flex-col items-center gap-3 mt-2">
              <button
                @click="startBattle"
                class="btn-battle text-base md:text-lg"
                :disabled="!canBattle"
              >
                <span class="inline-flex items-center gap-2">
                  <span>⚔️</span>
                  <span>{{ battling ? "重新对决" : "开始对决" }}</span>
                </span>
              </button>

              <button
                v-if="battling"
                @click="resetBattle"
                class="text-arena-muted font-mono text-xs hover:text-arena-text transition"
              >
                ↺ 重置
              </button>
            </div>

            <div class="mt-5 w-full">
              <p
                class="text-center text-[11px] font-mono text-arena-muted mb-2 tracking-wider uppercase"
              >
                快速预设
              </p>
              <div class="flex flex-wrap items-center justify-center gap-2">
                <button
                  v-for="(p, i) in presets"
                  :key="i"
                  @click="loadPreset(p)"
                  class="px-3 py-1.5 rounded-full bg-arena-panel/60 border border-white/10 text-arena-muted text-[11px] font-mono hover:border-arena-cyan/40 hover:text-arena-cyan transition-all"
                >
                  {{ p.label }}
                </button>
              </div>
            </div>
          </div>

          <SelectorInput
            v-model="selectorB"
            side="B"
            label="选手 B"
            :status="statusB"
          />
        </div>

        <div class="mt-8 text-center">
          <div
            class="inline-flex flex-wrap justify-center gap-x-6 gap-y-2 px-5 py-3 rounded-2xl bg-arena-panel/40 border border-white/5"
          >
            <div class="flex items-center gap-2 text-xs font-mono">
              <span
                class="score-pill score-pill-a !py-1 !px-3 !text-sm !min-w-0"
                >a</span
              >
              <span class="text-arena-muted">= ID 选择器 (#id)</span>
            </div>
            <div class="flex items-center gap-2 text-xs font-mono">
              <span
                class="score-pill score-pill-b !py-1 !px-3 !text-sm !min-w-0"
                >b</span
              >
              <span class="text-arena-muted">= 类 / 属性 / 伪类</span>
            </div>
            <div class="flex items-center gap-2 text-xs font-mono">
              <span
                class="score-pill score-pill-c !py-1 !px-3 !text-sm !min-w-0"
                >c</span
              >
              <span class="text-arena-muted">= 元素 / 伪元素</span>
            </div>
            <div class="text-arena-muted text-xs font-mono">
              总分 = a×10000 + b×100 + c
            </div>
          </div>
        </div>
      </div>

      <div v-show="mode === 'simulator'" class="animate-fade-in">
        <ConflictSimulator />
      </div>

      <footer class="mt-16 text-center">
        <p class="text-arena-muted text-xs font-mono tracking-wider">
          <span class="neon-text-cyan">⟨</span>
          <span class="mx-2">CSS Specificity Arena</span>
          <span class="neon-text-pink">⟩</span>
        </p>
        <p class="text-arena-muted/60 text-[10px] font-mono mt-1">
          用正则解析选择器 · 纯前端 · Vue 3 + Vite
        </p>
      </footer>
    </div>
  </div>
</template>
