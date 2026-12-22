import { test, expect } from '@playwright/test';
import { WordCounterPage } from '../pages/WordCounterPage';

test.describe('Keyword Density', () => {
    let wordCounter: WordCounterPage;

    test.beforeEach(async ({ page }) => {
        wordCounter = new WordCounterPage(page);
        await wordCounter.goto();
    });

    test('muestra las 3 palabras más repetidas con sus repeticiones', async () => {
        // farmatodo x4, salud x3, cuida x2, tu x1 (cantidades distintas, sin empates)
        await wordCounter.typeText(
            'farmatodo farmatodo farmatodo farmatodo salud salud salud cuida cuida tu',
        );

        await expect
            .poll(async () => wordCounter.getTopKeywords(), {
                message: 'El top 3 de Keyword Density no coincide',
            })
            .toEqual([
                { word: 'farmatodo', count: 4 },
                { word: 'salud', count: 3 },
                { word: 'cuida', count: 2 },
            ]);
    });

    test('no distingue mayúsculas de minúsculas', async () => {
        // Farmatodo, FARMATODO y farmatodo cuentan como la misma palabra
        await wordCounter.typeText('Farmatodo FARMATODO farmatodo salud salud cuida');

        await expect
            .poll(async () => wordCounter.getTopKeywords(), {
                message: 'Las mayúsculas generaron palabras distintas en Keyword Density',
            })
            .toEqual([
                { word: 'farmatodo', count: 3 },
                { word: 'salud', count: 2 },
                { word: 'cuida', count: 1 },
            ]);
    });

    test('excluye stop words en inglés del top 3', async () => {
        // "the" es la más repetida (x4) pero es stop word: no debería aparecer
        await wordCounter.typeText('the the the the cat cat cat dog dog bird');

        await expect
            .poll(async () => wordCounter.getTopKeywords(), {
                message: 'Una stop word en inglés apareció en el top 3',
            })
            .toEqual([
                { word: 'cat', count: 3 },
                { word: 'dog', count: 2 },
                { word: 'bird', count: 1 },
            ]);
    });

    test('no excluye palabras en español que no son comunes', async () => {
        // Defecto: "luna" se filtra como palabra común y no aparece. Ver reporte de fallas.
        await wordCounter.typeText('luna luna luna gato gato sol');

        await expect
            .poll(async () => wordCounter.getTopKeywords(), {
                message: 'La palabra "luna" fue excluida de Keyword Density',
            })
            .toEqual([
                { word: 'luna', count: 3 },
                { word: 'gato', count: 2 },
                { word: 'sol', count: 1 },
            ]);
    });
});