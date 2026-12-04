import '@testing-library/jest-dom/vitest'

// jsdom não implementa rolagem de janela.
window.scrollTo = () => {}
