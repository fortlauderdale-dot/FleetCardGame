// ████████████████████████████████████████████████████████████████████████████████████
// ██                                                                                ██
// ██  New Item Effects                                                              ██
// ██  Utility Items (Haggle, Rearview Mirror, Swap Meet, Instant Replay, Roadblock, ██
// ██  Hand Brake, Wrong Way), end-of-turn hold Items (Roll Cage, Spare Tire), the   ██
// ██  Piling Up passive, and the opponent steal / flee / lock helpers.              ██
// ██                                                                                ██
// ████████████████████████████████████████████████████████████████████████████████████

// ---- small helpers -------------------------------------------------------------------------------------------------
function cardText(c) {
  return `${rankLabel(c.rank)}${c.suit}`;
}
function heroHasItem(id) {
  return !!(RUN && RUN.hero && RUN.hero.items && RUN.hero.items.includes(id));
}
function heroItemsWith(flag) {
  return ((RUN && RUN.hero && RUN.hero.items) || []).map((id) => ITEMS[id]).filter((it) => it && it[flag]);
}
// Overlay with a few cards to choose from. Used by Rearview Mirror and Swap Meet.
function showCardPick(title, note, cards, onPick, onSkip) {
  const old = document.getElementById('cardPickPopup');
  if (old) old.remove();
  const box = document.createElement('div');
  box.id = 'cardPickPopup';
  const cardsHTML = cards
    .map(
      (c, i) =>
        `<div class="card ${suitColorClass(c.color, c.suit)}" data-pick="${i}" style="cursor:pointer;display:inline-block;margin:3px">` +
        `<div>${rankLabel(c.rank)}</div><div>${c.suit}</div></div>`
    )
    .join('');
  box.innerHTML =
    `<div class="map-popup-overlay"><div class="wo" style="max-width:420px"><div class="wo-stripe"></div>` +
    `<div class="wo-body" style="text-align:center"><div class="wo-eyebrow">Choose a card</div>` +
    `<h1>${title}</h1><p class="note">${note}</p>` +
    `<div style="max-height:260px;overflow:auto;padding:4px">${cardsHTML || '<p class="note">Nothing to pick.</p>'}</div>` +
    `<button class="wo-btn gray" id="cardPickSkip" style="width:100%;margin-top:8px">Skip</button>` +
    `</div></div></div>`;
  document.body.appendChild(box);
  box.querySelectorAll('[data-pick]').forEach((el) => {
    el.onclick = () => {
      box.remove();
      onPick(Number(el.dataset.pick));
    };
  });
  document.getElementById('cardPickSkip').onclick = () => {
    box.remove();
    if (onSkip) onSkip();
  };
}
function finishUtility(item, slotKey, idxs) {
  BATTLE.itemUses = BATTLE.itemUses || {};
  BATTLE.itemUses[slotKey] = (BATTLE.itemUses[slotKey] || 0) + 1;
  idxs.forEach((i) => BATTLE.usedThisTurn.add(i));
  BATTLE.slots[slotKey] = [];
  saveRun();
  render(battleScreen());
}
// Strongest opponent Item = biggest flat amount, or biggest multiplier for total-based ones.
function oppItemStrength(id) {
  const it = ITEMS[id];
  if (!it) return -1;
  if (it.flatAmount != null && !(it.baseMult > 0)) return it.flatAmount;
  return (it.baseMult ?? 1) * 9 + (it.flatAmount || 0);
}
function stunOpponentItem(key, turns) {
  BATTLE.oppItemStun = BATTLE.oppItemStun || {};
  BATTLE.oppItemStun[key] = Math.max(BATTLE.oppItemStun[key] || 0, turns);
}
function applyDirectDamageToOpponent(amount) {
  let dmg = amount;
  if (BATTLE.opponent.armor > 0) {
    const ab = Math.min(BATTLE.opponent.armor, dmg);
    BATTLE.opponent.armor -= ab;
    dmg -= ab;
  }
  const before = BATTLE.opponent.hpNow;
  BATTLE.opponent.hpNow = Math.max(0, before - dmg);
  if (dmg === before && before > 0) BATTLE.exactKill = true;
  playSfx('hit');
  flashScreen('hit-opponent');
}

