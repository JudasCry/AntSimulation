import os
import django

# Настраиваем Django для работы скрипта
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'ant_simulation.settings')
django.setup()

from ants.models import Colony, Queen, Soldier, Worker, Resource, Larva
import random

def run_simulation(steps=10):

    print("🐜 ЗАПУСК СИМУЛЯЦИИ")
    print("=" * 40)

    # Создаём колонию
    colony = Colony()
    colony.resources = []

    # Создаём ресурсы
    for _ in range(10):
        x = random.randint(0, 400)
        y = random.randint(0, 400)
        res_type = random.choice(['food', 'water'])
        amount = random.randint(20, 60)
        colony.resources.append(Resource(x, y, res_type, amount))
    print(f"🌍 Создано {len(colony.resources)} ресурсов")

    # Создаём муравьев
    queen = Queen(colony, 200, 200)
    colony.ants.append(queen)
    print("👑 Создана царица")

    for i in range(3):
        worker = Worker(colony, 200 + random.randint(-20, 20), 200 + random.randint(-20, 20))
        colony.ants.append(worker)
    print("🐜 Создано 3 рабочих")

    for i in range(2):
        soldier = Soldier(colony, 200 + random.randint(-30, 30), 200 + random.randint(-30, 30))
        colony.ants.append(soldier)
    print("⚔️ Создано 2 воина")

    print("\n" + "=" * 40)

    for step in range(1, steps + 1):

        print(f"\n--- ШАГ {step} ---")
        print(f"Еды в колонии: {colony.food}")
        print(f"Муравьев: {len([a for a in colony.ants if a.is_alive])}")

        for ant in colony.ants:
            if ant.is_alive:
                ant.perform_duty()

        for larva in colony.larvae[:]:
            larva.feed(5)
            if larva.nutrition_level >= 80:
                larva.develop()

if __name__ == "__main__":
    run_simulation(10)
