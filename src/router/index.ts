import { createRouter, createWebHistory, RouteRecordRaw } from 'vue-router'
import { useUserStore } from '@/store/modules/user'

const routes: RouteRecordRaw[] = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/login/index.vue'),
    meta: { title: '登录' }
  },
  {
    path: '/register',
    name: 'Register',
    component: () => import('@/views/register/index.vue'),
    meta: { title: '注册' }
  },
  {
    path: '/',
    component: () => import('@/layout/index.vue'),
    redirect: '/home',
    children: [
      {
        path: 'home',
        name: 'Home',
        component: () => import('@/views/home/index.vue'),
        meta: { title: '首页', icon: 'HomeFilled' }
      },
      {
        path: 'image-recognition',
        name: 'ImageRecognition',
        component: () => import('@/views/image-recognition/index.vue'),
        meta: { title: '图像识别中心', icon: 'Picture' }
      },
      {
        path: 'disease-recognition',
        name: 'DiseaseRecognition',
        component: () => import('@/views/disease-recognition/index.vue'),
        meta: { title: '病害智能识别', icon: 'View' }
      },
      {
        path: 'disease-management',
        name: 'DiseaseManagement',
        component: () => import('@/views/disease-management/index.vue'),
        meta: { title: '病害诊治管理', icon: 'Tools' }
      },
      {
        path: 'disease-archive',
        name: 'DiseaseArchive',
        component: () => import('@/views/disease-archive/index.vue'),
        meta: { title: '病害历史档案', icon: 'Folder' }
      },
      {
        path: 'monitor-warning',
        name: 'MonitorWarning',
        component: () => import('@/views/monitor-warning/index.vue'),
        meta: { title: '监测与预警', icon: 'AlarmClock' }
      },
      {
        path: 'statistics-report',
        name: 'StatisticsReport',
        component: () => import('@/views/statistics-report/index.vue'),
        meta: { title: '统计分析报表', icon: 'DataLine' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

router.beforeEach((to, _from, next) => {
  const userStore = useUserStore()
  document.title = `${to.meta.title || '隧道裂缝检测系统'}`
  
  if (to.path === '/login' || to.path === '/register') {
    next()
  } else {
    if (userStore.isLoggedIn) {
      next()
    } else {
      next('/login')
    }
  }
})

export default router
