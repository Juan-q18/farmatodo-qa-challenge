import { test, expect } from '@playwright/test';
import { WordCounterPage } from '../pages/WordCounterPage';

test.describe('Conteo de palabras', () => {
    let wordCounter: WordCounterPage;

    test.beforeEach(async ({ page }) => {
        wordCounter = new WordCounterPage(page);
        await wordCounter.goto();
    });

    test('cuenta correctamente las palabras de un texto simple', async () => {
        await wordCounter.typeText('farmatodo cuida tu salud');

        await expect
            .poll(async () => (await wordCounter.getCounts()).words, {
                message: 'El contador de palabras no coincide',
            })
            .toBe(4);
    });

    test('muestra 0 palabras cuando se borra el texto', async () => {
        await wordCounter.typeText('farmatodo cuida tu salud');

        // Primero confirmo que contó las palabras; si no, el 0 del final podría ser el valor inicial
        await expect
            .poll(async () => (await wordCounter.getCounts()).words, {
                message: 'El contador no llegó a contar las palabras antes de borrar',
            })
            .toBe(4);

        await wordCounter.typeText('');

        await expect
            .poll(async () => (await wordCounter.getCounts()).words, {
                message: 'El contador no vuelve a 0 al borrar el texto',
            })
            .toBe(0);
    });

    test('no cuenta espacios extra ni saltos de línea como palabras', async () => {
        await wordCounter.typeText('farmatodo    cuida\n\ntu   salud');

        await expect
            .poll(async () => (await wordCounter.getCounts()).words, {
                message: 'Los espacios o saltos de línea extra se contaron como palabras',
            })
            .toBe(4);
    });

    test('muestra "word" en singular con una sola palabra', async () => {
        await wordCounter.typeText('farmatodo');

        await expect(wordCounter.topCounter, 'Debería decir "1 word" en singular')
            .toHaveText(/^\s*1 word\s/);
    });
});