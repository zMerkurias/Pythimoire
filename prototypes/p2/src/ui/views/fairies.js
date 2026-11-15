// Fairies: three guides in lantern-lit alcoves; the right page proves the help is identical.
import { h } from '../../../../shared/dom.js';
import { fairyHD } from '../../kit/sprites.js';
import { leftHeader, createVoice, hintCard, pxButton, seal } from '../parts.js';
import { fairyLine, hintText, MAX_HINT } from '../../../../engine/hints.js';

export function fairiesView(app) {
  const voice = createVoice();
  return {
    id: 'fairies',
    onShow() { voice.say(app.line('greet')); },
    render() {
      const { t } = app;
      const chosen = app.fairy();
      const left = h('div', { class: 'page-inner' },
        leftHeader(app, t('f.title').toUpperCase()),
        h('div', { class: 'alcoves' }, app.pack.fairies.map((f) => h('article', { class: `alcove ${f.id === chosen.id ? 'chosen' : ''}` },
          h('div', { class: 'arch' }, h('span', { class: 'lantern l' }), h('span', { class: 'lantern r' }), fairyHD(f, 4)),
          h('h3', {}, h('span', { class: 'kanji' }, f.kanji), ' ', f.name),
          h('p', { class: 'muted small' }, f.motto),
          f.id === chosen.id
            ? h('span', { class: 'badge' }, t('f.chosen'))
            : pxButton(t('f.choose'), () => { app.setFairy(f.id); voice.say(app.line('greet')); app.repaint(); })))));

      const sample = app.pack.trials[0];
      const right = h('div', { class: 'page-inner' },
        h('div', { class: 'entry-head' }, seal('声', 'big'), h('h1', { class: 'chapter-title' }, t('p2.voice'))),
        h('p', { class: 'chapter-blurb' }, t('f.note')),
        h('div', { class: 'fr fr-quiet sample' }, h('b', {}, `${t('f.sample')}: `), sample.prompt, ' ', h('code', {}, sample.code.split('\n').pop())),
        h('ol', { class: 'voice-lines' }, Array.from({ length: MAX_HINT }, (_, i) => h('li', {},
          h('span', { class: 'lv' }, String(i + 1)),
          h('span', {}, fairyLine(chosen, `hint${i + 1}`, { hint: hintText(sample, i + 1) }))))),
        h('p', { class: 'muted' }, `${t('f.log')}: ${t('g.independent')} ${app.progress.stats.independent} · ${t('g.assisted')} ${app.progress.stats.assisted}`),
        h('div', { class: 'spacer' }),
        hintCard(app, voice, { level: 0 }));
      return { left, right };
    },
  };
}
