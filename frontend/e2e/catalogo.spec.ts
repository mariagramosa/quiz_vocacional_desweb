import { expect, test } from '@playwright/test'

test('catálogo lista os cursos e filtra por texto e por perfil', async ({ page }) => {
  await page.goto('/cursos')
  const contagem = page.getByText(/cursos? encontrados?$/)
  await expect(contagem).toHaveText(/^\d+ cursos encontrados$/)
  const total = Number((await contagem.textContent())!.split(' ')[0])
  expect(total).toBeGreaterThanOrEqual(20)

  // Busca sem acento encontra o nome com acento.
  await page.getByLabel('Buscar curso').fill('ciencia da computacao')
  await expect(page.getByRole('heading', { name: 'Ciência da Computação' })).toBeVisible()
  await expect(contagem).toHaveText('1 curso encontrado')

  await page.getByLabel('Buscar curso').fill('')
  await page.getByLabel('Perfil').selectOption('S')
  await expect(page.getByRole('heading', { name: 'Psicologia' })).toBeVisible()
  await expect(page.getByRole('heading', { name: 'Engenharia Civil' })).toHaveCount(0)
})

test('página oficial do curso abre em nova aba com rel seguro', async ({ page }) => {
  await page.goto('/cursos')
  const link = page.getByRole('link', { name: /Página oficial do curso Direito/ })
  await expect(link).toHaveAttribute('target', '_blank')
  await expect(link).toHaveAttribute('rel', /noopener/)
  await expect(link).toHaveAttribute('href', /^https:\/\/www\.uniceub\.br\//)
})

test('endereço inexistente mostra a página 404 do site', async ({ page }) => {
  await page.goto('/nao-existe')
  await expect(page.getByRole('heading', { name: 'Página não encontrada' })).toBeVisible()
})
