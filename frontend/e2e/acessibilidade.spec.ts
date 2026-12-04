import AxeBuilder from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'
import { criarResultadoPelaApi } from './ajuda'

// Verificação automática de acessibilidade (axe-core) com as regras da WCAG 2.1 níveis A e AA.
async function verificarWcag(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  const resumo = violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.map((n) => n.target.join(' ')).join(', ')}`)
  expect(resumo, 'violações de acessibilidade').toEqual([])
}

const PAGINAS = [
  { nome: 'início', caminho: '/', pronto: 'Servidor e banco de dados online' },
  { nome: 'quiz', caminho: '/quiz', pronto: /^Pergunta 1 de/ },
  { nome: 'catálogo', caminho: '/cursos', pronto: /cursos encontrados$/ },
  { nome: 'login do admin', caminho: '/admin/login', pronto: 'Acesso restrito à equipe do projeto.' },
]

for (const { nome, caminho, pronto } of PAGINAS) {
  test(`página ${nome} sem violações WCAG 2.1 AA`, async ({ page }) => {
    await page.goto(caminho)
    await expect(page.getByText(pronto)).toBeVisible()
    await verificarWcag(page)
  })
}

test('página de resultado sem violações WCAG 2.1 AA', async ({ page, request }) => {
  const id = await criarResultadoPelaApi(request, 1)
  await page.goto(`/resultado/${id}`)
  await expect(page.getByRole('heading', { name: 'Cursos com mais afinidade' })).toBeVisible()
  await verificarWcag(page)
})

test('página tem idioma, título e link para pular ao conteúdo', async ({ page, isMobile }) => {
  await page.goto('/')
  await expect(page.locator('html')).toHaveAttribute('lang', 'pt-BR')
  await expect(page).toHaveTitle(/Quiz Vocacional CEUB/)
  test.skip(isMobile, 'Tab só no desktop')
  await page.keyboard.press('Tab')
  const pular = page.getByRole('link', { name: 'Pular para o conteúdo' })
  await expect(pular).toBeFocused()
  await expect(pular).toBeVisible()
})
