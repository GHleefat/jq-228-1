<script setup lang="ts">
import { computed, reactive } from "vue";
import {
  simulateConflict,
  parseDeclarations,
  calculateSpecificity,
  type ConflictRule,
} from "@/utils/specificity";

interface RuleState {
  selector: string;
  declarations: string;
}

const defaultRules: RuleState[] = [
  { selector: "div", declarations: "color: blue; font-size: 14px;" },
  { selector: ".container", declarations: "color: green; padding: 10px;" },
  { selector: "#main.container", declarations: "color: red; font-size: 18px;" },
];

const rules = reactive<RuleState[]>(defaultRules.map((r) => ({ ...r })));

const conflictRules = computed<ConflictRule[]>(() =>
  rules.map((r, i) => ({
    id: `rule-${i}`,
    selector: r.selector,
    declarations: r.declarations,
    order: i,
  })),
);

const simulation = computed(() => simulateConflict(conflictRules.value));

const winningRuleIdsByProperty = computed(() => {
  const map: Record<string, string> = {};
  for (const [prop, info] of Object.entries(simulation.value.resolvedStyles)) {
    map[prop] = info.ruleId;
  }
  return map;
});

function addRule() {
  rules.push({ selector: "", declarations: "" });
}

function removeRule(idx: number) {
  if (rules.length > 1) rules.splice(idx, 1);
}

function moveRule(idx: number, dir: -1 | 1) {
  const target = idx + dir;
  if (target < 0 || target >= rules.length) return;
  const [item] = rules.splice(idx, 1);
  rules.splice(target, 0, item);
}

const previewStyle = computed(() => {
  const styles: Record<string, string> = {};
  for (const [prop, info] of Object.entries(simulation.value.resolvedStyles)) {
    styles[prop] = info.value;
  }
  return styles;
});

function formatProp(prop: string) {
  return prop.replace(/([a-z])([A-Z])/g, "$1-$2").toLowerCase();
}
</script>

