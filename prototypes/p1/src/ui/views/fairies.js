// Fairies: pick a guide; preview shows identical hints in each fairy's voice.
import { h } from '../../../../shared/dom.js';
import { fairySprite } from '../sprites.js';
import { pageHead, pxButton, createFairyBox } from '../components.js';
import { fairyLine, hintText, MAX_HINT } from '../../../../engine/hints.js';

export function fairiesView(app) {
  const box = createFairyBox(app);
  return {
    id: 'fairies',
    onShow() {
      box.say(app.line('greet'));
    },
    render() {
      const { t } = app;
      const chosen = app.fairy();
      const left = h('div', { class: 'page-inner' },
        pageHead('精', t('f.title')),
        h('div', { class: 'fairy-cards' },
          app.pack.fairies.map((f) => h('article', { class: `fairy-card px-box ${f.id === chosen.id ? 'chosen' : ''}` },
            h('div', { class: 'fc-portrait' }, fairySprite(f, 5)),
            h('div', {},
              h('h3', { class: 'px-sub' }, `${f.kanji} ${f.name}`),
              h('p', { class: 'motto' }, f.motto),
              f.id === chosen.id
                ? h('span', { class: 'badge' }, t('f.chosen'))
                : pxButton(t('f.choose'), () => {
                  app.setFairy(f.id);
                  box.say(app.line('greet'));
                  app.repaint();
                }))))));

      const sample = app.pack.trials[0];
      const right = h('div', { class: 'page-inner' },
        pageHead('声', t('f.same')),
        h('p', { class: 'note' }, t('f.note')),
        h('p', { class: 'sample' }, h('b', {}, `${t('f.sample')}: `), sample.prompt, ' ', h('code', {}, sample.code?.split('\n').pop() ?? '')),
        h('ol', { class: 'voice-lines' },
          Array.from({ length: MAX_HINT }, (_, i) => h('li', {},
            h('span', { class: 'rung on' }, String(i + 1)),
            h('span', {}, fairyLine(chosen, `hint${i + 1}`, { hint: hintText(sample, i + 1) }))))),
        h('h3', { class: 'px-sub' }, t('f.log')),
        h('p', { class: 'note' },
          `${t('g.independent')}: ${app.progress.stats.independent} · ${t('g.assisted')}: ${app.progress.stats.assisted}`),
        h('div', { class: 'spacer' }),
        box.el);
      return { left, right };
    },
  };
}
