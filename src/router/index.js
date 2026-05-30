import { createRouter, createWebHashHistory } from 'vue-router'
import StokView    from '../views/StokView.vue'
import TrackingView from '../views/TrackingView.vue'
import OrderView   from '../views/OrderView.vue'

const routes = [
  { path: '/',          redirect: '/stok' },
  { path: '/stok',      component: StokView,     name: 'stok' },
  { path: '/tracking',  component: TrackingView,  name: 'tracking' },
  { path: '/order',     component: OrderView,     name: 'order' }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

export default router
