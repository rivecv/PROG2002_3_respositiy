import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    redirect: '/loading'
  },
  {
    path: '/loading',
    name: 'Loading',
    component: () => import('../components/loading.vue')
  },
  {
    path: '/index',
    name: 'Index',
    component: () => import('../view/Index.vue'),
    children: [
      {
        path: 'charity/:id',
        name: 'CharityDetail',
        component: () => import('../view/CharityDetail.vue'),
        props: route => ({
          id: route.params.id,
          encryptedPosition: route.query.pos || null
        })
      }
    ]
  },
  {
    path: '/explore',
    name: 'Explore',
    component: () => import('../view/Explore.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router