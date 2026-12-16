// ████████████████████████████████████████████████████████████████████████████████████
// ██                                                                                ██
// ██  New Item cards, new starter Items and opponent kits                           ██
// ██  Adds the new cards, changes each vehicle's two starter Items, and rebuilds    ██
// ██  38 opponents as kits (2-4 Items that work together, left to right).           ██
// ██  Numbers are placeholders to tune.                                             ██
// ██                                                                                ██
// ████████████████████████████████████████████████████████████████████████████████████

// ---------- player cards ----------
// prettier-ignore
(function () {
  const P = (o) => { ITEMS[o.id] = Object.assign({ usesPerTurn: 1, usesPerTurnPerLevel: 1, sellValue: o.cost ? Math.floor(o.cost / 2) : 20 }, o); };
  const SIG = { cost: 0, sellValue: 20 }; // signature cards: not sold in the shop
  P({ id: 'odometer_roll', name: 'Odometer Roll', cost: 45, maxCards: 4, condition: { type: 'sumExact', value: 10 }, flatAmount: 24, note: 'Cards must add to exactly 10, up to 4 cards. Flat 24 damage.' });
  P({ id: 'weigh_station', name: 'Weigh Station', cost: 60, maxCards: 5, condition: { type: 'sumExact', value: 21 }, flatAmount: 30, note: 'Cards must add to exactly 21. Flat 30 damage.' });
  P({ id: 'mile_marker', name: 'Mile Marker', cost: 75, maxCards: 5, condition: { type: 'sumExact', value: 25 }, flatAmount: 36, drawAmount: 1, note: 'Cards must add to exactly 25. Flat 36 damage, then draw 1.' });
  P({ id: 'code_blue_paddles', name: 'Code Blue Paddles', cost: 80, maxCards: 4, condition: { type: 'sumExact', value: 16 }, flatAmount: 30, hpCost: 10, note: 'Cards must add to exactly 16. Flat 30 damage. Costs 10 health.' });
  P({ id: 'red_backdraft', name: 'Red Backdraft', cost: 70, maxCards: 4, condition: { type: 'colorCount', color: 'red', count: 2 }, baseMult: 1, kind: 'burn', note: 'Needs 2+ red cards. Burns an opponent Item.' });
  P({ id: 'high_pressure_hose', name: 'High-Pressure Hose', cost: 70, maxCards: 12, condition: { type: 'sumThreshold', min: 18 }, flatAmount: 34, note: 'Cards must add to 18+. Flat 34 damage.' });
  P({ id: 'heavy_load_20', name: 'Heavy Haul', cost: 60, maxCards: 5, condition: { type: 'sumThreshold', min: 20 }, baseMult: 1.25, note: 'Cards must add to 20+. Damage equals the total x1.25.' });
  P({ id: 'brake_pads', name: 'Brake Pads', cost: 45, maxCards: 2, condition: { type: 'colorCount', color: 'blk', count: 2 }, flatAmount: 14, note: 'Needs 2 black cards. Flat 14 damage.' });
  P({ id: 'honor_guard', name: 'Honor Guard', cost: 60, maxCards: 2, kind: 'defense', condition: { type: 'faceCount', count: 2 }, flatAmount: 16, note: 'Needs 2 face cards. Blocks 16.' });
  P({ id: 'toxic_flood_black', name: 'Black Sludge', cost: 100, maxCards: 5, kind: 'poison', condition: { type: 'colorCount', color: 'blk', count: 3 }, baseMult: 1.3, note: 'Needs 3+ black cards. Poison equal to the total x1.3.' });
  P({ id: 'compactor_black', name: 'Black Compactor', cost: 55, maxCards: 4, kind: 'defense', condition: { type: 'colorCount', color: 'blk', count: 2 }, baseMult: 1.3, note: 'Needs 2+ black cards. Blocks the total x1.3.' });
  P({ id: 'dumpster_dive_low', name: 'Low Dive', cost: 55, maxCards: 1, condition: { type: 'rankMax', max: 6, exactCount: 1 }, baseMult: 1, drawAmount: 2, note: 'One card, rank 6 or lower. Attack for the card, then draw 2.' });
  P({ id: 'washer_red', name: 'Red Wash', cost: 80, maxCards: 1, usesPerTurn: 3, condition: { type: 'colorCount', color: 'red', count: 1, exactCount: 1 }, baseMult: 1.4, note: 'One red card, up to 3 times a turn. Damage equals the card x1.4.' });
  P({ id: 'soap_black', name: 'Black Suds', cost: 60, maxCards: 3, kind: 'poison', condition: { type: 'colorCount', color: 'blk', count: 2 }, baseMult: 1, note: 'Needs 2+ black cards. Poison equal to the total.' });
  P({ id: 'trim_low', name: 'Low Trim', cost: 35, maxCards: 1, usesPerTurn: 2, condition: { type: 'rankMax', max: 6, exactCount: 1 }, baseMult: 1.6, note: 'One card, rank 6 or lower, up to 2 times a turn. Damage equals the card x1.6.' });
  P({ id: 'bucket_jab_even', name: 'Even Jab', cost: 40, maxCards: 2, usesPerTurn: 2, condition: { type: 'parity', parity: 'even', mode: 'all' }, baseMult: 1.2, note: 'Even cards only, up to 2, twice a turn. Damage equals the total x1.2.' });
  P({ id: 'wheelie_high', name: 'High Wheelie', cost: 50, maxCards: 1, usesPerTurn: 2, condition: { type: 'rankMin', min: 8, exactCount: 1 }, baseMult: 1.5, note: 'One card, rank 8 or higher, twice a turn. Damage equals the card x1.5.' });
  P({ id: 'fast_pit_low', name: 'Quick Pit Stop', cost: 60, maxCards: 1, condition: { type: 'rankMax', max: 5, exactCount: 1 }, baseMult: 1, drawAmount: 2, note: 'One card, rank 5 or lower. Attack for the card, then draw 2.' });
  P({ id: 'diamond_convoy_2', name: 'Diamond Pair', cost: 65, maxCards: 4, condition: { type: 'suitCount', suit: '♦', count: 2 }, baseMult: 1.3, note: 'Needs 2+ diamonds. Damage equals the total x1.3.' });
  P({ id: 'stretcher_hearts', name: 'Heart Stretcher', cost: 60, maxCards: 3, condition: { type: 'suitCount', suit: '♥', count: 2 }, baseMult: 1, healAmount: 6, note: 'Needs 2+ hearts. Attack for the total and heal 6.' });
  P({ id: 'sand_dash_low', name: 'Low Dash', cost: 45, maxCards: 1, condition: { type: 'rankMax', max: 4, exactCount: 1 }, baseMult: 2, drawAmount: 1, note: 'One card, rank 4 or lower. Damage equals the card x2, then draw 1.' });
  P({ id: 'jumper_cables', name: 'Jumper Cables', cost: 55, maxCards: 2, condition: { type: 'mixedColor', exactCount: 2 }, baseMult: 1.3, drawAmount: 1, note: 'One red and one black card. Damage equals the total x1.3, then draw 1.' });
  P({ id: 'barbell', name: 'Barbell', cost: 55, maxCards: 2, condition: { type: 'highLow', high: 10, low: 5 }, baseMult: 1.4, note: 'One card rank 10+ and one rank 5 or lower. Damage equals the total x1.4.' });
  // signature cards (start on their vehicle, not sold in the shop)
  P(Object.assign({ id: 'last_call', name: 'Last Call', maxCards: 2, condition: { type: 'any', oppHpMax: 0.3 }, baseMult: 1.7, note: 'Any 1-2 cards, but only when the opponent is at 30% health or less.' }, SIG));
  P(Object.assign({ id: 'dealers_choice', name: "Dealer's Choice", maxCards: 1, modeChoice: true, effectText: 'Attack or Defend', condition: { type: 'rankMin', min: 8, exactCount: 1 }, baseMult: 1.3, note: 'One card, rank 8 or higher. Choose Attack or Defend when you fire it.' }, SIG));
  P(Object.assign({ id: 'rearview_mirror', name: 'Rearview Mirror', maxCards: 1, utility: 'rearview', condition: { type: 'rankMax', max: 5, exactCount: 1 }, effectText: '<b>Look at the top 3 cards of your deck, take 1</b>', note: 'One card, rank 5 or lower. Look at the top 3 cards of your deck and take 1 into your hand.' }, SIG));
  P(Object.assign({ id: 'swap_meet', name: 'Swap Meet', maxCards: 1, utility: 'swapMeet', battleUseCap: 4, condition: { type: 'any', exactCount: 1 }, effectText: '<b>Take any card from your discard pile</b>', note: 'Play 1 card to take any card from your discard pile. Up to 4 times a fight.' }, SIG));
  P(Object.assign({ id: 'instant_replay', name: 'Instant Replay', maxCards: 1, utility: 'replay', battleUseCap: 1, condition: { type: 'any', exactCount: 1 }, effectText: '<b>Repeat your last attack for free</b>', note: 'Once a fight. Play 1 card to repeat your last attack.' }, SIG));
  P(Object.assign({ id: 'roadblock', name: 'Roadblock', maxCards: 5, utility: 'stunStrongest', stunTurns: 2, condition: { type: 'sumExact', value: 30 }, effectText: '<b>Shut down their strongest Item for 2 turns</b>', note: 'Cards must add to exactly 30. Shuts down the opponent\'s strongest Item for 2 turns.' }, SIG));
  P(Object.assign({ id: 'wrong_way', name: 'Wrong Way', maxCards: 2, utility: 'moveEffect', condition: { type: 'suitCount', suit: '♥', count: 2 }, effectText: '<b>Move one bad effect onto the opponent</b>', note: 'Needs 2 hearts. Moves one bad effect (poison, burn, curse, hex, freeze) from you to the opponent.' }, SIG));
  P(Object.assign({ id: 'hand_brake', name: 'Hand Brake', maxCards: 2, utility: 'stunRight', stunTurns: 1, condition: { type: 'colorCount', color: 'red', count: 2 }, effectText: '<b>Their right-most Item can\'t fire next turn</b>', note: 'Needs 2 red cards. The opponent cannot use its right-most Item next turn.' }, SIG));
  P(Object.assign({ id: 'haggle', name: 'Haggle', maxCards: 5, utility: 'coins', coinGain: 3, battleUseCap: 5, condition: { type: 'sumThreshold', min: 20 }, effectText: '<b>Gain 3 coins</b> (5 uses a fight)', note: 'Cards must add to 20+. Gain 3 coins. Up to 5 uses a fight.' }, SIG));
  P(Object.assign({ id: 'roll_cage', name: 'Roll Cage', maxCards: 1, holdBlock: { count: 2, amount: 12 }, condition: { type: 'cardIn', cards: [] }, effectText: '<b>End your turn holding 2 cards of one suit: +12 armor</b>', note: 'Works by itself at the end of your turn if you are still holding 2 cards of the same suit.' }, SIG));
  P(Object.assign({ id: 'spare_tire', name: 'Spare Tire', maxCards: 1, spareTire: { rank: 7, hp: 5 }, condition: { type: 'cardIn', cards: [] }, effectText: '<b>End your turn holding a 7: survive one lethal hit at 5 health</b>', note: 'Works by itself at the end of your turn. Once a fight, if you end your turn holding a 7 and would be defeated, you survive at 5 health.' }, SIG));
})();

