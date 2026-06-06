<script setup lang="ts">
import { computed, ref, watch } from "vue";
import {
  calculateSpecificity,
  compareSpecificity,
  type SpecificityResult,
} from "@/utils/specificity";

interface Props {
  selectorA: string;
  selectorB: string;
  battling: boolean;
}

const props = defineProps<Props>();

const result = ref<"A" | "B" | "tie" | null>(null);
const tiltAngle = ref(0);
const animKey = ref(0);

const scoreA = computed<SpecificityResult>(() =>
  calculateSpecificity(props.selectorA),
);
const scoreB = computed<SpecificityResult>(() =>
  calculateSpecificity(props.selectorB),
);

const maxTotal = computed(() =>
  Math.max(1, scoreA.value.total, scoreB.value.total),
);

const progressA = computed(() => (scoreA.value.total / maxTotal.value) * 100);
const progressB = computed(() => (scoreB.value.total / maxTotal.value) * 100);

watch(
  () => props.battling,
  (b) => {
    if (b) {
      animKey.value++;
      const cmp = compareSpecificity(scoreA.value, scoreB.value);
      if (cmp > 0) {
        result.value = "A";
        tiltAngle.value = -12;
      } else if (cmp < 0) {
        result.value = "B";
        tiltAngle.value = 12;
      } else {
        result.value = "tie";
        tiltAngle.value = 0;
      }
    } else {
      result.value = null;
      tiltAngle.value = 0;
    }
  },
  { immediate: true },
);

const beamStyle = computed(() => ({
  transform: `rotate(${tiltAngle.value}deg)`,
  transition: props.battling
    ? "transform 1s cubic-bezier(0.34, 1.56, 0.64, 1)"
    : "transform 0.5s ease-out",
}));
</script>

