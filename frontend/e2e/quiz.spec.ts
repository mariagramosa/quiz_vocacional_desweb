import { expect, test } from '@playwright/test'

test('estudante faz o quiz completo e recebe cursos recomendados', async ({ page }) => {
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/curso do CEUB que combina com você/)
  await expect(page.getByText('Servidor e banco de dados online')).toBeVisible()

  await page.getByRole('link', { name: /começar o quiz/i }).click()
  await expect(page).toHaveURL(/\/quiz$/)

  const contador = page.getByText(/^Pergunta \d+ de \d+$/)
  await expect(contador).toHaveText(/^Pergunta 1 de \d+$/)
  const total = Number((await contador.textContent())!.match(/de (\d+)/)![1])
  expect(total).toBeGreaterThan(5)

  for (let numero = 1; numero <= total; numero++) {
    await expect(contador).toHaveText(`Pergunta ${numero} de ${total}`)
    // Botão só libera depois de escolher uma alternativa.
    const avancar = page.getByRole('button', { name: numero === total ? 'Ver meu resultado' : 'Próxima' })
    await expect(avancar).toBeDisabled()
    // Varia a escolha para não dar sempre o mesmo perfil.
    await page.getByRole('radio').nth(numero % 3).check()
    await avancar.click()
  }

  await expect(page).toHaveURL(/\/resultado\/[0-9a-f-]{36}$/)
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(/Seu perfil é [RIASEC]{1,3}/)
  await expect(page.getByRole('heading', { name: 'Cursos com mais afinidade' })).toBeVisible()
  await expect(page.locator('article')).toHaveCount(6)
  await expect(page.getByRole('button', { name: 'Salvar em PDF' })).toBeVisible()

  // O link é compartilhável: abrir de novo mostra o mesmo resultado.
  const perfil = await page.getByRole('heading', { level: 1 }).textContent()
  await page.reload()
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(perfil!)
})

test('o quiz guarda o andamento ao voltar e ao recarregar a página', async ({ page }) => {
  await page.goto('/quiz')
  await page.getByRole('radio').nth(2).check()
  await page.getByRole('button', { name: 'Próxima' }).click()
  await expect(page.getByText(/^Pergunta 2 de/)).toBeVisible()

  await page.reload()
  await expect(page.getByText(/^Pergunta 2 de/)).toBeVisible()
  await page.getByRole('button', { name: /voltar/i }).click()
  await expect(page.getByRole('radio').nth(2)).toBeChecked()
})

test('link de resultado inexistente mostra aviso', async ({ page }) => {
  await page.goto('/resultado/00000000-0000-4000-8000-000000000000')
  await expect(page.getByRole('alert')).toContainText('Resultado não encontrado')
})

test('o quiz funciona só com o teclado', async ({ page, isMobile }) => {
  test.skip(isMobile, 'teclado físico só no desktop')
  await page.goto('/quiz')
  await expect(page.getByText(/^Pergunta 1 de/)).toBeVisible()
  // Tab até a primeira alternativa, seta para escolher outra, Enter para avançar.
  await page.getByRole('radio').first().focus()
  await page.keyboard.press('ArrowDown')
  await expect(page.getByRole('radio').nth(1)).toBeChecked()
  await page.keyboard.press('Enter')
  await expect(page.getByText(/^Pergunta 2 de/)).toBeVisible()
  // O foco vai para o enunciado da nova pergunta (leitores de tela o anunciam).
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()
})