// ---- utility Items (fired by the player, no damage of their own) -----------------------------------------------------
// Returns true when the Item was fully handled here.
function runUtilityItem(item, itemId, index, slotKey, cards, idxs, cardsStr) {
  const kind = item.utility;
  BATTLE.itemBattleUses = BATTLE.itemBattleUses || {};
  if (item.battleUseCap != null && (BATTLE.itemBattleUses[slotKey] || 0) >= item.battleUseCap) {
    battleLog(`${item.name} has been used ${item.battleUseCap} times this fight. No more.`);
    BATTLE.slots[slotKey] = [];
    render(battleScreen());
    return true;
  }
  const count = () => {
    BATTLE.itemBattleUses[slotKey] = (BATTLE.itemBattleUses[slotKey] || 0) + 1;
  };
  if (kind === 'coins') {
    RUN.chips += item.coinGain || 3;
    count();
    battleLog(
      `${item.name} [${cardsStr}] - +${item.coinGain || 3} coins` +
        `${item.battleUseCap != null ? ` (${item.battleUseCap - BATTLE.itemBattleUses[slotKey]} uses left this fight)` : ''}.`
    );
    playSfx('coin');
    finishUtility(item, slotKey, idxs);
    return true;
  }
  if (kind === 'rearview') {
    count();
    if (BATTLE.deck.length < 3) reshuffleSharedDeck();
    const top = BATTLE.deck.slice(-3).reverse();
    finishUtility(item, slotKey, idxs);
    if (!top.length) {
      battleLog(`${item.name} - the deck is empty.`);
      return true;
    }
    showCardPick(
      item.name,
      'Pick 1 of the top cards of your deck to take into your hand. The rest go back on top.',
      top,
      (i) => {
        const chosen = top[i];
        BATTLE.deck = BATTLE.deck.filter((c) => c.cid !== chosen.cid);
        BATTLE.hand.push(chosen);
        battleLog(`${item.name} - you took the ${cardText(chosen)}.`);
        resortHandAndRelink(RUN.handSortMode);
        saveRun();
        render(battleScreen());
      },
      () => battleLog(`${item.name} - you left the deck alone.`)
    );
    return true;
  }
  if (kind === 'swapMeet') {
    count();
    const pile = [...BATTLE.discard, ...(BATTLE.recentDiscard || [])].filter(
      (c) => !BATTLE.hand.some((h) => h.cid === c.cid)
    );
    pile.sort((a, b) => b.rank - a.rank);
    finishUtility(item, slotKey, idxs);
    showCardPick(
      item.name,
      'Pick any card from your discard pile. It comes into your hand.',
      pile,
      (i) => {
        const chosen = pile[i];
        BATTLE.discard = BATTLE.discard.filter((c) => c.cid !== chosen.cid);
        BATTLE.recentDiscard = (BATTLE.recentDiscard || []).filter((c) => c.cid !== chosen.cid);
        BATTLE.hand.push(chosen);
        battleLog(`${item.name} - you pulled the ${cardText(chosen)} out of the discard pile.`);
        resortHandAndRelink(RUN.handSortMode);
        saveRun();
        render(battleScreen());
      },
      () => battleLog(`${item.name} - you swapped nothing.`)
    );
    return true;
  }
  if (kind === 'replay') {
    const la = BATTLE.lastAttack;
    if (!la) {
      battleLog(`${item.name} - you have not attacked yet this fight, so there is nothing to replay.`);
      BATTLE.slots[slotKey] = [];
      render(battleScreen());
      return true;
    }
    count();
    if (la.kind === 'poison') {
      BATTLE.opponent.poisonStacks = BATTLE.opponent.poisonStacks || [];
      BATTLE.opponent.poisonStacks.push(la.amount);
      playSfx('poison');
      battleLog(`${item.name} - replays ${la.name} for ${la.amount} poison.`);
    } else {
      battleLog(`${item.name} - replays ${la.name} for ${la.amount} damage.`);
      applyDirectDamageToOpponent(la.amount);
    }
    finishUtility(item, slotKey, idxs);
    if (BATTLE.opponent.hpNow <= 0) winBattle();
    return true;
  }
  if (kind === 'stunStrongest' || kind === 'stunRight') {
    const keys = (BATTLE.opponent.items || []).map((id, i) => ({ id, key: `${id}_${i}` })).filter((x) => ITEMS[x.id]);
    if (!keys.length) {
      battleLog(`${item.name} - the opponent has nothing to shut down.`);
    } else {
      const target =
        kind === 'stunRight'
          ? keys[keys.length - 1]
          : keys.slice().sort((a, b) => oppItemStrength(b.id) - oppItemStrength(a.id))[0];
      stunOpponentItem(target.key, item.stunTurns || 1);
      battleLog(
        `${item.name} [${cardsStr}] - ${BATTLE.opponent.name}'s ${ITEMS[target.id].name} is shut down for ` +
          `${item.stunTurns || 1} turn${(item.stunTurns || 1) > 1 ? 's' : ''}.`
      );
      playSfx('freeze');
    }
    count();
    finishUtility(item, slotKey, idxs);
    return true;
  }
  if (kind === 'moveEffect') {
    const b = BATTLE;
    let moved = '';
    const oppKeys = (b.opponent.items || []).map((id, i) => `${id}_${i}`).filter((k) => ITEMS[k.replace(/_\d+$/, '')]);
    if ((b.playerPoison || []).length) {
      const big = Math.max(...b.playerPoison);
      b.playerPoison.splice(b.playerPoison.indexOf(big), 1);
      b.opponent.poisonStacks = b.opponent.poisonStacks || [];
      b.opponent.poisonStacks.push(big);
      moved = `${big} poison`;
    } else if (Object.keys(b.itemBurns || {}).length) {
      const k = Object.keys(b.itemBurns)[0];
      const amt = b.itemBurns[k];
      delete b.itemBurns[k];
      if (b.itemBurnStep) delete b.itemBurnStep[k];
      if (b.itemBurnFresh) delete b.itemBurnFresh[k];
      b.opponent.burns = b.opponent.burns || [];
      b.opponent.burns.push({ stages: [amt, Math.round(amt / 2), Math.round(amt / 4)], stageIdx: 0 });
      moved = `a ${amt} burn`;
    } else if (Object.keys(b.itemCurses || {}).length && oppKeys.length) {
      const k = Object.keys(b.itemCurses)[0];
      const amt = b.itemCurses[k];
      delete b.itemCurses[k];
      applyOpponentItemCurse(oppKeys[0], amt);
      moved = `a ${amt} curse`;
    } else if (Object.keys(b.itemFrozen || {}).length && oppKeys.length) {
      const k = Object.keys(b.itemFrozen)[0];
      const fz = b.itemFrozen[k];
      delete b.itemFrozen[k];
      b.opponentItemFrozen = b.opponentItemFrozen || {};
      b.opponentItemFrozen[oppKeys[0]] = { progress: 0, threshold: fz.threshold || 20 };
      moved = 'a freeze';
    } else if (Object.keys(b.itemHexes || {}).length && oppKeys.length) {
      const k = Object.keys(b.itemHexes)[0];
      const st = b.itemHexes[k];
      delete b.itemHexes[k];
      b.opponentItemHexes = b.opponentItemHexes || {};
      b.opponentItemHexes[oppKeys[0]] = st;
      moved = 'a hex';
    }
    if (!moved) {
      battleLog(`${item.name} [${cardsStr}] - you have no bad effects to move.`);
      BATTLE.slots[slotKey] = [];
      render(battleScreen());
      return true;
    }
    count();
    battleLog(`${item.name} [${cardsStr}] - you shove ${moved} onto ${b.opponent.name}.`);
    playSfx('hex');
    finishUtility(item, slotKey, idxs);
    return true;
  }
  return false;
}

