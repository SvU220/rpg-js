const weapons = require('./weapons');

class Player {
  constructor(position, name) {
    this.position = position;
    this.name = name;
    this.description = 'Игрок';
    this.weapon = new weapons.Arm();

    this.life = 100;
    this.magic = 20;
    this.speed = 1;
    this.attack = 10;
    this.agility = 5;
    this.luck = 10;
  }

  getLuck() {
    return (Math.random() * 100 + this.luck) / 100;
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck() / distance;
  }

  takeDamage(damage) {
    this.life = Math.max(0, this.life - damage);
  }

  isDead() {
    return this.life <= 0;
  }

  moveLeft(distance) {
    this.position -= Math.min(Math.abs(distance), this.speed);
  }

  moveRight(distance) {
    this.position += Math.min(Math.abs(distance), this.speed);
  }

  move(distance) {
    if (distance < 0) {
      this.moveLeft(-distance);
    } else {
      this.moveRight(distance);
    }
  }

  isAttackBlocked() {
    return this.getLuck() > (100 - this.luck) / 100;
  }

  dodged() {
    return this.getLuck() > (100 - this.agility - this.speed * 3) / 100;
  }

  takeAttack(damage) {
    if (this.isAttackBlocked()) {
      console.log(this.name + ' блокирует удар.');
      this.weapon.takeDamage(damage);
      this.checkWeapon();
    } else if (this.dodged()) {
      console.log(this.name + ' уклоняется.');
    } else {
      this.takeDamage(damage);
      console.log(this.name + ' после удара имеет ' + this.life.toFixed(2) + ' HP.');
    }
  }

  checkWeapon() {
    if (this.weapon.isBroken()) {
      if (this.weapon instanceof weapons.Knife) {
        this.weapon = new weapons.Arm();
      } else {
        this.weapon = new weapons.Knife();
      }

      console.log(this.name + ' меняет оружие на «' + this.weapon.name + '».');
    }
  }

  tryAttack(enemy) {
    const gap = Math.abs(this.position - enemy.position);
    const distance = Math.max(1, gap);

    if (distance > this.weapon.range) {
      return;
    }

    this.weapon.takeDamage(10 * this.getLuck());
    let damage = this.getDamage(distance);

    if (!gap) {
      enemy.moveRight(1);
      damage *= 2;
      console.log(this.name + ' отбрасывает противника вправо.');
    }

    enemy.takeAttack(damage);
    this.checkWeapon();
  }

  chooseEnemy(players) {
    let enemy;

    for (const player of players) {
      if (player != this && !player.isDead() && (!enemy || player.life < enemy.life)) {
        enemy = player;
      }
    }

    return enemy;
  }

  moveToEnemy(enemy) {
    this.move(enemy.position - this.position);
  }

  turn(players) {
    const enemy = this.chooseEnemy(players);

    if (enemy && !this.isDead()) {
      this.moveToEnemy(enemy);
      console.log(this.name + ' на позиции ' + this.position + ' выбирает цель ' + enemy.name + '.');
      this.tryAttack(enemy);
    }
  }
}

class Warrior extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 120;
    this.maxLife = this.life;
    this.speed = 2;
    this.description = 'Воин';
    this.weapon = new weapons.Sword();
  }

  takeDamage(damage) {
    if (this.life < this.maxLife / 2 && this.magic > 0 && this.getLuck() > 0.8) {
      const absorbed = Math.min(damage, this.magic);
      this.magic -= absorbed;
      damage -= absorbed;
    }

    super.takeDamage(damage);
  }
}

class Archer extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 35;
    this.attack = 5;
    this.agility = 10;
    this.description = 'Лучник';
    this.weapon = new weapons.Bow();
  }

  getDamage(distance) {
    if (distance > this.weapon.range) {
      return 0;
    }

    return (this.attack + this.weapon.getDamage()) * this.getLuck() * distance / this.weapon.range;
  }
}

class Mage extends Player {
  constructor(position, name) {
    super(position, name);
    this.life = 70;
    this.magic = 100;
    this.maxMagic = this.magic;
    this.attack = 5;
    this.agility = 8;
    this.description = 'Маг';
    this.weapon = new weapons.Staff();
  }

  takeDamage(damage) {
    if (this.magic > this.maxMagic / 2) {
      damage /= 2;
      this.magic -= 12;
    }

    super.takeDamage(damage);
  }
}

class Dwarf extends Warrior {
  constructor(position, name) {
    super(position, name);
    this.life = 130;
    this.maxLife = this.life;
    this.attack = 15;
    this.luck = 20;
    this.description = 'Гном';
    this.weapon = new weapons.Axe();
    this.hits = 0;
  }

  takeDamage(damage) {
    this.hits++;

    if (!(this.hits % 6) && this.getLuck() > 0.5) {
      damage /= 2;
    }

    super.takeDamage(damage);
  }
}

class Crossbowman extends Archer {
  constructor(position, name) {
    super(position, name);
    this.life = 85;
    this.attack = 8;
    this.agility = 20;
    this.luck = 15;
    this.description = 'Арбалетчик';
    this.weapon = new weapons.LongBow();
  }
}

class Demiurge extends Mage {
  constructor(position, name) {
    super(position, name);
    this.life = 80;
    this.magic = 120;
    this.maxMagic = this.magic;
    this.attack = 6;
    this.luck = 12;
    this.description = 'Демиург';
    this.weapon = new weapons.StormStaff();
  }

  getDamage(distance) {
    const damage = super.getDamage(distance);

    if (this.magic > 0 && this.getLuck() > 0.6) {
      return damage * 1.5;
    }

    return damage;
  }
}

module.exports = {
  Player,
  Warrior,
  Archer,
  Mage,
  Dwarf,
  Crossbowman,
  Demiurge
};
