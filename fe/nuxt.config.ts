// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  runtimeConfig: {
    public: {
      baseUrl: 'http://localhost:8080',
    },
  },
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  modules: ['@nuxt/ui', '@pinia/nuxt', 'pinia-plugin-persistedstate/nuxt', 'nuxt-echarts', '@nuxtjs/seo'],
  echarts: {
    charts: ['BarChart', 'PieChart', 'LineChart'],
    components: ['GridComponent', 'TooltipComponent', 'LegendComponent', 'TitleComponent', 'DataZoomComponent', 'ToolboxComponent'],
    renderer: 'canvas',
  },

  css: ['~/assets/css/main.css'],
  ui: {
    colorMode: false
  },
  build: {
    transpile: ['@unovis/vue', '@unovis/ts'],
  },
  vite: {
    optimizeDeps: {
      include: ['@unovis/ts > striptags'],
    },
  },
  site: {
    url: 'https://www.monetrax.svivanovic.org/',
    name: 'Monetrax',
    description: 'Manage your money inflow and outflow ...',
    defaultLocale: 'en',
  },

  routeRules: {
    // Prerendered at build time
    '/': { prerender: true },
    '/about': { prerender: true },
    '/login': { prerender: true },
    '/register': { prerender: true },

    // Private pages: client-side only
    '/dashboard/**': { ssr: false, robots: false },
    '/alerts/**': { ssr: false, robots: false },
    '/categories/**': { ssr: false, robots: false },
    '/profile/**': { ssr: false, robots: false },
    '/accounts/**': { ssr: false, robots: false },
    '/transactions/**': { ssr: false, robots: false },
  },
  ogImage: { enabled: false },
  robots: {
    groups: [
      {
        userAgent: '*',
        allow: '/',
        disallow: [
          '/dashboard',
          '/accounts',
          '/transactions',
          '/alerts',
          '/categories',
          '/profile'
        ],
      },
    ],
  },

  sitemap: {
    exclude: [
      '/dashboard/**',
      '/accounts/**',
      '/transactions/**',
      '/alerts/**',
      '/categories/**',
      '/profile/**'
    ],
  },
})
