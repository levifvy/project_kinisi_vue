<template>
  <span class="user-avatar" :style="{ width: `${size}px`, height: `${size}px`, fontSize: `${size * 0.4}px` }">
    <img v-if="showPhoto" :src="photoUrl!" :alt="alt" @error="failed = true" />
    <span v-else aria-hidden="true">{{ initials }}</span>
  </span>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';

const props = withDefaults(
  defineProps<{
    name?: string | null;
    email?: string | null;
    photoUrl?: string | null;
    size?: number;
  }>(),
  { size: 36 },
);

// Si la foto no carga, se muestran las iniciales
const failed = ref(false);
watch(
  () => props.photoUrl,
  () => (failed.value = false),
);

const showPhoto = computed(() => Boolean(props.photoUrl) && !failed.value);
const alt = computed(() => `Foto de ${props.name || props.email || 'usuario'}`);

const initials = computed(() => {
  const source = (props.name || props.email?.split('@')[0] || '?').trim();
  const parts = source.split(/[\s._-]+/).filter(Boolean);
  const letters = parts.length > 1 ? parts[0][0] + parts[parts.length - 1][0] : source.slice(0, 2);
  return letters.toUpperCase();
});
</script>

<style scoped>
.user-avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
  overflow: hidden;
  border-radius: 50%;
  background: linear-gradient(135deg, #c75aef 0%, #5a24d1 100%);
  color: #fff;
  font-weight: 700;
  letter-spacing: 0.02em;
  line-height: 1;
  user-select: none;
}

.user-avatar img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
</style>