<template>
  <div class="relative w-full py-4">
    <div class="flex justify-center mb-6">
      <div class="relative w-full max-w-lg h-64 flex items-end justify-center">
        <div class="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-40">
          <div
            class="w-full h-full bg-gradient-to-t from-arena-gold/40 to-arena-gold/10 rounded-t-sm border border-arena-gold/30"
          ></div>
          <div
            class="absolute -bottom-2 left-1/2 -translate-x-1/2 w-20 h-3 bg-gradient-to-b from-arena-gold/50 to-arena-gold/20 rounded-full border border-arena-gold/40 shadow-neon-gold"
          ></div>
        </div>

        <div
          :key="'beam-' + animKey"
          class="absolute bottom-32 left-1/2 -translate-x-1/2 origin-center"
          :style="beamStyle"
        >
          <svg
            width="500"
            height="100"
            viewBox="0 0 500 100"
            class="overflow-visible"
          >
            <defs>
              <linearGradient id="beamGrad" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stop-color="#00f0ff" stop-opacity="0.8" />
                <stop offset="50%" stop-color="#ffb800" stop-opacity="0.9" />
                <stop offset="100%" stop-color="#ff00aa" stop-opacity="0.8" />
              </linearGradient>
              <filter id="glow">
                <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>

            <rect
              x="10"
              y="44"
              width="480"
              height="12"
              rx="6"
              fill="url(#beamGrad)"
              filter="url(#glow)"
            />

            <circle
              cx="250"
              cy="50"
              r="12"
              fill="#ffb800"
              filter="url(#glow)"
            />
            <circle cx="250" cy="50" r="6" fill="#0a0a1a" />

            <line
              x1="70"
              y1="56"
              x2="70"
              y2="80"
              stroke="#00f0ff"
              stroke-width="2"
              stroke-dasharray="3,3"
              opacity="0.6"
            />
            <line
              x1="430"
              y1="56"
              x2="430"
              y2="80"
              stroke="#ff00aa"
              stroke-width="2"
              stroke-dasharray="3,3"
              opacity="0.6"
            />

            <rect
              x="20"
              y="75"
              width="100"
              height="22"
              rx="4"
              fill="rgba(0,240,255,0.1)"
              stroke="rgba(0,240,255,0.5)"
              stroke-width="1"
            />
            <rect
              x="380"
              y="75"
              width="100"
              height="22"
              rx="4"
              fill="rgba(255,0,170,0.1)"
              stroke="rgba(255,0,170,0.5)"
              stroke-width="1"
            />
          </svg>

          <div
            class="absolute -top-2 left-[20px] w-[100px] text-center animate-float"
            :style="{ animationDelay: '0s' }"
          >
            <div
              class="font-display font-black text-2xl"
              :class="
                result === 'A'
                  ? 'neon-text-cyan'
                  : result === 'B' || result === 'tie'
                    ? 'text-arena-muted'
                    : 'neon-text-cyan'
              "
            >
              {{ scoreA.valid ? scoreA.total : "?" }}
            </div>
          </div>
          <div
            class="absolute -top-2 right-[20px] w-[100px] text-center animate-float"
            :style="{ animationDelay: '0.3s' }"
          >
            <div
              class="font-display font-black text-2xl"
              :class="
                result === 'B'
                  ? 'neon-text-pink'
                  : result === 'A' || result === 'tie'
                    ? 'text-arena-muted'
                    : 'neon-text-pink'
              "
            >
              {{ scoreB.valid ? scoreB.total : "?" }}
            </div>
          </div>
        </div>

        <div
          v-if="result"
          class="absolute top-0 left-1/2 -translate-x-1/2 animate-scale-in"
          :key="'result-' + animKey"
        >
          <div
            v-if="result === 'tie'"
            class="px-6 py-3 rounded-full bg-arena-panel border-2 border-arena-gold/60 shadow-neon-gold"
          >
            <span
              class="neon-text-gold font-display font-black text-lg tracking-widest flex items-center gap-2"
            >
              <span>⚖️</span> 平局
            </span>
          </div>
          <div
            v-else
            class="px-6 py-3 rounded-full bg-arena-panel border-2"
            :class="
              result === 'A'
                ? 'border-arena-cyan/60 shadow-neon-cyan'
                : 'border-arena-pink/60 shadow-neon-pink'
            "
          >
            <span
              class="font-display font-black text-lg tracking-widest flex items-center gap-2"
              :class="result === 'A' ? 'neon-text-cyan' : 'neon-text-pink'"
            >
              <span>🏆</span> 选手 {{ result }} 胜出！
            </span>
          </div>
        </div>
        <div
          v-else-if="!battling"
          class="absolute top-2 left-1/2 -translate-x-1/2 text-arena-muted text-xs font-mono tracking-widest animate-fade-in"
        >
          ⚔️ 点击对决按钮开始
        </div>
      </div>
    </div>

    <div class="space-y-3 animate-fade-in" style="animation-delay: 0.2s">
      <div>
        <div class="flex items-center justify-between mb-1.5 px-1">
          <span class="font-mono text-xs neon-text-cyan font-semibold"
            >选手 A</span
          >
          <span class="font-mono text-xs text-arena-muted">
            ({{ scoreA.a }}, {{ scoreA.b }}, {{ scoreA.c }})
          </span>
        </div>
        <div
          class="h-3 rounded-full bg-arena-panel/60 overflow-hidden border border-white/5"
        >
          <div
            class="h-full rounded-full transition-all duration-1000 ease-out"
            :style="{
              width: `${progressA}%`,
              background:
                'linear-gradient(90deg, rgba(0,240,255,0.8), rgba(0,240,255,1))',
              boxShadow:
                result === 'A' ? '0 0 15px rgba(0,240,255,0.6)' : 'none',
            }"
          ></div>
        </div>
      </div>

      <div>
        <div class="flex items-center justify-between mb-1.5 px-1">
          <span class="font-mono text-xs neon-text-pink font-semibold"
            >选手 B</span
          >
          <span class="font-mono text-xs text-arena-muted">
            ({{ scoreB.a }}, {{ scoreB.b }}, {{ scoreB.c }})
          </span>
        </div>
        <div
          class="h-3 rounded-full bg-arena-panel/60 overflow-hidden border border-white/5"
        >
          <div
            class="h-full rounded-full transition-all duration-1000 ease-out"
            :style="{
              width: `${progressB}%`,
              background:
                'linear-gradient(90deg, rgba(255,0,170,0.8), rgba(255,0,170,1))',
              boxShadow:
                result === 'B' ? '0 0 15px rgba(255,0,170,0.6)' : 'none',
            }"
          ></div>
        </div>
      </div>
    </div>
  </div>
</template>
