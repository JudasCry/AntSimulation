import random
import math
from abc import ABC, abstractmethod

class Colony:

    def __init__(self, x=100, y=100, name="Колония", color="#592D00",
                 resources=None, colonies=None,
                 max_ant_age=2000, max_worker_capacity=50, max_soldier_power=20, soldier_patrol_radius=50):
        self.x = x
        self.y = y
        self.name = name
        self.color = color
        self.food = 100
        self.water = 50
        self.size = 1
        self.build_progress = 0
        self.ants = []
        self.larvae = []
        self.resources = resources if resources is not None else []
        self.colonies = colonies if colonies is not None else []
        self.max_ant_age = max_ant_age
        self.max_worker_capacity = max_worker_capacity
        self.max_soldier_power = max_soldier_power
        self.soldier_patrol_radius = soldier_patrol_radius

    def step(self):

        self.resolve_collisions()
        self.ants_work()
        self.grow_larvae()

    def ants_work(self):

        for ant in self.ants:
            if ant.is_alive:
                ant.perform_duty()

    def grow_larvae(self):

        if not self.larvae:
            return

        # Еда которую колония готова потратить на личинок
        max_food = min(10, self.food * 0.2)
        max_water = min(5, self.water * 0.2)

        if max_food <= 0 or max_water <= 0:
            return

        # Сколько еды достанется каждой личинке
        food_per_larva = max_food / len(self.larvae)
        water_per_larva = max_water / len(self.larvae)

        for larva in self.larvae[:]:

            larva.feed(food_per_larva, water_per_larva)

            food_ratio = self.food / 100 # Отношение еды к питанию
            threshold = 10 + (60 - 10) * food_ratio # Порог вылупления

            can_develop = larva.nutrition_level >= threshold

            if can_develop:
                larva.develop()

    # Решить проблему коллизии муравьёв
    def resolve_collisions(self):

        for i, a in enumerate(self.ants):
            for b in self.ants[i+1:]:

                if not a.is_alive or not b.is_alive or isinstance(a, Queen):
                    continue

                dx = a.x - b.x
                dy = a.y - b.y
                dist = (dx**2 + dy**2)**0.5

                if dist < 10:

                    if dist == 0:
                        dist = 1

                    overlap = (10 - dist) / 2 # Величина расталкивания
                    a.x += dx / dist * overlap
                    b.x -= dx / dist * overlap
                    a.y += dy / dist * overlap
                    b.y -= dy / dist * overlap

    # Проверка, достигла ли колония максимальной вместимости
    def is_full(self):
        alive_ants = len([a for a in self.ants if a.is_alive])
        max_ants = self.size * 10
        return alive_ants >= max_ants

