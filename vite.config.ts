import { defineConfig, loadEnv, type Plugin } from 'vite'
import path from 'path'
import { bodyLimit, reportLimit } from './server/consult.js'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { prerenderMarketingPages } from './scripts/prerender'
import { createLocalDiagnosisMiddleware, legacyPublicHospitalSource, redactPublicHospitalNames } from './scripts/free-diagnosis-guard.mjs'

const SITE_URL = 'https://www.lsconsulting.co.kr'

/** Figma Make emits `figma:asset/...` imports; resolve to a local placeholder for Vite. */
function figmaAssetFallback(): Plugin {
  const virtualPrefix = '\0figma-asset:'
  return {
    name: 'figma-asset-fallback',
    resolveId(id) {
      if (id.startsWith('figma:asset/')) {
        return virtualPrefix + id.slice('figma:asset/'.length)
      }
    },
    load(id) {
      if (id.startsWith(virtualPrefix)) {
        return `export default ${JSON.stringify('/figma-placeholder.png')}`
      }
    },
  }
}

function devApiRoutes(env:Record<string,string>): Plugin {
  return {
    name:'ls-consult-development',
    apply:'serve',
    configureServer(server) {
      for (const key of ['OPENAI_API_KEY','OPENAI_MODEL','RESEND_API_KEY','LEAD_NOTIFY_TO','LEAD_FROM_EMAIL','ALLOWED_ORIGINS']) {
        if (env[key] !== undefined) process.env[key] ??= env[key]
      }
      server.middlewares.use(async (req,res,next)=>{
        const route = req.url?.split('?')[0]
        if (route !== '/api/ai-consult' && route !== '/api/ai-consult-close' && route !== '/api/lead') return next()
        try {
          const chunks:Buffer[] = []
          let size = 0
          for await (const chunk of req) {
            size += chunk.length
            if (size > (route==='/api/ai-consult-close' ? reportLimit : bodyLimit)) {
              res.writeHead(400,{'Content-Type':'application/json'})
              res.end(JSON.stringify({error:'invalid_input',message:'요청 본문이 너무 깁니다.'}))
              return
            }
            chunks.push(chunk)
          }
          const {default:handler} = await server.ssrLoadModule(path.resolve(__dirname,'.'+route+'.ts'))
          const api = {
            setHeader:(key:string,value:string)=>res.setHeader(key,value),
            status(code:number){res.statusCode=code;return api},
            json(data:unknown){res.setHeader('Content-Type','application/json; charset=utf-8');res.end(JSON.stringify(data))}
          }
          const raw = Buffer.concat(chunks).toString()
          let body
          try {body=JSON.parse(raw)} catch {body=null}
          await handler({headers:req.headers,method:req.method,socket:req.socket,body},api)
        } catch {
          res.writeHead(500,{'Content-Type':'application/json'})
          res.end(JSON.stringify({error:'upstream_failed'}))
        }
      })
    }
  }
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      devApiRoutes(env),
      figmaAssetFallback(),
      {
        name: 'free-diagnosis-guard',
        enforce: 'pre',
        transform(source, id) {
          if (!legacyPublicHospitalSource.test(id.split('?')[0])) return
          const safe = redactPublicHospitalNames(source)
          return safe === source ? undefined : { code: safe, map: null }
        },
        configureServer(server) {
          server.middlewares.use(createLocalDiagnosisMiddleware())
        },
        configurePreviewServer(server) {
          server.middlewares.use(createLocalDiagnosisMiddleware())
        },
      },
      { name: 'prerender-medical-marketing', apply: 'build', writeBundle: { sequential: true, order: 'post', handler: () => prerenderMarketingPages(__dirname) } },
      // The React and Tailwind plugins are both required for Make, even if
      // Tailwind is not being actively used – do not remove them
      react(),
      tailwindcss(),
    ],
    resolve: {
      alias: {
        // Alias @ to the src directory
        '@': path.resolve(__dirname, './src'),
      },
    },

    // File types to support raw imports. Never add .css, .tsx, or .ts files to this.
    assetsInclude: ['**/*.svg', '**/*.csv'],

    server: {
      fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/scripts/free-diagnosis-guard.mjs'] },
      port: 5174,
      proxy: {
        '/api/claude': {
          target: 'https://api.anthropic.com',
          changeOrigin: true,
          rewrite: (path) => path.replace(/^\/api\/claude/, '/v1/messages'),
          configure: (proxy) => {
            proxy.on('proxyReq', (proxyReq) => {
              proxyReq.setHeader('x-api-key', env.ANTHROPIC_API_KEY)
              proxyReq.setHeader('anthropic-version', '2023-06-01')
              proxyReq.setHeader('content-type', 'application/json')
            })
          }
        },
      },
    },
  }
})
