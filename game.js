const heroes = require('./players');

function play(players) {
  let alive = players.filter(player => !player.isDead());
  let round = 1;

  while (alive.length > 1) {
    console.log('Раунд ' + round);

    for (const player of alive) {
      if (!player.isDead() && alive.length > 1) {
        player.turn(alive);
        alive = alive.filter(fighter => !fighter.isDead());
      }
    }

    round++;
  }

  const winner = alive[0];

  if (winner) {
    console.log('Победитель ' + winner.name + ' (' + winner.description + ')');
  }

  return winner;
}

if (require.main == module) {
  const players = [
    new heroes.Warrior(0, 'Илья'),
    new heroes.Archer(3, 'Лев'),
    new heroes.Mage(6, 'Мирон'),
    new heroes.Dwarf(9, 'Торин'),
    new heroes.Crossbowman(12, 'Макс'),
    new heroes.Demiurge(15, 'Орион')
  ];

  play(players);
}

module.exports = play;