// ---------- starter Items per vehicle ----------
(function () {
  const S = {
    sidebyside: ['fender_bender', 'dealers_choice'],
    admin: ['odometer_roll', 'rearview_mirror'],
    beachtractor: ['odd_job', 'sand_trap'],
    towtruck: ['drawstone', 'swap_meet'],
    crownvic: ['jumper_cables', 'last_call'],
    firetruck: ['red_backdraft', 'high_pressure_hose'],
    arff: ['roll_cage', 'starter_red_tap'],
    bearcat: ['brake_pads', 'hand_brake'],
    ambulance: ['code_blue_paddles', 'spare_tire'],
    highwater: ['full_fleet_start', 'rescue_boat'],
    washer: ['washer_red', 'soap_black'],
    garbagetruck: ['compactor_black', 'dumpster_dive_low'],
    mower: ['trim_low', 'haggle'],
    bobcat: ['bucket_jab_even', 'push_back'],
    harley: ['wheelie_high', 'barbell'],
    backhoe: ['hydraulic_slam', 'instant_replay'],
    forklift: ['weigh_station', 'full_pallet'],
    dumptruck: ['heavy_load_20', 'mile_marker'],
    grapple: ['grapple_haul', 'roadblock'],
    tanker: ['toxic_flood_black', 'wrong_way'],
    interstate: ['fast_pit_low', 'diamond_convoy_2'],
    convoy: ['triple_threat', 'honor_guard'],
    beachatv: ['stretcher_hearts', 'sand_dash_low'],
  };
  // Full Fleet already exists in the catalog (one of each suit). Find it by its condition.
  const ff = Object.values(ITEMS).find((it) => it.condition && it.condition.type === 'allSuits' && it.cost > 0);
  if (ff) ITEMS.full_fleet_start = ff;
  Object.entries(S).forEach(([id, items]) => {
    if (!HEROES[id]) return;
    HEROES[id].starterItems = items.map((k) => (k === 'full_fleet_start' ? (ff ? ff.id : 'rescue_boat') : k)).filter((k) => ITEMS[k]);
  });
  delete ITEMS.full_fleet_start;
})();