// ---- Dealer's Choice: the player picks attack or block before firing ------------------------------------------------
function toggleChoiceMode(slotKey) {
  BATTLE.choiceMode = BATTLE.choiceMode || {};
  BATTLE.choiceMode[slotKey] = BATTLE.choiceMode[slotKey] === 'block' ? 'attack' : 'block';
  render(battleScreen());
}
function choiceKindFor(item, slotKey) {
  if (!item.modeChoice) return null;
  return BATTLE.choiceMode && BATTLE.choiceMode[slotKey] === 'block' ? 'defense' : 'damage';
}

// ---- end-of-turn hold Items and passives ------------------------------------------------------------------------------
// Runs in endTurn after used cards leave the hand and before the opponent acts.
function runEndOfTurnHolds() {
  const held = BATTLE.hand.filter(Boolean);
  // Roll Cage: 2 cards of the same suit still in hand
  heroItemsWith('holdBlock').forEach((it) => {
    const bySuit = {};
    held.forEach((c) => {
      bySuit[c.suit] = (bySuit[c.suit] || 0) + 1;
    });
    if (Object.values(bySuit).some((n) => n >= (it.holdBlock.count || 2))) {
      BATTLE.playerArmor += it.holdBlock.amount;
      battleLog(`${it.name} - you held two of a suit, +${it.holdBlock.amount} armor.`);
      playSfx('armor');
    }
  });
  // Spare Tire: holding a 7 arms a once-per-fight survive
  BATTLE.spareTireArmed = false;
  heroItemsWith('spareTire').forEach((it) => {
    if (!BATTLE.spareTireUsed && held.some((c) => c.rank === (it.spareTire.rank || 7))) {
      BATTLE.spareTireArmed = true;
      battleLog(`${it.name} - holding a ${it.spareTire.rank || 7}. A lethal hit will leave you at ${it.spareTire.hp || 5} health.`);
    }
  });
  // Piling Up (Dump Truck): cards still in hand grow by 1, up to +3
  if (RUN.hero && RUN.hero.heroId === 'dumptruck') {
    held.forEach((c) => {
      if ((c.holdBonus || 0) < 3) {
        c.holdBonus = (c.holdBonus || 0) + 1;
        c.bonus = (c.bonus || 0) + 1;
      }
    });
  }
}
// Called when a card leaves the hand (used or discarded) so a Piling Up bonus does not stick to it.
function clearHoldBonus(c) {
  if (c && c.holdBonus) {
    c.bonus = Math.max(0, (c.bonus || 0) - c.holdBonus);
    if (!c.bonus) delete c.bonus;
    c.holdBonus = 0;
  }
}
// Returns true if Spare Tire saved the player. Call where health reaches 0.
function trySpareTire() {
  if (!BATTLE || !BATTLE.spareTireArmed || BATTLE.spareTireUsed || RUN.health > 0) return false;
  const it = heroItemsWith('spareTire')[0];
  BATTLE.spareTireUsed = true;
  BATTLE.spareTireArmed = false;
  RUN.health = (it && it.spareTire.hp) || 5;
  battleLog(`${it ? it.name : 'Spare Tire'} - the lucky seven holds. You survive at ${RUN.health} health.`);
  playSfx('heal');
  flashScreen('heal');
  return true;
}

