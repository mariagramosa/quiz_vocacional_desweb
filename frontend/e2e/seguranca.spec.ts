import { expect, test } from '@playwright/test'
import { criarResultadoPelaApi } from './ajuda'

// Os mesmos cabeçalhos do vercel.json são aplicados pelo `vite preview` (ver vite.config.ts).
test('site envia os cabeçalhos de segurança, com Content-Security-Policy', async ({ request }) => {
  const resposta = await request.get('/')
  const cabecalhos = resposta.headers()
  expect(cabecalhos['content-security-policy']).toContain("script-src 'self'")
  expect(cabecalhos['content-security-policy']).toContain("frame-ancestors 'none'")
  expect(cabecalhos['x-content-type-options']).toBe('nosniff')
  expect(cabecalhos['x-frame-options']).toBe('DENY')
  expect(cabecalhos['permissions-policy']).toContain('camera=()')
})

test('nenhuma página viola a Content-Security-Policy', async ({ page, request }) => {
  const violacoes: string[] = []
  page.on('console', (mensagem) => {
    if (mensagem.type() === 'error' && /Content Security Policy/i.test(mensagem.text())) {
      violacoes.push(mensagem.text())
    }
  })

  const id = await criarResultadoPelaApi(request, 2)
  const paginas: [string, string | RegExp][] = [
    ['/', 'Servidor e banco de dados online'],
    ['/quiz', /^Pergunta 1 de/],
    [`/resultado/${id}`, 'Cursos com mais afinidade'],
    ['/cursos', /cursos encontrados$/],
    ['/admin/login', 'Acesso restrito à equipe do projeto.'],
  ]
  for (const [caminho, pronto] of paginas) {
    await page.goto(caminho)
    await expect(page.getByText(pronto)).toBeVisible()
  }
  expect(violacoes).toEqual([])
})

test('robots.txt e sitemap.xml são servidos como arquivos (não como a página do site)', async ({
  request,
}) => {
  const robots = await request.get('/robots.txt')
  expect(robots.ok()).toBe(true)
  expect(await robots.text()).toContain('Disallow: /admin')
  const sitemap = await request.get('/sitemap.xml')
  expect(await sitemap.text()).toContain('<urlset')
})
