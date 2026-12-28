'use strict';
const { withBrowser, promptSession, allowedUrl, checkHost } = require('./browser');
const TRELLO = ['trello.com', 'www.trello.com'];
const TODOIST = ['todoist.com', 'app.todoist.com', 'www.todoist.com'];

function cleanCards(cards, limit = 5) {
  return cards.map(text => text.trim()).filter(Boolean).slice(0, limit);
}

async function main() {
  require('dotenv').config();
  const board = allowedUrl(process.env.TRELLO_BOARD_URL || '', TRELLO);
  const cardSelector = process.env.TRELLO_CARD_SELECTOR || 'a.list-card, [data-testid="card-name"]';
  const taskSelector = process.env.TODOIST_TASK_SELECTOR || '.ProseMirror[contenteditable="true"]';
  const apply = process.argv.includes('--apply');
  const rl = promptSession();
  try {
    await withBrowser(async page => {
      await page.goto(board.href, { waitUntil: 'domcontentloaded' });
      await rl.question('Inicia sesión en Trello y abre el tablero. Pulsa Enter cuando esté listo. ');
      await checkHost(page, TRELLO);
      await page.waitForSelector(cardSelector, { visible: true });
      const cards = cleanCards(await page.$$eval(cardSelector, els =>
        els.map(el => el.textContent || '')));
      if (!cards.length) throw new Error('No se encontraron tarjetas.');
      console.log('Tarjetas seleccionadas:\n' + cards.map((c, i) => (i + 1) + '. ' + c).join('\n'));
      if (!apply) return;
      await page.goto('https://todoist.com/auth/login', { waitUntil: 'domcontentloaded' });
      await rl.question('Inicia sesión en Todoist y abre el proyecto de destino. Pulsa Enter. ');
      await checkHost(page, TODOIST);
      const confirmation = await rl.question('¿Crear estas tareas en el destino actual? Escribe SI para confirmar: ');
      if (confirmation.trim().toUpperCase() !== 'SI') return;
      for (const card of cards) {
        await checkHost(page, TODOIST);
        const composer = await page.$(taskSelector);
        if (!composer || !(await composer.isVisible())) await page.keyboard.press('q');
        await page.waitForSelector(taskSelector, { visible: true });
        await page.type(taskSelector, card);
        await page.keyboard.press('Enter');
        // Todoist may keep the composer open for the next task.
        await page.waitForFunction(selector => {
          const el = document.querySelector(selector);
          return !el || !el.textContent.trim() || !el.getClientRects().length;
        }, {}, taskSelector);
      }
      console.log('Se enviaron ' + cards.length + ' tareas. Verifica el destino en Todoist.');
    });
  } finally {
    rl.close();
  }
}

if (require.main === module) {
  main().catch(() => { console.error('No se completó la operación. Revisa la URL, la sesión y los selectores. Si ya se enviaron tareas, verifica antes de repetir.'); process.exitCode = 1; });
}
module.exports = { cleanCards };
