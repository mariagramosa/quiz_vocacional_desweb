import { expect, test } from '@playwright/test'
import { ADMIN } from './ajuda'

test.describe('painel do administrador', () => {
  test.skip(!ADMIN.email || !ADMIN.senha, 'defina ADMIN_EMAIL e ADMIN_SENHA para testar o painel')

  test('sem login, o painel manda para a tela de entrar', async ({ page }) => {
    await page.goto('/admin/cursos')
    await expect(page).toHaveURL(/\/admin\/login$/)
  })

  test('a API recusa as rotas de admin sem token', async ({ request }) => {
    expect((await request.get('/api/admin/resumo')).status()).toBe(401)
    expect((await request.get('/api/admin/cursos')).status()).toBe(401)
  })

  test('login errado mostra erro; login certo abre o painel; sair encerra a sessão', async ({ page }) => {
    await page.goto('/admin/login')
    await page.getByLabel('E-mail').fill(ADMIN.email)
    await page.getByLabel('Senha').fill('senha-errada-de-teste')
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page.getByRole('alert')).toHaveText('E-mail ou senha inválidos')

    await page.getByLabel('Senha').fill(ADMIN.senha)
    await page.getByRole('button', { name: 'Entrar' }).click()
    await expect(page).toHaveURL(/\/admin$/)
    await expect(page.getByText(/^Conectado como /)).toBeVisible()
    await expect(page.getByText('Quizzes respondidos')).toBeVisible()

    await page.getByRole('link', { name: 'Cursos' }).last().click()
    await expect(page.getByRole('button', { name: 'Editar Medicina', exact: true })).toBeVisible()
    await page.getByRole('link', { name: 'Perguntas' }).click()
    await expect(page.getByRole('button', { name: 'Nova pergunta' })).toBeVisible()

    await page.getByRole('button', { name: 'Sair' }).click()
    await expect(page).toHaveURL(/\/admin\/login$/)
    await page.goto('/admin')
    await expect(page).toHaveURL(/\/admin\/login$/)
  })
})