// ---- opponent helpers -------------------------------------------------------------------------------------------------
// Opponent steals coins or gems. What it takes is tracked so you get it back if you win.
function oppSteal(kind, amount) {
  BATTLE.stolen = BATTLE.stolen || { coins: 0, gems: 0 };
  if (kind === 'coins') {
    const took = Math.min(RUN.chips, amount);
    RUN.chips -= took;
    BATTLE.stolen.coins += took;
    return took ? ` Stole ${took} coins.` : ' Reached for your coins, but you had none.';
  }
  const took = Math.min(RUN.gems, amount);
  RUN.gems -= took;
  BATTLE.stolen.gems += took;
  return took ? ` Stole ${took} gem${took > 1 ? 's' : ''}.` : ' Reached for your gems, but you had none.';
}
function returnStolenLoot() {
  const s = BATTLE && BATTLE.stolen;
  if (!s || BATTLE.fled) return '';
  const parts = [];
  if (s.coins) {
    RUN.chips += s.coins;
    parts.push(`${s.coins} coins`);
  }
  if (s.gems) {
    RUN.gems = Math.min(RUN.maxGems, RUN.gems + s.gems);
    parts.push(`${s.gems} gem${s.gems > 1 ? 's' : ''}`);
  }
  BATTLE.stolen = { coins: 0, gems: 0 };
  return parts.length ? ` You get back the ${parts.join(' and ')} it stole.` : '';
}
// Opponent takes a random card out of the player's hand and puts it in its own pool.
function oppTakeCard() {
  const free = BATTLE.hand.map((c, i) => i).filter((i) => !BATTLE.usedThisTurn.has(i));
  if (!free.length) return ' Reached for your hand, but it was empty.';
  const i = free[Math.floor(rnd() * free.length)];
  const [card] = BATTLE.hand.splice(i, 1);
  clearHoldBonus(card);
  card.revealed = false;
  BATTLE.oppPool.push(card);
  resortHandAndRelink(RUN.handSortMode);
  return ` Snatched your ${cardText(card)} and added it to its pool.`;
}
// Opponent shuts down one of the player's Items for a turn.
function oppLockPlayerItem() {
  const keys = (RUN.hero.items || [])
    .map((id, i) => `${id}_${i}`)
    .filter((k) => {
      const it = ITEMS[k.replace(/_\d+$/, '')];
      return it && it.kind !== 'storage' && !(BATTLE.itemCooldowns && BATTLE.itemCooldowns[k]);
    });
  if (!keys.length) return ' Tried to jam one of your Items, but none were free.';
  const k = keys[Math.floor(rnd() * keys.length)];
  BATTLE.itemCooldowns = BATTLE.itemCooldowns || {};
  BATTLE.itemCooldowns[k] = 1;
  return ` Jammed your ${ITEMS[k.replace(/_\d+$/, '')].name} for your next turn.`;
}
// Opponent Items that count something across the whole fight (Red Handed).
function oppRunningCountCheck(item, cards) {
  if (!item.countColor) return false;
  BATTLE.oppCount = BATTLE.oppCount || {};
  const n = cards.filter((c) => c.color === item.countColor.color).length;
  BATTLE.oppCount[item.id] = (BATTLE.oppCount[item.id] || 0) + n;
  return BATTLE.oppCount[item.id] >= item.countColor.limit;
}

