// Fuerza la detección de tipos de Vue
import type { ComponentPublicInstance } from 'vue';

declare module 'vue' {
  export type ComputedRef<T> = ComponentPublicInstance['$computed'];
  export type Ref<T> = ComponentPublicInstance['$ref'];
}