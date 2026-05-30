<template>
  <Teleport to="body">
    <Transition name="fade">
      <div class="modal-overlay" v-if="show" @click.self="$emit('close')">
        <div class="modal">
          <div class="modal-header">
            <h3>{{ title }}</h3>
            <button class="btn-close" @click="$emit('close')">✕</button>
          </div>
          <div class="modal-body">
            <slot></slot>
          </div>
          <div class="modal-footer">
            <slot name="footer"></slot>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script>
export default {
  name: 'AppModal',
  props: {
    show:  { type: Boolean, default: false },
    title: { type: String,  default: 'Modal' }
  },
  emits: ['close']
}
</script>

<style scoped>
.fade-enter-active, .fade-leave-active { transition: opacity .2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
