import { type Page, type Locator } from '@playwright/test';

export class WordCounterPage {
    readonly page: Page;
    readonly textArea: Locator;
    readonly topCounter: Locator;
    readonly keywordRows: Locator;

    constructor(page: Page) {
        this.page = page;
        this.textArea = page.locator('#box');
        this.topCounter = page.locator('#top_counter');
        this.keywordRows = page.locator('#kwd-accordion-data .list-group-item');
    }
    async goto() {
        await this.page.goto('/');
    }

    async typeText(text: string) {
        await this.textArea.fill(text);
    }
    async getCounts(): Promise<{ words: number; characters: number }> {
        const text = await this.topCounter.innerText();
        const match = text.match(/([\d,]+)\s+words?\s+([\d,]+)\s+characters?/i);
        if (!match) { throw new Error(`No se pudo leer el contador. Texto encontrado: "${text}"`); }
        // El sitio separa los miles con coma ("1,999"), así que la saco antes de convertir
        return {
            words: Number(match[1].replace(/,/g, '')),
            characters: Number(match[2].replace(/,/g, '')),
        };
    }
    async getTopKeywords(limit = 3): Promise<{ word: string; count: number }[]> {
        const rows = await this.keywordRows.all();
        const keywords: { word: string; count: number }[] = [];

        for (const row of rows.slice(0, limit)) {
            const word = (await row.locator('.word').innerText()).trim();
            const badge = await row.locator('.badge').innerText();
            const count = Number(badge.match(/\d+/)?.[0]);
            keywords.push({ word, count });
        }

        return keywords;
    }
}