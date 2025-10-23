/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // Configurações para melhor compatibilidade com Netlify
  // output: 'export',  // ❌ Comentado - incompatível com rotas de API
  trailingSlash: true,
  images: {
    unoptimized: true,
  },
  // Asset prefix para recursos estáticos
  assetPrefix: process.env.NODE_ENV === 'production' ? '/' : '',
}

module.exports = nextConfig
