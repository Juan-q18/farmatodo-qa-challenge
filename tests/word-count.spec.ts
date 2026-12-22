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
});