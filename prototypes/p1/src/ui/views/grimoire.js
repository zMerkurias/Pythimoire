// Grimoire home: rank and stats on the left, the Chronicle on the right.
import { h } from '../../../../shared/dom.js';
import { pageHead, pxButton } from '../components.js';
import { rankFor, nextRank } from '../../../../engine/rules.js';

export function grimoireView(app) {
  return {
    id: 'grimoire',
    render() {
      const { t } = app;
      const p = app.progress;
      const ranks = app.pack.rules.ranks;
      const rank = rankFor(p.xp, ranks);
      const next = nextRank(p.xp, ranks);
      const pct = next ? Math.round(((p.xp - rank.xp) / (next.xp - rank.xp)) * 100) : 100;
      const stat = (label, value) => h('div', { class: 'stat' }, h('span', { class: 'stat-v' }, String(value)), h('span', { class: 'stat-l' }, label));

      const left = h('div', { class: 'page-inner title-page' },
        h('div', { class: 'big-seal', 'aria-hidden': 'true' }, '書'),
        h('h1', { class: 'px-title big' }, t('g.title')),
        h('p', { class: 'subtitle' }, t('g.subtitle')),
        h('div', { class: 'rank-card px-box' },
          h('span', { class: 'rank-kanji' }, rank.kanji),
          h('div', {},
            h('div', { class: 'rank-name' }, rank.name, ` · ${p.xp} XP`),
            h('div', { class: 'xpbar big' }, h('span', { style: `width:${pct}%` })),
            h('div', { class: 'note' }, next ? t('g.next', { xp: next.xp - p.xp, rank: `${next.kanji} ${next.name}` }) : t('g.max')))),
        h('div', { class: 'stats' },
          stat(t('g.answered'), p.stats.answered),
          stat(t('g.independent'), p.stats.independent),
          stat(t('g.assisted'), p.stats.assisted),
          stat(t('g.echoes'), p.echoQueue.length),
          stat(t('g.bosses'), p.stats.bossesWon)),
        h('p', { class: 'note howto' }, t('g.howto')));

      const right = h('div', { class: 'page-inner' },
        pageHead('記', t('g.chronicle')),
        p.chronicle.length
          ? h('ol', { class: 'chronicle' }, p.chronicle.slice(0, 12).map((c) =>
            h('li', { class: `chr chr-${c.kind}` },
              h('time', {}, new Date(c.t).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })),
              h('span', {}, c.text))))
          : h('p', { class: 'note' }, t('g.empty')),
        h('div', { class: 'btn-row' },
          pxButton(t('g.toTraining'), () => app.go('training'), { variant: 'primary' }),
          pxButton(t('g.toBoss'), () => app.go('boss'))),
        h('div', { class: 'spacer' }),
        pxButton(t('g.reset'), () => app.reset(), { variant: 'ghost' }));

      return { left, right };
    },
  };
}