// Text under an opponent kit Item's name: what it does besides (or instead of) damage.
function kitLine(item, kindTag, flatShown) {
  const extras = [];
  const oe = item.opponentEffect;
  if (oe === 'stealCoins') extras.push(`Steals ${item.stealAmount || 4} coins`);
  else if (oe === 'stealGems') extras.push(`Steals ${item.stealAmount || 1} gem${(item.stealAmount || 1) > 1 ? 's' : ''}`);
  else if (oe === 'stealFuel') extras.push('Steals 1 Fuel');
  else if (oe === 'takeCard') extras.push('Takes a card from your hand');
  else if (oe === 'jamItem') extras.push('Jams one of your Items for a turn');
  else if (oe === 'doubleNext') extras.push('Its next attack does double');
  else if (oe === 'reinforceArmor') extras.push(`Gains ${item.reinforceAmount || 15} armor`);
  else if (oe === 'fleeWithLoot') extras.push('Runs away with the loot (no rewards)');
  if (item.healSelf) extras.push(`Heals itself ${item.healSelf}`);
  if (item.countColor) extras.push(`Leaves after ${item.countColor.limit} ${item.countColor.color === 'red' ? 'red' : 'black'} cards played`);
  const noDamage = item.flatAmount === 0 && !(item.baseMult > 0);
  const base = noDamage ? kindTag || '' : formatKindAmount(item, kindTag, flatShown);
  return [base, ...extras].filter(Boolean).join(' &middot; ');
}