class Ant(ABC):

    _id_counter = 0

    def __init__(self, colony, x, y, max_age=1000):
        self.id = Ant._id_counter
        Ant._id_counter += 1
        self.colony = colony
        self.x = x
        self.y = y
        self.health = 100
        self.stamina = 100
        self.age = 0
        self.max_age = max_age
        self.is_alive = True

    # Увеличить возраст муравья каждый шаг
    def tick(self):

        self.age += 1
        if self.age > self.max_age:
            self.die()
            return False
        return True

    # Переместиться к цели на 1 шаг
    def move(self, target_x, target_y):

        if self.stamina <= 0 or not self.is_alive:
            return

        new_x, new_y = self.x, self.y

        if self.x < target_x:
            new_x += 1
        elif self.x > target_x:
            new_x -= 1

        if self.y < target_y:
            new_y += 1
        elif self.y > target_y:
            new_y -= 1

        new_x = max(0, min(750, new_x))
        new_y = max(0, min(400, new_y))

        self.x, self.y = new_x, new_y

        self.stamina -= 1

    # Поесть из запасов колонии
    def eat(self, amount):

        if self.colony.food >= amount:
            self.colony.food -= amount
            self.health = min(100, self.health + amount)
            self.stamina = min(100, self.stamina + amount // 2)
            return True
        return False

    # Попить из запасов колонии
    def drink(self, amount):

        if self.colony.water >= amount:
            self.colony.water -= amount
            self.health = min(100, self.health + amount // 2)
            self.stamina = min(100, self.stamina + amount)
            return True
        return False

    # Отдых
    def rest(self):

        if self.stamina >= 20:
            return False

        self.stamina = min(100, self.stamina + 20)
        print(f"😴 {self.__class__.__name__} отдыхает")
        return True

    # Восстановить силы
    def _recover(self):

        if not self.is_alive:
            return False

        # Если выносливости слишком мало, то пьём воду
        if self.stamina < 10 and self.colony.water >= 3:
            self.drink(3)
            return True

        # Если здоровья слишком мало, то кушаем еду
        if self.health < 30 and self.colony.food >= 3:
            self.eat(3)
            return True

        if self.stamina < 20:
            self.rest()
            return True

        return False

    # Получить урон
    def take_damage(self, damage):
        self.health -= damage
        if self.health <= 0:
            self.die()

    # Умереть
    def die(self):
        self.is_alive = False
        print(f"Муравей умер в возрасте {self.age}")

    # Специализация муравья, которая переопределяется в дочерних классах
    @abstractmethod
    def perform_duty(self):
        pass

class Queen(Ant):

    def __init__(self, colony, x, y, queen_max_age=4000, larva_interval=50, larva_food_cost=0.5, larva_water_cost=0.5):
        super().__init__(colony, x, y, max_age=queen_max_age)
        self.larva_interval = larva_interval
        self.larva_food_cost = larva_food_cost
        self.larva_water_cost = larva_water_cost
        self.steps_since_last_larva = 0
        self.larvae_laid = 0

    def perform_duty(self):

        if not self.is_alive:
            return

        if not self.tick():
            return

        if self._recover():
            return

        # Если колония переполнена, то не откладываем личинки
        if self.colony.is_full():
            print(f"🏠 Колония переполнена. Королева не откладывает личинки.")
            return

        if self.colony.food >= self.larva_food_cost and self.colony.water >= self.larva_water_cost:

            self.colony.food -= self.larva_food_cost
            self.colony.water -= self.larva_water_cost

            self.steps_since_last_larva += 1
            if self.steps_since_last_larva >= self.larva_interval:
                larva = Larva(
                    self.colony,
                    self.colony.x + 5,
                    self.colony.y + 5,
                    self.larva_food_cost,
                    self.larva_water_cost
                )
                self.colony.larvae.append(larva)
                self.larvae_laid += 1
                self.steps_since_last_larva = 0
            print(f"👑 Царица отложила личинку. Всего: {self.larvae_laid}")
        else:
            print("👑 Царица голодна или нет воды")

class Soldier(Ant):

    def __init__(self, colony, x, y, max_age=1000, power=20, patrol_radius=50):
        super().__init__(colony, x, y, max_age)
        self.power = power
        self.kills = 0
        self.angle = random.uniform(0, 6.28)
        self.patrol_radius = patrol_radius

    def perform_duty(self):

        if not self.is_alive:
            return

        if not self.tick():
            return

        if self._recover():
            return

        enemy = self._find_enemy(radius=30)
        if enemy:
            self.move(enemy.x, enemy.y)

            if abs(self.x - enemy.x) <= 2 and abs(self.y - enemy.y) <= 2:
                self._attack(enemy)
            return

        self._patrol()

    # Найти врага
    def _find_enemy(self, radius=30):

        for colony in self.colony.colonies:
            if colony is not self.colony:
                for ant in colony.ants:
                    if ant.is_alive:
                        dist = ((self.x - ant.x)**2 + (self.y - ant.y)**2)**0.5
                        if dist < radius:
                            return ant
        return None

    # Атаковать врага
    def _attack(self, enemy):

        print(f"⚔️ Воин атакует врага в ({enemy.x}, {enemy.y})")
        enemy.take_damage(self.power)
        if not enemy.is_alive:
            self.kills += 1
            print(f"💀 Воин убил врага. Всего убийств: {self.kills}")

    # Патрулировать вокруг колонии
    def _patrol(self):

        self.angle += 0.05

        target_x = self.colony.x + int(self.patrol_radius * math.cos(self.angle))
        target_y = self.colony.y + int(self.patrol_radius * math.sin(self.angle))

        self.move(target_x, target_y)

class Worker(Ant):

    def __init__(self, colony, x, y, max_age=1000, carry_capacity=50, role='forager'):
        super().__init__(colony, x, y, max_age)
        self.carry_capacity = carry_capacity
        self.role = role
        self.carries_food = 0
        self.carries_water = 0
        self.target_resource = None

    def perform_duty(self):

        if not self.is_alive:
            return

        if not self.tick():
            return

        if self._recover():
            return

        if self.role == 'forager':
            self._forage()
        elif self.role == 'nursemaid':
            self._care_larvae()
        elif self.role == 'builder':
            self._build()

    # Добыча ресурсов на карте фуражирами
    def _forage(self):

        if self.carries_food >= self.carry_capacity or self.carries_water >= self.carry_capacity:
            self._return_to_colony()
        elif self.target_resource:
            self._collect_resource()
        else:

            food_critical = self.colony.food < 30
            water_critical = self.colony.water < 15

            if food_critical and water_critical:
                if self.colony.food / 100 < self.colony.water / 50:
                    self._find_resource('food')
                else:
                    self._find_resource('water')
            elif food_critical:
                self._find_resource('food')
            elif water_critical:
                self._find_resource('water')
            elif self.colony.food < 100:
                self._find_resource('food')
            elif self.colony.water < 50:
                self._find_resource('water')
            else:
                self.rest()

    # Забота о личинках няньками
    def _care_larvae(self):

        if not self.colony.larvae:
            self.rest()
            return

        # Находим самую голодную личинку
        hungry_larva = min(self.colony.larvae, key=lambda l: l.nutrition_level, default=None)

        if hungry_larva:
            hungry_larva.nutrition_level += 0.2
            self.stamina -= 5
            print(f"👶 Нянька ускорила рост личинки. (теперь: {hungry_larva.nutrition_level})")

        self.rest()

    # Строительство муравейника рабочими
    def _build(self):

        if self.colony.size >= 5:
            self._forage()
            return

        self.colony.build_progress += 0.2
        self.stamina -= 5

        required_progress = 100 * self.colony.size
        if self.colony.build_progress >= required_progress:
            self.colony.size += 1
            self.colony.build_progress = 0
            print(f"🏠 Колония {self.colony.name} выросла до уровня {self.colony.size}")

            # Бонус прибавка к ресурсам
            self.colony.food += 50
            self.colony.water += 30

    # Найти ближайший ресурс
    def _find_resource(self, resource_type=None):

        if not self.colony.resources:
            print("Ресурсов на карте нет")
            return

        # Если указан тип ресурса, то ищем нужный
        if resource_type:
            available = [r for r in self.colony.resources if r.type == resource_type and r.amount > 0]
        else:
            available = [r for r in self.colony.resources if r.amount > 0]

        if not available:
            return

        # Ищем ближайший ресурс
        nearest = min(
            available,
            key=lambda r: ((self.x - r.x)**2 + (self.y - r.y)**2)**0.5
        )
        self.target_resource = nearest

    # Идти к цели и собрать ресурс
    def _collect_resource(self):

        target = self.target_resource
        if not target or target.is_depleted():
            self.target_resource = None
            return

        self.move(target.x, target.y)

        distance = ((self.x - target.x)**2 + (self.y - target.y)**2)**0.5
        if distance <= 5:

            if target.type == 'food':
                amount = target.consume(self.carry_capacity)
                if amount > 0:
                    self.carries_food += amount
                    print(f"🍎 Рабочий собрал {amount} еды")

            elif target.type == 'water':
                amount = target.consume(self.carry_capacity)
                if amount > 0:
                    self.carries_water += amount
                    print(f"💧 Рабочий собрал {amount} воды")

            if target.is_depleted():
                self.target_resource = None
                self._find_resource()
        else:
            pass

    # Вернуться домой и сдать еду
    def _return_to_colony(self):

        self.move(self.colony.x, self.colony.y)

        distance = ((self.x - self.colony.x)**2 + (self.y - self.colony.y)**2)**0.5
        if distance <= 16:

            if self.carries_food > 0:
                self.colony.food += self.carries_food
                print(f"🔄 Рабочий принес {self.carries_food} еды. В колонии: {self.colony.food}")
                self.carries_food = 0

            if self.carries_water > 0:
                self.colony.water += self.carries_water
                print(f"🔄 Рабочий принес {self.carries_water} воды. В колонии: {self.colony.water}")
                self.carries_water = 0

            return

class Resource:

    def __init__(self, x, y, type, amount=50, base_amount=50, base_type='food'):
        self.x = x
        self.y = y
        self.type = type
        self.amount = amount
        self.base_type = base_type
        self.base_amount = base_amount
        self.respawn_timer = 0

    # Собрать ресурс с карты
    def consume(self, amount):
        taken = min(amount, self.amount)
        self.amount -= taken
        return taken

    # Проверка закончился ли ресурс
    def is_depleted(self):
        return self.amount <= 0

    # Восстановить тот же ресурс в новом случайном месте
    def recover(self, max_x=700, max_y=350):
        self.x = random.randint(15, max_x)
        self.y = random.randint(0, max_y)
        self.type = self.base_type
        self.amount = self.base_amount
        self.respawn_timer = 0
        print(f"🌱 Ресурс {self.type} восстановлен в ({self.x}, {self.y})")

    # Создать случайный ресурс
    @staticmethod
    def create(max_x=700, max_y=350, food_amount=50, water_amount=50):

        x = random.randint(15, max_x)
        y = random.randint(0, max_y)

        res_type = random.choice(['food', 'water'])
        if res_type == 'food':
            base_amount = food_amount
            base_type = res_type
        elif res_type == 'water':
            base_amount = water_amount
            base_type = res_type

        # Небольшой разброс количества ресурса
        amount = random.randint(base_amount - 10, base_amount + 10)
        return Resource(x, y, res_type, amount, base_amount, base_type)

class Larva:

    def __init__(self, colony, x, y, food_cost=0.5, water_cost=0.5):
        self.colony = colony
        self.x = x
        self.y = y
        self.food_cost = food_cost
        self.water_cost = water_cost
        self.nutrition_level = 0

    # Поедание запасов колонии
    def feed(self, food_amount, water_amount):

        actual_food = min(self.food_cost, food_amount)
        actual_water = min(self.water_cost, water_amount)

        if self.colony.food >= actual_food and self.colony.water >= actual_water:
            self.colony.food -= actual_food
            self.colony.water -= actual_water
            self.nutrition_level += actual_food * 2
            return True
        return False

    # Превращение личинки во взрослого муравья
    def develop(self):
        print(f"🐛 Личинка развивается. Уровень: {self.nutrition_level}")

        # Если колония переполнена, то не вылупляются личинки
        if self.colony.is_full():
            print(f"🏠 Колония переполнена. Личинка ждёт места.")
            return

        if self.nutrition_level >= 60:
            base_role = 'soldier'
        else:
            base_role = 'worker'

        soldiers_count = len([a for a in self.colony.ants if isinstance(a, Soldier) and a.is_alive])
        workers_count = len([a for a in self.colony.ants if isinstance(a, Worker) and a.is_alive])

        # На 3 рабочих максимум 1 солдат
        max_allowed_soldiers = max(1, workers_count // 3)
        if soldiers_count >= max_allowed_soldiers and base_role == 'soldier':
            final_role = 'worker'
        else:
            final_role = base_role

        if final_role == 'soldier':
            soldier = Soldier(
                self.colony,
                self.x,
                self.y,
                self.colony.max_ant_age,
                self.colony.max_soldier_power,
                self.colony.soldier_patrol_radius
            )
            self.colony.ants.append(soldier)
            print(f"⚔️ Личинка стала ВОИНОМ")
        elif final_role == 'worker':

            if self.colony.larvae:

                # На 3 личинки максимум 1 нянька
                larvae_count = len(self.colony.larvae)
                required_nursemaids = max(1, larvae_count // 3)
                nursemaids_count = len([a for a in self.colony.ants if isinstance(a, Worker)
                                        and a.is_alive and a.role == 'nursemaid'])

                if nursemaids_count <= required_nursemaids:
                    if random.random() < 0.4:
                        worker_role = 'nursemaid'
                    else:
                        worker_role = 'forager'
                else:
                    if random.random() < 0.4:
                        worker_role = 'builder'
                    else:
                        worker_role = 'forager'
            else:

                if random.random() < 0.4:
                    worker_role = 'builder'
                else:
                    worker_role = 'forager'

            worker = Worker(
                self.colony,
                self.x,
                self.y,
                self.colony.max_ant_age,
                self.colony.max_worker_capacity,
                worker_role,
            )
            self.colony.ants.append(worker)
            print(f"🐜 Личинка стала РАБОЧИМ")

        self.colony.larvae.remove(self)