// ---------- opponent kits ----------
// Each kit lists its Items left to right. The first valid Item fires each swing, so strict "payoff" and escape cards
// sit at the left and always-valid cards sit at the right (or the opponent swings twice).
// prettier-ignore
(function () {
  const O = (o) => { ITEMS[o.id] = Object.assign({ usesPerTurn: 1, kitItem: true }, o); };
  const C = (type, extra) => Object.assign({ type }, extra || {});
  const any1 = { type: 'any', exactCount: 1 };
  // ----- shared building blocks per kit (ids are unique per kit so notes and numbers can be tuned one by one)
  // World 1
  O({ id: 'k_peck', name: 'Peck', maxCards: 1, condition: any1, baseMult: 1, note: 'Plays its single highest card. Attack equal to the card.' });
  O({ id: 'k_dive_bomb', name: 'Dive Bomb', maxCards: 3, condition: { type: 'parity', parity: 'odd', count: 3 }, flatAmount: 22, note: 'Needs 3 odd cards. Attack 22.' });
  O({ id: 'k_flip_flop', name: 'Flip Flop Slap', maxCards: 4, condition: { type: 'colorCount', color: 'blk', count: 2 }, flatAmount: 14, note: 'Needs 2 black cards. Attack 14.' });
  O({ id: 'k_aloe', name: 'Aloe Rub', maxCards: 4, condition: { type: 'colorCount', color: 'red', count: 2 }, flatAmount: 0, healSelf: 10, note: 'Needs 2 red cards. Heals itself 10.' });
  O({ id: 'k_dig_out', name: 'Dig Out', maxCards: 5, condition: { type: 'sumExact', value: 48, exactCount: 5 }, flatAmount: 0, opponentEffect: 'fleeWithLoot', note: 'Exactly 5 cards that add to 48. It runs away with everything it stole. You get no rewards.' });
  O({ id: 'k_beep', name: 'Beep', maxCards: 1, condition: any1, flatAmount: 3, opponentEffect: 'stealCoins', stealAmount: 4, drawAmount: 1, drawVisible: true, note: 'Plays its highest card. Attack 3, steals 4 coins, draws 1 card face up.' });
  O({ id: 'k_pinch', name: 'Pinch', maxCards: 3, condition: { type: 'sumExact', value: 10 }, flatAmount: 18, note: 'Cards add to exactly 10. Attack 18.' });
  O({ id: 'k_shell_up', name: 'Shell Up', maxCards: 1, condition: { type: 'rankMax', max: 4, exactCount: 1 }, flatAmount: 0, opponentEffect: 'reinforceArmor', reinforceAmount: 10, note: 'One card, rank 4 or lower. Gains 10 armor.' });
  O({ id: 'k_undertow', name: 'Undertow', maxCards: 4, condition: { type: 'any' }, flatAmount: 34, unlockThreshold: 36, relock: true, note: 'Locked until it is fed cards adding to 36. Then Attack 34, and it locks again.' });
  // World 2
  O({ id: 'k_gator_snap', name: 'Snap', maxCards: 3, condition: { type: 'colorCount', color: 'red', count: 2 }, flatAmount: 16, note: 'Needs 2 red cards. Attack 16.' });
  O({ id: 'k_gator_lurk', name: 'Lurk', maxCards: 4, condition: { type: 'colorCount', color: 'blk', count: 3 }, flatAmount: 0, opponentEffect: 'doubleNext', note: 'Needs 3 black cards. Its next attack does double.' });
  O({ id: 'k_mosquito_bite', name: 'Bite', maxCards: 4, condition: { type: 'colorCount', color: 'red', count: 3 }, flatAmount: 0, opponentEffect: 'takeCard', drawAmount: 1, note: 'Needs 3 red cards. Takes a card from your hand and draws 1.' });
  O({ id: 'k_mosquito_itch', name: 'Itch', maxCards: 3, condition: { type: 'suitCount', suit: '♥', count: 2 }, flatAmount: 12, note: 'Needs 2 hearts. Attack 12.' });
  O({ id: 'k_constrict', name: 'Constrict', maxCards: 3, condition: { type: 'sumThreshold', min: 24 }, flatAmount: 18, note: 'Cards add to 24+. Attack 18.' });
  O({ id: 'k_venom_spit', name: 'Venom Spit', maxCards: 1, usesPerTurn: 2, condition: { type: 'rankMin', min: 10, exactCount: 1 }, flatAmount: 9, kind: 'poison', note: 'One card, rank 10 or higher. Attack 9 and poison. Can fire twice a turn.' });
  O({ id: 'k_swallow', name: 'Swallow', maxCards: 3, condition: { type: 'pokerTier', tier: 5 }, flatAmount: 22, note: 'Needs a 3-card flush. Attack 22.' });
  O({ id: 'k_quicksand', name: 'Quicksand', maxCards: 4, condition: { type: 'rankMax', max: 6, exactCount: 4 }, flatAmount: 0, opponentEffect: 'jamItem', note: 'Needs 4 cards, rank 6 or lower. Jams one of your Items for a turn.' });
  O({ id: 'k_raccoon_escape', name: 'Dumpster Dash', maxCards: 5, condition: { type: 'sumExact', value: 50, exactCount: 5 }, flatAmount: 0, opponentEffect: 'fleeWithLoot', note: 'Exactly 5 cards that add to 50. It runs off with your gems. You get no rewards.' });
  O({ id: 'k_pickpocket', name: 'Pickpocket', maxCards: 1, condition: any1, flatAmount: 6, opponentEffect: 'stealGems', stealAmount: 1, drawAmount: 1, drawVisible: true, note: 'Plays its highest card. Attack 6, steals 1 gem, draws 1 card face up.' });
  O({ id: 'k_trash_lid', name: 'Trash Lid', maxCards: 1, condition: { type: 'rankMax', max: 5, exactCount: 1 }, flatAmount: 0, opponentEffect: 'reinforceArmor', reinforceAmount: 12, note: 'One card, rank 5 or lower. Gains 12 armor.' });
  // World 3
  O({ id: 'k_net30', name: 'Net 30', maxCards: 5, condition: { type: 'sumExact', value: 30 }, flatAmount: 45, note: 'Cards add to exactly 30. Attack 45.' });
  O({ id: 'k_po', name: 'Purchase Order', maxCards: 1, condition: any1, flatAmount: 0, drawAmount: 2, drawVisible: true, note: 'Plays its highest card and draws 2 cards face up.' });
  O({ id: 'k_dispatch', name: 'Dispatch', maxCards: 1, condition: any1, baseMult: 1, drawAmount: 2, note: 'Plays its single highest card. Attack equal to the card, then draws 2.' });
  O({ id: 'k_code3', name: 'Code 3', maxCards: 4, condition: { type: 'sumExact', value: 27 }, flatAmount: 40, note: 'Cards add to exactly 27. Attack 40.' });
  O({ id: 'k_meter_escape', name: 'Time Expired', maxCards: 5, condition: { type: 'sumExact', value: 50, exactCount: 5 }, flatAmount: 0, opponentEffect: 'fleeWithLoot', note: 'Exactly 5 cards that add to 50. It runs off with your fuel. You get no rewards.' });
  O({ id: 'k_feed_me', name: 'Feed Me', maxCards: 1, condition: any1, flatAmount: 4, opponentEffect: 'stealFuel', drawAmount: 1, drawVisible: true, note: 'Plays its highest card. Attack 4, steals 1 fuel, draws 1 card face up.' });
  O({ id: 'k_lane_closed', name: 'Lane Closed', maxCards: 3, condition: { type: 'colorCount', color: 'red', count: 2 }, flatAmount: 14, note: 'Needs 2 red cards. Attack 14.' });
  O({ id: 'k_detour', name: 'Detour', maxCards: 3, condition: { type: 'colorCount', color: 'blk', count: 2 }, flatAmount: 0, opponentEffect: 'reinforceArmor', reinforceAmount: 14, note: 'Needs 2 black cards. Gains 14 armor.' });
  O({ id: 'k_case_closed', name: 'Case Closed', maxCards: 4, condition: { type: 'sumThreshold', min: 34 }, flatAmount: 30, note: 'Cards add to 34+. Attack 30.' });
  O({ id: 'k_settlement', name: 'Settlement', maxCards: 1, condition: { type: 'faceCount', count: 1, exactCount: 1 }, flatAmount: 13, note: 'One face card. Attack 13.' });
  O({ id: 'k_consult', name: 'Free Consultation', maxCards: 3, condition: { type: 'suitCount', suit: '♥', count: 2 }, flatAmount: 0, opponentEffect: 'takeCard', drawAmount: 1, note: 'Needs 2 hearts. Takes a card from your hand and draws 1.' });
  // World 4
  O({ id: 'k_cast_off', name: 'Cast Off', maxCards: 5, condition: { type: 'colorCount', color: 'blk', count: 5, exactCount: 5 }, flatAmount: 0, opponentEffect: 'fleeWithLoot', note: 'Exactly 5 black cards. It runs off with your fuel. You get no rewards.' });
  O({ id: 'k_siphon', name: 'Siphon', maxCards: 1, condition: any1, flatAmount: 4, opponentEffect: 'stealFuel', drawAmount: 1, drawVisible: true, note: 'Plays its highest card. Attack 4, steals 1 fuel, draws 1 card face up.' });
  O({ id: 'k_crunch', name: 'Crunch', maxCards: 3, condition: { type: 'sameSuit', count: 2 }, flatAmount: 24, note: 'Needs 2 cards of one suit. Attack 24.' });
  O({ id: 'k_pincer', name: 'Pincer Lock', maxCards: 4, condition: { type: 'sumThreshold', min: 26 }, flatAmount: 0, kind: 'ice', freezeThreshold: 20, note: 'Cards add to 26+. Freezes one of your Items (20 to thaw).' });
  O({ id: 'k_frenzy', name: 'Feeding Frenzy', maxCards: 3, condition: { type: 'colorCount', color: 'red', count: 3 }, flatAmount: 20, note: 'Needs 3 red cards. Attack 20.' });
  O({ id: 'k_chum', name: 'Chum the Water', maxCards: 4, condition: { type: 'colorCount', color: 'blk', count: 3 }, flatAmount: 0, opponentEffect: 'doubleNext', note: 'Needs 3 black cards. Its next attack does double.' });
  O({ id: 'k_full_fare', name: 'Full Fare', maxCards: 4, condition: { type: 'any' }, flatAmount: 40, unlockThreshold: 55, relock: true, note: 'Locked until it is fed cards adding to 55. Then Attack 40, and it locks again.' });
  O({ id: 'k_tip_jar', name: 'Tip Jar', maxCards: 1, condition: { type: 'rankMin', min: 9, exactCount: 1 }, flatAmount: 0, healSelf: 8, note: 'One card, rank 9 or higher. Heals itself 8.' });
  O({ id: 'k_impound', name: 'Impound', maxCards: 4, condition: { type: 'sumExact', value: 34 }, flatAmount: 0, kind: 'ice', freezeThreshold: 24, note: 'Cards add to exactly 34. Freezes one of your Items (24 to thaw).' });
  O({ id: 'k_citation', name: 'Citation', maxCards: 1, condition: { type: 'faceCount', count: 1, exactCount: 1 }, flatAmount: 22, note: 'One face card. Attack 22.' });
  O({ id: 'k_pull_over', name: 'Pull Over', maxCards: 3, condition: { type: 'rankMin', min: 10, exactCount: 3 }, flatAmount: 0, opponentEffect: 'jamItem', note: 'Needs 3 cards, rank 10 or higher. Jams one of your Items for a turn.' });
  // World 5
  O({ id: 'k_slide', name: 'Slide', maxCards: 2, condition: { type: 'sumExact', value: 15 }, flatAmount: 24, note: 'Cards add to exactly 15. Attack 24.' });
  O({ id: 'k_cold_snap', name: 'Cold Snap', maxCards: 4, condition: { type: 'sameColor', count: 3 }, flatAmount: 0, kind: 'ice', freezeThreshold: 20, note: 'Needs 3 cards of one color. Freezes one of your Items (20 to thaw).' });
  O({ id: 'k_signed_for', name: 'Signed For', maxCards: 5, condition: { type: 'sumExact', value: 52, exactCount: 5 }, flatAmount: 0, opponentEffect: 'fleeWithLoot', note: 'Exactly 5 cards that add to 52. It runs off with your coins. You get no rewards.' });
  O({ id: 'k_porch_pirate', name: 'Porch Pirate', maxCards: 1, condition: any1, flatAmount: 6, opponentEffect: 'stealCoins', stealAmount: 5, drawAmount: 1, drawVisible: true, note: 'Plays its highest card. Attack 6, steals 5 coins, draws 1 card face up.' });
  O({ id: 'k_reschedule', name: 'Reschedule', maxCards: 1, condition: { type: 'rankMax', max: 4, exactCount: 1 }, flatAmount: 0, healSelf: 6, note: 'One card, rank 4 or lower. Heals itself 6.' });
  O({ id: 'k_wide_turn', name: 'Wide Turn', maxCards: 4, condition: { type: 'rankMin', min: 7, exactCount: 4 }, flatAmount: 34, note: 'Needs 4 cards, rank 7 or higher. Attack 34.' });
  O({ id: 'k_jackknife', name: 'Jackknife', maxCards: 3, condition: { type: 'sumThreshold', min: 20 }, flatAmount: 0, opponentEffect: 'reinforceArmor', reinforceAmount: 12, note: 'Cards add to 20+. Gains 12 armor.' });
  O({ id: 'k_wrap', name: 'Wrap', maxCards: 1, condition: { type: 'colorCount', color: 'red', count: 1, exactCount: 1 }, baseMult: 1, countColor: { color: 'red', limit: 5 }, note: 'Plays 1 red card. Attack equal to the card. After 5 red cards played in total, it leaves and you get no rewards.' });
  O({ id: 'k_bust_through', name: 'Bust Through', maxCards: 3, condition: { type: 'sumThreshold', min: 28 }, flatAmount: 40, note: 'Cards add to 28+. Attack 40.' });
  O({ id: 'k_compress', name: 'Compress', maxCards: 4, condition: { type: 'any' }, flatAmount: 40, unlockThreshold: 60, relock: true, note: 'Locked until it is fed cards adding to 60. Then Attack 40, and it locks again.' });
  O({ id: 'k_deep_freeze', name: 'Deep Freeze', maxCards: 4, condition: { type: 'sumThreshold', min: 30 }, flatAmount: 0, kind: 'ice', freezeThreshold: 24, note: 'Cards add to 30+. Freezes one of your Items (24 to thaw).' });
  O({ id: 'k_cold_storage', name: 'Cold Storage', maxCards: 2, condition: { type: 'mixedColor', exactCount: 2 }, flatAmount: 0, opponentEffect: 'reinforceArmor', reinforceAmount: 20, note: '1 red and 1 black card. Gains 20 armor.' });
  // World 6
  O({ id: 'k_brake_off', name: 'Parking Brake Off', maxCards: 1, condition: any1, baseMult: 1, drawAmount: 2, note: 'Plays its single highest card. Attack equal to the card, then draws 2.' });
  O({ id: 'k_joyride', name: 'Joyride', maxCards: 4, condition: { type: 'sumExact', value: 29 }, flatAmount: 46, note: 'Cards add to exactly 29. Attack 46.' });
  O({ id: 'k_grab_go', name: 'Grab and Go', maxCards: 4, condition: { type: 'colorCount', color: 'red', count: 3 }, flatAmount: 0, opponentEffect: 'takeCard', drawAmount: 1, note: 'Needs 3 red cards. Takes a card from your hand and draws 1.' });
  O({ id: 'k_bargain_bin', name: 'Bargain Bin', maxCards: 2, condition: { type: 'faceCount', count: 2 }, flatAmount: 24, note: 'Needs 2 face cards. Attack 24.' });
  O({ id: 'k_surge', name: 'Surge', maxCards: 2, condition: { type: 'sumExact', value: 18 }, flatAmount: 30, note: 'Cards add to exactly 18. Attack 30.' });
  O({ id: 'k_short_circuit', name: 'Short Circuit', maxCards: 4, condition: { type: 'rankMax', max: 6, exactCount: 4 }, flatAmount: 0, kind: 'curse', curseAmount: 18, note: 'Needs 4 cards, rank 6 or lower. Curses one of your Items.' });
  O({ id: 'k_breaking_news', name: 'Breaking News', maxCards: 3, condition: { type: 'rankMin', min: 9, exactCount: 3 }, flatAmount: 0, kind: 'hex', note: 'Needs 3 cards, rank 9 or higher. Hexes one of your Items.' });
  O({ id: 'k_close_up', name: 'Close-up', maxCards: 1, condition: { type: 'faceCount', count: 1, exactCount: 1 }, flatAmount: 22, note: 'One face card. Attack 22.' });
  O({ id: 'k_commercial', name: 'Cut to Commercial', maxCards: 2, condition: { type: 'sumThreshold', min: 16 }, flatAmount: 0, healSelf: 15, note: 'Cards add to 16+. Heals itself 15.' });
  // World 7
  O({ id: 'k_fetch', name: 'Fetch', maxCards: 5, condition: { type: 'sumExact', value: 52, exactCount: 5 }, flatAmount: 0, opponentEffect: 'fleeWithLoot', note: 'Exactly 5 cards that add to 52. It runs off with your gems. You get no rewards.' });
  O({ id: 'k_sniff_out', name: 'Sniff Out', maxCards: 1, condition: any1, flatAmount: 8, opponentEffect: 'stealGems', stealAmount: 1, drawAmount: 1, drawVisible: true, note: 'Plays its highest card. Attack 8, steals 1 gem, draws 1 card face up.' });
  O({ id: 'k_fine', name: 'Fine', maxCards: 4, condition: { type: 'sumExact', value: 32 }, flatAmount: 48, note: 'Cards add to exactly 32. Attack 48.' });
  O({ id: 'k_seal', name: 'Seal the Container', maxCards: 4, condition: { type: 'sumThreshold', min: 32 }, flatAmount: 0, kind: 'ice', freezeThreshold: 28, note: 'Cards add to 32+. Freezes one of your Items (28 to thaw).' });
  O({ id: 'k_drop', name: 'Drop', maxCards: 4, condition: { type: 'sumThreshold', min: 30 }, flatAmount: 30, note: 'Cards add to 30+. Attack 30.' });
  O({ id: 'k_lift', name: 'Lift', maxCards: 3, condition: { type: 'straightLen', len: 3 }, flatAmount: 0, opponentEffect: 'doubleNext', note: 'Needs a 3-card straight. Its next attack does double.' });
  O({ id: 'k_swing_load', name: 'Swing the Load', maxCards: 4, condition: { type: 'any' }, flatAmount: 50, unlockThreshold: 65, relock: true, note: 'Locked until it is fed cards adding to 65. Then Attack 50, and it locks again.' });
  O({ id: 'k_wind_gust', name: 'Wind Gust', maxCards: 2, condition: { type: 'rankMin', min: 8, exactCount: 2 }, flatAmount: 0, opponentEffect: 'jamItem', note: 'Needs 2 cards, rank 8 or higher. Jams one of your Items for a turn.' });
  O({ id: 'k_rusted_cable', name: 'Rusted Cable', maxCards: 1, usesPerTurn: 2, condition: { type: 'rankMin', min: 10, exactCount: 1 }, flatAmount: 16, kind: 'poison', note: 'One card, rank 10 or higher. Attack 16 and poison. Can fire twice a turn.' });
  // World 8
  O({ id: 'k_out_of_stock', name: 'Out of Stock', maxCards: 5, condition: { type: 'sumExact', value: 54, exactCount: 5 }, flatAmount: 0, opponentEffect: 'fleeWithLoot', note: 'Exactly 5 cards that add to 54. It runs off with your coins. You get no rewards.' });
  O({ id: 'k_backorder', name: 'Backorder', maxCards: 1, condition: any1, flatAmount: 8, opponentEffect: 'stealCoins', stealAmount: 8, drawAmount: 1, drawVisible: true, note: 'Plays its highest card. Attack 8, steals 8 coins, draws 1 card face up.' });
  O({ id: 'k_restocking', name: 'Restocking Fee', maxCards: 2, condition: { type: 'sumThreshold', min: 14 }, flatAmount: 20, note: 'Cards add to 14+. Attack 20.' });
  O({ id: 'k_tally', name: 'Tally', maxCards: 1, condition: any1, baseMult: 1, drawAmount: 2, note: 'Plays its single highest card. Attack equal to the card, then draws 2.' });
  O({ id: 'k_balance_books', name: 'Balance the Books', maxCards: 5, condition: { type: 'sumExact', value: 31 }, flatAmount: 50, note: 'Cards add to exactly 31. Attack 50.' });
  O({ id: 'k_violation', name: 'Violation', maxCards: 3, condition: { type: 'faceCount', count: 3 }, flatAmount: 40, note: 'Needs 3 face cards. Attack 40.' });
  O({ id: 'k_stop_work', name: 'Stop Work Order', maxCards: 4, condition: { type: 'rankMax', max: 6, exactCount: 4 }, flatAmount: 0, opponentEffect: 'jamItem', note: 'Needs 4 cards, rank 6 or lower. Jams one of your Items for a turn.' });
  O({ id: 'k_haul_away', name: 'Haul Away', maxCards: 5, condition: { type: 'sumExact', value: 54, exactCount: 5 }, flatAmount: 0, opponentEffect: 'fleeWithLoot', note: 'Exactly 5 cards that add to 54. It runs off with your coins. You get no rewards.' });
  O({ id: 'k_hook', name: 'Hook', maxCards: 2, condition: { type: 'mixedColor', exactCount: 2 }, flatAmount: 20, opponentEffect: 'stealCoins', stealAmount: 6, note: '1 red and 1 black card. Attack 20 and steals 6 coins.' });
  O({ id: 'k_chain', name: 'Reinforced Chain', maxCards: 3, condition: { type: 'sumThreshold', min: 24 }, flatAmount: 0, opponentEffect: 'reinforceArmor', reinforceAmount: 24, note: 'Cards add to 24+. Gains 24 armor.' });
  O({ id: 'k_overhaul', name: 'Overhaul', maxCards: 5, condition: { type: 'sumExact', value: 38 }, flatAmount: 42, note: 'Cards add to exactly 38. Attack 42.' });
  O({ id: 'k_jinx', name: 'Jinx', maxCards: 4, condition: { type: 'sumThreshold', min: 30 }, flatAmount: 0, kind: 'hex', note: 'Cards add to 30+. Hexes one of your Items.' });
  O({ id: 'k_torque', name: 'Torque Wrench', maxCards: 1, condition: { type: 'faceCount', count: 1, exactCount: 1 }, flatAmount: 15, note: 'One face card. Attack 15.' });
  O({ id: 'k_quick_fix', name: 'Quick Fix', maxCards: 3, condition: { type: 'suitCount', suit: '♥', count: 2 }, flatAmount: 0, healSelf: 12, note: 'Needs 2 hearts. Heals itself 12.' });

  // opponent id -> kit (items left to right, swings per turn)
  const KITS = {
    w1_seagull: { items: ['k_peck', 'k_dive_bomb'], swings: 2 },
    w1_sunburnt_tourist: { items: ['k_flip_flop', 'k_aloe'], swings: 1 },
    w1_metal_detectorist: { items: ['k_dig_out', 'k_beep'], swings: 1 },
    w1_hermit_crab: { items: ['k_pinch', 'k_shell_up'], swings: 1 },
    w1_rip_current: { items: ['k_undertow'], swings: 1 },
    w2_snapping_gator: { items: ['k_gator_snap', 'k_gator_lurk'], swings: 1 },
    w2_mosquito_cloud: { items: ['k_mosquito_bite', 'k_mosquito_itch'], swings: 1 },
    w2_cottonmouth: { items: ['k_constrict', 'k_venom_spit'], swings: 2 },
    w2_sinkhole: { items: ['k_swallow', 'k_quicksand'], swings: 1 },
    w2_raccoon_gang: { items: ['k_raccoon_escape', 'k_pickpocket', 'k_trash_lid'], swings: 2 },
    ee_procurement: { items: ['k_net30', 'k_po'], swings: 1 },
    w3_screaming_dispatcher: { items: ['k_dispatch', 'k_code3'], swings: 2 },
    w3_hungry_parking_meter: { items: ['k_meter_escape', 'k_feed_me'], swings: 1 },
    w3_orange_barrel_maze: { items: ['k_lane_closed', 'k_detour'], swings: 2 },
    w3_injury_lawyer_billboard: { items: ['k_case_closed', 'k_settlement', 'k_consult'], swings: 2 },
    w4_fuel_dock_siphoner: { items: ['k_cast_off', 'k_siphon'], swings: 1 },
    w4_dock_crab: { items: ['k_crunch', 'k_pincer'], swings: 1 },
    w4_bait_barge: { items: ['k_frenzy', 'k_chum'], swings: 1 },
    w4_new_river_water_taxi: { items: ['k_full_fare', 'k_tip_jar'], swings: 2 },
    w4_marine_patrol_boat: { items: ['k_impound', 'k_citation', 'k_pull_over'], swings: 2 },
    w5_icy_pallet_jack: { items: ['k_slide', 'k_cold_snap'], swings: 1 },
    w5_delayed_delivery_driver: { items: ['k_signed_for', 'k_porch_pirate', 'k_reschedule'], swings: 2 },
    w5_illegally_parked_semi: { items: ['k_wide_turn', 'k_jackknife'], swings: 1 },
    w5_shrinkwrap_boulder: { items: ['k_wrap', 'k_bust_through'], swings: 2 },
    w5_cryo_compressor: { items: ['k_compress', 'k_deep_freeze', 'k_cold_storage'], swings: 2 },
    w6_runaway_valet_cart: { items: ['k_brake_off', 'k_joyride'], swings: 2 },
    w6_aggressive_shopper: { items: ['k_grab_go', 'k_bargain_bin'], swings: 1 },
    w6_broken_ev_charger: { items: ['k_surge', 'k_short_circuit'], swings: 1 },
    w6_live_shot_news_van: { items: ['k_breaking_news', 'k_close_up', 'k_commercial'], swings: 2 },
    w7_customs_k_9_beagle: { items: ['k_fetch', 'k_sniff_out'], swings: 1 },
    w7_customs_inspector: { items: ['k_fine', 'k_seal'], swings: 1 },
    w7_wobbly_container_straddle: { items: ['k_drop', 'k_lift'], swings: 1 },
    w7_gantry_crane_in_a_storm: { items: ['k_swing_load', 'k_wind_gust', 'k_rusted_cable'], swings: 2 },
    w8_angry_parts_clerk: { items: ['k_out_of_stock', 'k_backorder', 'k_restocking'], swings: 2 },
    w8_auditing_bean_counter: { items: ['k_tally', 'k_balance_books'], swings: 2 },
    w8_osha_inspector: { items: ['k_violation', 'k_stop_work'], swings: 1 },
    w8_repo_tow_truck: { items: ['k_haul_away', 'k_hook', 'k_chain'], swings: 2 },
    w8_third_shift_mechanic: { items: ['k_overhaul', 'k_jinx', 'k_torque', 'k_quick_fix'], swings: 2 },
  };
  for (let w = 1; w <= 8; w++) {
    const pools = eval('WORLD_' + w + '_POOLS');
    Object.keys(pools).forEach((k) => {
      if (!Array.isArray(pools[k])) return;
      pools[k].forEach((o) => {
        const kit = KITS[o.id];
        if (!kit) return;
        o.items = kit.items.slice();
        o.usesPerTurn = kit.swings;
        o.fixedNumbers = true;
        o.kit = true;
        o.maxCards = 5;
      });
    });
  }
  window.OPPONENT_KITS = KITS;
})();
