const weapons = require('./weapons');
const heroes = require('./players');
const play = require('./game');

beforeEach(() => {
  jest.spyOn(console, 'log').mockImplementation(() => {});
  jest.spyOn(Math, 'random').mockReturnValue(0.4);
});

afterEach(() => {
  jest.restoreAllMocks();
});

test('При 30 процентах прочности лук ещё наносит полный урон', () => {
  const bow = new weapons.Bow();
  bow.takeDamage(140);
  expect(bow.getDamage()).toBe(10);
  bow.takeDamage(1);
  expect(bow.getDamage()).toBe(5);

  bow.takeDamage(100);
  expect(bow.durability).toBe(0);
  expect(bow.isBroken()).toBe(true);
  expect(bow.getDamage()).toBe(0);
});

test('У секиры запас прочности 800, рука не ломается', () => {
  const axe = new weapons.Axe();
  const arm = new weapons.Arm();
  axe.takeDamage(570);
  arm.takeDamage(1000);

  expect(axe.getDamage()).toBe(13.5);
  expect(arm.durability).toBe(Infinity);
  expect(arm.getDamage()).toBe(1);
});

test('Удача и дальность влияют на удар', () => {
  const player = new heroes.Player(1, 'Иван');
  expect(player.getLuck()).toBe(0.5);
  expect(player.getDamage(1)).toBe(5.5);
  expect(player.getDamage(2)).toBe(0);
});

test('Лучник и арбалетчик сильнее на дальней дистанции', () => {
  const archer = new heroes.Archer(0, 'Лев');
  const crossbowman = new heroes.Crossbowman(1, 'Макс');
  expect(archer.getDamage(1)).toBe(2.5);
  expect(archer.getDamage(3)).toBe(7.5);
  expect(archer.getDamage(4)).toBe(0);
  expect(crossbowman.getDamage(4)).toBeCloseTo(12.65);
});

test('Воин тратит ману только ниже половины здоровья', () => {
  const warrior = new heroes.Warrior(0, 'Илья');
  warrior.getLuck = () => 0.9;
  warrior.takeDamage(60);
  warrior.takeDamage(10);
  expect(warrior.life).toBe(50);

  warrior.takeDamage(5);
  expect(warrior.magic).toBe(15);
  expect(warrior.life).toBe(50);
  warrior.takeDamage(20);
  expect(warrior.magic).toBe(0);
  expect(warrior.life).toBe(45);
});

test('Маг расходует 12 маны и уменьшает урон вдвое', () => {
  const mage = new heroes.Mage(0, 'Мирон');
  mage.takeDamage(50);
  expect(mage.life).toBe(45);
  expect(mage.magic).toBe(88);

  mage.magic = 50;
  mage.takeDamage(50);
  expect(mage.life).toBe(0);
  expect(mage.isDead()).toBe(true);
});

test('Гном получает половину урона каждый шестой удар при удаче выше 0.5', () => {
  const dwarf = new heroes.Dwarf(0, 'Торин');

  for (let i = 0; i < 12; i++) {
    dwarf.takeDamage(4);
  }

  expect(dwarf.life).toBe(86);
});

test('Демиург без маны теряет усиление удара', () => {
  const demiurge = new heroes.Demiurge(0, 'Орион');
  demiurge.getLuck = () => 1;
  expect(demiurge.getDamage(2)).toBe(12);
  demiurge.magic = 0;
  expect(demiurge.getDamage(2)).toBe(8);
});

test('Воин проходит до двух клеток за ход', () => {
  const warrior = new heroes.Warrior(6, 'Илья');
  warrior.move(-5);
  expect(warrior.position).toBe(4);
  warrior.move(8);
  expect(warrior.position).toBe(6);
  warrior.moveRight(1);
  expect(warrior.position).toBe(7);
});

test('При блоке ломаются сначала меч, затем нож', () => {
  const warrior = new heroes.Warrior(0, 'Илья');
  warrior.getLuck = () => 1;
  warrior.takeAttack(500);
  expect(warrior.weapon).toBeInstanceOf(weapons.Knife);
  warrior.takeAttack(300);
  expect(warrior.weapon).toBeInstanceOf(weapons.Arm);
  expect(warrior.life).toBe(120);
});

test('Уклонение сохраняет здоровье и оружие', () => {
  const archer = new heroes.Archer(0, 'Лев');
  archer.getLuck = () => 0.89;
  archer.takeAttack(30);
  expect(archer.life).toBe(80);
  expect(archer.weapon.durability).toBe(200);
});

test('За пределами дальности меч не изнашивается', () => {
  const warrior = new heroes.Warrior(0, 'Илья');
  const enemy = new heroes.Player(2, 'Иван');
  warrior.tryAttack(enemy);
  expect(enemy.life).toBe(100);
  expect(warrior.weapon.durability).toBe(500);
});

test('На одной клетке урон удваивается и соперник отлетает вправо', () => {
  const warrior = new heroes.Warrior(2, 'Илья');
  const enemy = new heroes.Player(2, 'Иван');
  warrior.tryAttack(enemy);
  expect(enemy.position).toBe(3);
  expect(enemy.life).toBe(65);
  expect(warrior.weapon.durability).toBe(495);
});

test('Игрок выбирает слабейшего живого соперника и подходит для удара', () => {
  const player = new heroes.Player(0, 'Иван');
  const enemy = new heroes.Archer(2, 'Лев');
  const mage = new heroes.Mage(1, 'Мирон');
  const warrior = new heroes.Warrior(3, 'Илья');
  player.life = 1;
  mage.life = 0;

  player.turn([
    player,
    mage,
    warrior,
    enemy
  ]);

  expect(player.position).toBe(1);
  expect(enemy.life).toBe(74.5);
});

test('Бой заканчивается, когда остаётся один игрок', () => {
  const warrior = new heroes.Warrior(0, 'Илья');
  const enemy = new heroes.Player(5, 'Иван');
  expect(play([warrior, enemy])).toBe(warrior);
  expect(enemy.isDead()).toBe(true);
  expect(play([])).toBeUndefined();
});
