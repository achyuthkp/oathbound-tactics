import { useState } from 'react';
import { CHARACTER_ENDINGS, lookById, nameById } from '../game/data/characters';
import { STORY_FINISHED } from '../game/data/chapters';
import { SUPPORTS, pairKey } from '../game/data/supports';
import type { Campaign, Chapter, GameMode, Unit } from '../game/types';
import { lookFor } from '../game/data/characters';
import { defaultLineup, deploySlots, mustDeploy } from '../game/battle';
import { classOf, wdef } from '../game/units';
import { HpBar } from './battle/parts';
import { Portrait, WeaponIcon } from './art';
import { TriangleLegend } from './battle/parts';
import { Codex } from './Profile';

export function TitleScreen({ canContinue, onNew, onContinue, onLoad, onChallenge }: { canContinue: boolean; onNew: (m: GameMode) => void; onContinue: () => void; onLoad: () => void; onChallenge: () => void }) {
  const [panel, setPanel] = useState<'none' | 'mode' | 'help' | 'codex'>('none');
  return (
    <div className="title-screen">
      <div className="title-crest" aria-hidden="true">
        <WeaponIcon type="sword" size={46} /><WeaponIcon type="lance" size={46} /><WeaponIcon type="axe" size={46} />
      </div>
      <h1 className="logo">Oathbound</h1>
      <p className="logo-sub">Ashes of Aldmere</p>
      <div className="title-menu">
        {canContinue && <button className="primary" onClick={onContinue}>Continue</button>}
        <button className={canContinue ? '' : 'primary'} onClick={() => setPanel('mode')}>New game</button>
        {canContinue && <button onClick={onLoad}>Load game</button>}
        <button onClick={onChallenge}>Challenge mode</button>
        <button className="ghost" onClick={() => setPanel('codex')}>Characters</button>
        <button className="ghost" onClick={() => setPanel('help')}>How to play</button>
        <button className="ghost" onClick={() => { window.location.hash = '#sprites'; }}>Sprites</button>
      </div>
      <p className="title-foot">A tactical role-playing game. The first thirteen chapters are here; more are coming.</p>

      {panel === 'mode' && (
        <div className="modal-back" onClick={() => setPanel('none')}>
          <div className="mode-pick" onClick={e => e.stopPropagation()}>
            <h2>Choose your oath</h2>
            <button onClick={() => onNew('classic')}>
              <strong>Classic</strong>
              <span>Fallen allies are gone for good. Every move matters.</span>
            </button>
            <button onClick={() => onNew('casual')}>
              <strong>Casual</strong>
              <span>Fallen allies retreat and return after the battle.</span>
            </button>
            <p className="hint">In both modes, the battle is lost if Kael falls.</p>
          </div>
        </div>
      )}

      {panel === 'codex' && <Codex onClose={() => setPanel('none')} />}

      {panel === 'help' && (
        <div className="modal-back" onClick={() => setPanel('none')}>
          <div className="help" onClick={e => e.stopPropagation()}>
            <h2>How to play</h2>
            <p className="hint">Controllers work too (Xbox, PS5, Steam Deck): the D-pad or left stick moves the cursor, Kael at camp, and the highlight in menus. A / ✕ confirms, B / ○ goes back, LB RB / L1 R1 jump between units, and buttons on screen show which pad button presses them.</p>
            <p className="hint">Keyboard: T ends your turn, Z toggles the danger zone, R switches weapons while aiming, D opens details, and F5 / F9 quicksave and quickload.</p>
            <div className="help-cols">
              <div>
                <h3>Your turn</h3>
                <p>Click one of your units to see where it can move (blue) and attack (red). Click a blue tile to move, then choose Attack, Heal, Vulnerary or Wait. Clicking an enemy in red moves you next to it automatically. Right-click or press Esc to undo a move.</p>
                <h3>Combat</h3>
                <p>Before attacking you see a forecast: damage, hit chance and crit chance for both sides. A unit with 4 more attack speed than its foe strikes twice. Heavy weapons slow you down if you lack the strength for them.</p>
                <h3>Terrain</h3>
                <p>Forests, forts and mountains add defense and avoid. Forts and thrones heal 20% each turn. Fliers ignore terrain costs but get no terrain bonus.</p>
              </div>
              <div>
                <TriangleLegend />
                <h3>Between battles</h3>
                <p>After each victory except the last, you make camp. Walk Kael around with WASD or the arrow keys (or click the ground). Walk up to the fire, training dummies, cooking pot or merchant and press E. Each night has three activities; the armory is free.</p>
                <h3>Bonds</h3>
                <p>Companions who fight side by side grow closer. View their conversations at camp to raise their rank and earn battle bonuses. A few bonds can blossom into romance.</p>
              </div>
            </div>
            <button className="primary" onClick={() => setPanel('none')}>Close</button>
          </div>
        </div>
      )}
    </div>
  );
}

/**
 * Preparation before a battle with more companions than slots: choose who deploys. Kael always
 * does. Starts from the default line-up (Kael, this chapter's recruits, then the marching order).
 */
