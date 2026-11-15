// Grimoire home: frontispiece and rank on the left, Chronicle on the right.
import { h } from '../../../../shared/dom.js';
import { icon } from '../../kit/sprites.js';
import { leftHeader, landscape, rankCard, sealButton, pxButton, seal } from '../parts.js';

export function homeView(app) {
  return {
    id: 'home',
    render() {
      const { t } = app;
      const p = app.progress;
      const stat = (v, label) => h('div', { class: 'stat' }, h('b', {}, String(v)), h('span', {}, label));
      const left = h('div', { class: 'page-inner' },
        leftHeader(app, t('p2.artOf', { x: 'study' }).toUpperCase()),
        h('div', { class: 'frontis tall' }, landscape(app, 4)),
        h('h1', { class: 'chapter-title big' }, 'Pythimoire'),
        h('p', { class: 'chapter-blurb' }, t('p2.home.lead')),
        rankCard(app),
        h('div', { class: 'stats' },
          stat(p.stats.answered, t('g.answered')),
          stat(p.stats.independent, t('g.independent')),
          stat(p.stats.assisted, t('g.assisted')),
          stat(p.echoQueue.length, t('g.echoes')),
          stat(p.stats.bossesWon, t('g.bosses'))));

      const right = h('div', { class: 'page-inner' },
        h('div', { class: 'top-tools' },
          h('label', { class: 'search fr fr-quiet' }, icon('oracle', 2),
            h('input', { type: 'search', placeholder: t('p2.search'), disabled: true, 'aria-label': t('p2.search') }))),
        h('div', { class: 'entry-head' }, seal('記', 'big'), h('h1', { class: 'chapter-title' }, t('g.chronicle'))),
        p.chronicle.length
          ? h('ol', { class: 'chronicle' }, p.chronicle.slice(0, 10).map((c) => h('li', { class: `chr-${c.kind}` },
            h('time', {}, new Date(c.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })), h('span', {}, c.text))))
          : h('p', { class: 'muted' }, t('g.empty')),
        h('div', { class: 'spacer' }),
        h('p', { class: 'muted small' }, t('p2.howto')),
        h('div', { class: 'page-foot' },
          pxButton(t('g.reset'), () => app.reset(), { variant: 'ghost' }),
          h('div', { class: 'foot-btns' },
            pxButton(t('g.toBoss'), () => app.go('bestiary')),
            sealButton(t('g.toTraining').toUpperCase(), '試', () => app.go('trials')))));
      return { left, right };
    },
  };
}
