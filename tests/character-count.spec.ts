import { test, expect } from '@playwright/test';
import { WordCounterPage } from '../pages/WordCounterPage';

test.describe('Conteo de caracteres', () => {
    let wordCounter: WordCounterPage;

    test.beforeEach(async ({ page }) => {
        wordCounter = new WordCounterPage(page);
        await wordCounter.goto();
    });

    test('cuenta letras y espacios de un texto simple', async () => {
        // 21 letras + 3 espacios = 24
        await wordCounter.typeText('farmatodo cuida tu salud');

        await expect
            .poll(async () => (await wordCounter.getCounts()).characters, {
                message: 'El contador de caracteres no coincide',
            })
            .toBe(24);
    });

    test('no cuenta los saltos de línea como caracteres', async () => {
        // 9 + 5 letras = 14, el salto de línea no suma
        await wordCounter.typeText('farmatodo\ncuida');

        await expect
            .poll(async () => (await wordCounter.getCounts()).characters, {
                message: 'El salto de línea se contó como carácter',
            })
            .toBe(14);
    });

    test('cuenta números y signos de puntuación', async () => {
        // 'Farmatodo 24/7, cuida tu salud!' = 31 caracteres
        await wordCounter.typeText('Farmatodo 24/7, cuida tu salud!');

        await expect
            .poll(async () => (await wordCounter.getCounts()).characters, {
                message: 'Los números o signos de puntuación no se contaron bien',
            })
            .toBe(31);
    });

    test('cuenta un emoji como un solo carácter', async () => {
        // Defecto: el sitio cuenta 7 (el emoji como 2). Ver reporte de fallas.
        // 'hola' (4) + espacio (1) + emoji (1) = 6
        await wordCounter.typeText('hola 😀');

        await expect
            .poll(async () => (await wordCounter.getCounts()).characters, {
                message: 'El emoji se cuenta como más de un carácter',
            })
            .toBe(6);
    });
    test('lee correctamente contadores de más de mil caracteres', async () => {
        // 200 palabras de 9 letras + 199 espacios = 1999 caracteres
        const text = 'farmatodo '.repeat(200).trim();
        await wordCounter.typeText(text);

        await expect
            .poll(async () => (await wordCounter.getCounts()).characters, {
                message: 'No se leyó bien un contador con separador de miles',
            })
            .toBe(1999);
    });
});