export function PrepScreen({ chapter, roster, onStart }: { chapter: Chapter; roster: Unit[]; onStart: (ids: string[]) => void }) {
  const slots = deploySlots(chapter);
  const [picked, setPicked] = useState<string[]>(() => defaultLineup(chapter, roster));
  const able = roster.filter(u => u.hp > 0);
  const toggle = (u: Unit) => {
    if (mustDeploy(chapter, u)) return;
    setPicked(p => (p.includes(u.id) ? p.filter(id => id !== u.id) : p.length < slots ? [...p, u.id] : p));
  };
  return (
    <div className="prep">
      <h1>Preparations</h1>
      <p className="hint">{chapter.title}: {chapter.objectiveText}</p>
      <p className="hint">Choose who fights: <b>{picked.length}/{slots}</b>. Kael always leads, and anyone joining in this battle must fight. You can arrange everyone on the map before the first turn.</p>
      <section className="army">
        {able.map(u => {
          const on = picked.includes(u.id);
          return (
            <button key={u.id} className={'army-card prep-card' + (on ? ' on' : '')} aria-pressed={on} disabled={mustDeploy(chapter, u) || (!on && picked.length >= slots)} onClick={() => toggle(u)}>
              <Portrait look={lookFor(u)} size={64} />
              <div className="ac-body">
                <h3>{u.name} {mustDeploy(chapter, u) && <small>must fight</small>}</h3>
                <p>Lv {u.level} {classOf(u).name}</p>
                <div className="uc-hp"><HpBar hp={u.hp} max={u.stats.hp} /><span>{u.hp}/{u.stats.hp}</span></div>
                <p className="ac-weapons">{u.weapons.map(w => <span key={w.uid}><WeaponIcon type={wdef(w).type} size={13} /> {wdef(w).name}</span>)}</p>
              </div>
            </button>
          );
        })}
      </section>
      <div className="title-menu">
        <button className="primary" onClick={() => onStart(picked)}>Begin the battle</button>
      </div>
    </div>
  );
}

export function GameOverScreen({ who, onRetry, onLoad, onTitle }: { who?: string; onRetry: () => void; onLoad: () => void; onTitle: () => void }) {
  return (
    <div className="gameover">
      <h1>The oath is broken</h1>
      <p>{who ? `${who} has fallen, and the battle is lost.` : 'Kael has fallen, and with him the last hope of Aldmere.'}</p>
      <div className="title-menu">
        <button className="primary" onClick={onRetry}>Retry the chapter</button>
        <button onClick={onLoad}>Load a save</button>
        <button className="ghost" onClick={onTitle}>Title screen</button>
      </div>
    </div>
  );
}

export function EndingScreen({ campaign, onTitle }: { campaign: Campaign; onTitle: () => void }) {
  if (!STORY_FINISHED) {
    return (
      <div className="ending">
        <h1>To be continued</h1>
        <p>The Legion has gone to ground behind the King's Gate, the Empire's eagles are off the field, and Malrec is waiting under Caer Valen. The rest of the story is still being written.</p>
        <p className="hint">Your progress is saved. Continue from the rest area: you can train, shop and bond there, and march on when the next chapters arrive.</p>
        <button className="primary" onClick={onTitle}>Return to title</button>
      </div>
    );
  }
  const alive = campaign.roster.map(u => u.id);
  const sPairs = SUPPORTS.filter(p => p.romance && (campaign.ranks[pairKey(p.a, p.b)] ?? 0) >= 4 && alive.includes(p.a) && alive.includes(p.b));
  const paired = new Set(sPairs.flatMap(p => [p.a, p.b]));
  const solo = alive.filter(id => !paired.has(id));
  // the hidden two-romance ending: one entry for the three of them instead of two weddings
  const lover = Object.entries(sPairs.flatMap(p => [p.a, p.b]).reduce<Record<string, number>>((m, id) => ({ ...m, [id]: (m[id] ?? 0) + 1 }), {})).find(([, n]) => n > 1)?.[0];
  const triangle = lover ? sPairs.filter(p => p.a === lover || p.b === lover) : [];
  const rivals = triangle.map(p => (p.a === lover ? p.b : p.a));
  const pairsShown = sPairs.filter(p => !triangle.includes(p));
  return (
    <div className="ending">
      <h1>Epilogue</h1>
      <div className="ending-list">
        {lover && (
          <article className="ending-pair">
            <div className="bond-faces">{[lover, ...rivals].map(id => <Portrait key={id} look={lookById(id, campaign.roster)} size={64} />)}</div>
            <p>{nameById(lover)} never chose between {rivals.map(nameById).join(' and ')}, and the court never stopped whispering about it. The two of them were never seated at the same table, and the royal chroniclers wisely wrote nothing down.</p>
          </article>
        )}
        {pairsShown.map(p => (
          <article key={pairKey(p.a, p.b)} className="ending-pair">
            <div className="bond-faces"><Portrait look={lookById(p.a, campaign.roster)} size={64} /><Portrait look={lookById(p.b, campaign.roster)} size={64} /></div>
            <p>{p.ending}</p>
          </article>
        ))}
        {solo.map(id => (
          <article key={id}>
            <Portrait look={lookById(id, campaign.roster)} size={64} />
            <p>{CHARACTER_ENDINGS[id]}</p>
          </article>
        ))}
        {campaign.fallen.length > 0 && (
          <article className="memorial">
            <p>In memory of {campaign.fallen.map(nameById).join(', ')}, who did not live to see the dawn they fought for.</p>
          </article>
        )}
      </div>
      <p className="the-end">The end</p>
      <button className="primary" onClick={onTitle}>Return to title</button>
    </div>
  );
}