<template>
  <div class="card-neon p-6 md:p-7">
    <div class="flex items-center justify-between mb-5">
      <div class="flex items-center gap-3">
        <div
          class="w-10 h-10 rounded-full flex items-center justify-center bg-arena-gold/15 border border-arena-gold/40"
        >
          <span class="text-xl">🎯</span>
        </div>
        <div>
          <h3
            class="font-display font-bold text-lg tracking-wider neon-text-gold"
          >
            样式冲突模拟器
          </h3>
          <p class="text-arena-muted text-xs font-mono mt-0.5">
            多条规则同时作用，看谁笑到最后
          </p>
        </div>
      </div>
      <button
        @click="addRule"
        class="px-4 py-2 rounded-full bg-arena-cyan/10 border border-arena-cyan/40 text-arena-cyan font-display text-xs font-bold tracking-wider hover:bg-arena-cyan/20 transition-all"
      >
        + 添加规则
      </button>
    </div>

    <div class="grid grid-cols-1 lg:grid-cols-5 gap-5">
      <div
        class="lg:col-span-3 space-y-3 max-h-[420px] overflow-y-auto pr-1 scrollbar-thin"
      >
        <div
          v-for="(rule, idx) in rules"
          :key="idx"
          class="relative p-4 rounded-xl border transition-all animate-fade-in"
          :class="
            Object.values(winningRuleIdsByProperty).includes(`rule-${idx}`)
              ? 'bg-arena-gold/8 border-arena-gold/40 shadow-[0_0_20px_rgba(255,184,0,0.12)]'
              : 'bg-arena-panel2/50 border-white/5'
          "
        >
          <div class="flex items-center justify-between mb-3">
            <div class="flex items-center gap-2">
              <span
                class="w-6 h-6 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-[11px] font-display font-bold text-arena-muted"
              >
                {{ idx + 1 }}
              </span>
              <span
                class="text-[11px] font-mono text-arena-muted tracking-wider"
              >
                源码顺序 #{{ idx }}
              </span>
              <span
                class="text-[11px] font-mono px-2 py-0.5 rounded bg-white/5 border border-white/10 text-arena-text"
              >
                ({{ calculateSpecificity(rule.selector).a }},
                {{ calculateSpecificity(rule.selector).b }},
                {{ calculateSpecificity(rule.selector).c }}) =
                {{ calculateSpecificity(rule.selector).total }}
              </span>
            </div>
            <div class="flex items-center gap-1">
              <button
                @click="moveRule(idx, -1)"
                :disabled="idx === 0"
                class="w-7 h-7 rounded-md bg-white/5 border border-white/10 text-arena-muted text-xs hover:bg-white/10 hover:text-arena-text disabled:opacity-30 disabled:cursor-not-allowed transition"
                title="上移"
              >
                ↑
              </button>
              <button
                @click="moveRule(idx, 1)"
                :disabled="idx === rules.length - 1"
                class="w-7 h-7 rounded-md bg-white/5 border border-white/10 text-arena-muted text-xs hover:bg-white/10 hover:text-arena-text disabled:opacity-30 disabled:cursor-not-allowed transition"
                title="下移"
              >
                ↓
              </button>
              <button
                @click="removeRule(idx)"
                :disabled="rules.length <= 1"
                class="w-7 h-7 rounded-md bg-red-500/10 border border-red-500/30 text-red-400 text-xs hover:bg-red-500/20 disabled:opacity-30 disabled:cursor-not-allowed transition"
                title="删除"
              >
                ✕
              </button>
            </div>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-5 gap-2">
            <div class="md:col-span-2">
              <label
                class="text-[10px] font-mono text-arena-muted uppercase tracking-widest mb-1 block"
                >选择器</label
              >
              <input
                v-model="rule.selector"
                type="text"
                class="input-selector py-2 text-sm"
                placeholder=".my-class"
                spellcheck="false"
              />
            </div>
            <div class="md:col-span-3">
              <label
                class="text-[10px] font-mono text-arena-muted uppercase tracking-widest mb-1 block"
                >声明 (属性: 值)</label
              >
              <input
                v-model="rule.declarations"
                type="text"
                class="input-selector py-2 text-sm"
                placeholder="color: red; font-size: 16px;"
                spellcheck="false"
              />
            </div>
          </div>

          <div
            v-if="
              Object.values(winningRuleIdsByProperty).includes(`rule-${idx}`)
            "
            class="mt-3 pt-3 border-t border-arena-gold/20 animate-fade-in"
          >
            <div class="flex items-center gap-2 text-[11px] font-mono">
              <span class="neon-text-gold font-bold">🏆 胜出属性:</span>
              <span
                v-for="(rid, prop) in winningRuleIdsByProperty"
                :key="prop"
                v-show="rid === `rule-${idx}`"
                class="px-2 py-0.5 rounded bg-arena-gold/15 border border-arena-gold/40 text-arena-gold"
              >
                {{ formatProp(prop) }}
              </span>
            </div>
          </div>
        </div>
      </div>

      <div class="lg:col-span-2">
        <div class="p-4 rounded-xl bg-arena-panel2/70 border border-white/10">
          <div class="flex items-center gap-2 mb-4">
            <span class="text-lg">👁️</span>
            <span
              class="font-display font-bold text-sm tracking-wider text-arena-text"
            >
              最终生效样式预览
            </span>
          </div>

          <div
            class="min-h-[140px] p-6 rounded-lg border-2 border-dashed border-arena-cyan/30 bg-gradient-to-br from-arena-bg to-arena-panel2 flex items-center justify-center mb-4"
          >
            <div
              class="text-center max-w-full break-words"
              :style="previewStyle"
            >
              <span class="block text-2xl font-display font-bold mb-1">
                Preview
              </span>
              <span class="text-sm font-mono opacity-80">
                此元素应用最终样式
              </span>
            </div>
          </div>

          <div>
            <p
              class="text-[10px] font-mono text-arena-muted uppercase tracking-widest mb-2"
            >
              最终计算的 CSS
            </p>
            <div
              class="p-3 rounded-lg bg-black/40 border border-white/5 font-mono text-xs leading-relaxed space-y-1 max-h-[140px] overflow-y-auto scrollbar-thin"
            >
              <template
                v-if="Object.keys(simulation.resolvedStyles).length > 0"
              >
                <div
                  v-for="(info, prop) in simulation.resolvedStyles"
                  :key="prop"
                  class="flex items-start gap-2 animate-slide-up"
                >
                  <span class="text-arena-cyan shrink-0"
                    >{{ formatProp(prop) }}:</span
                  >
                  <span class="text-arena-pink">{{ info.value }};</span>
                  <span
                    class="ml-auto text-[10px] text-arena-muted shrink-0"
                    title="来自规则"
                  >
                    /* {{ info.selector || "?" }} */
                  </span>
                </div>
              </template>
              <div v-else class="text-arena-muted italic text-center py-2">
                暂无生效样式
              </div>
            </div>
          </div>
        </div>

        <div
          class="mt-3 p-3 rounded-lg bg-arena-cyan/5 border border-arena-cyan/20"
        >
          <p class="text-[11px] font-mono text-arena-muted leading-relaxed">
            <span class="text-arena-cyan font-bold">💡 规则：</span>
            先比较特异性 (a,b,c)，高者胜出； 特异性相同时，源码顺序靠后的胜出；
            <span class="text-arena-gold">!important</span> 无视一切优先级。
          </p>
        </div>
      </div>
    </div>
  </div>
</template>
