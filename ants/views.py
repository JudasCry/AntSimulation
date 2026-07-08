from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Colony, Queen, Soldier, Worker, Resource
from .serializers import StateSerializer
import random

# Хранилище состояния симуляции в памяти
simulation_state = {
    'colonies': [],
    'resources': [],
    'respawn_time': 10,
    'step': 0,
    'running': False,
}

@api_view(['POST'])
# Запустить симуляцию: создать колонию, муравьев и ресурсы
def start_simulation(request):

    global simulation_state

    # Получаем данные от React
    max_age = request.data.get('max_age', 2000)
    max_capacity = request.data.get('max_capacity', 50)
    max_power = request.data.get('max_power', 20)
    patrol_radius = request.data.get('patrol_radius', 50)

    queen_max_age = request.data.get('queen_max_age', 4000)
    larva_interval = request.data.get('larva_interval', 50)
    larva_food_cost = request.data.get('larva_food_cost', 0.5)
    larva_water_cost = request.data.get('larva_water_cost', 0.5)

    colony_count = request.data.get('colony_count', 1)
    min_colony_distance = request.data.get('min_colony_distance', 120)
    worker_count = request.data.get('worker_count', 2)
    soldier_count = request.data.get('soldier_count', 1)

    resource_count = request.data.get('resource_count', 10)
    respawn_time = request.data.get('respawn_time', 100)
    food_resource_amount = request.data.get('food_resource_amount', 50)
    water_resource_amount = request.data.get('water_resource_amount', 50)

    resources = []
    for _ in range(resource_count):
        resources.append(Resource.create(food_amount=food_resource_amount, water_amount=water_resource_amount))

    colonies = []
    colors = ['#DB6E00', '#A55300', '#7A3D00', '#592D00']
    positions = place_colonies(colony_count, min_distance=min_colony_distance)

    for i, (x, y) in enumerate(positions):

        colony = Colony(
            x=x,
            y=y,
            name=f"Колония {i + 1}",
            color=colors[i % len(colors)],
            resources=resources,
            colonies=colonies,
            max_ant_age=max_age,
            max_worker_capacity=max_capacity,
            max_soldier_power=max_power,
            soldier_patrol_radius=patrol_radius,
        )

        queen = Queen(
            colony=colony,
            x=colony.x,
            y=colony.y,
            queen_max_age=queen_max_age,
            larva_interval=larva_interval,
            larva_food_cost=larva_food_cost,
            larva_water_cost=larva_water_cost
        )
        colony.ants.append(queen)

        for _ in range(worker_count):
            worker = Worker(
                colony=colony,
                x=colony.x + random.randint(-10, 10),
                y=colony.y + random.randint(-10, 10),
                max_age=max_age,
                carry_capacity=max_capacity,
                role='forager',
            )
            colony.ants.append(worker)

        for _ in range(soldier_count):
            soldier = Soldier(
                colony=colony,
                x=colony.x + random.randint(-30, 30),
                y=colony.y + random.randint(-30, 30),
                max_age=max_age,
                power=max_power,
                patrol_radius=patrol_radius,
            )
            colony.ants.append(soldier)

        colonies.append(colony)

    # Обновляем ссылки на список колоний
    for colony in colonies:
        colony.colonies = colonies

    # Заполняем состояние симуляции
    simulation_state['colonies'] = colonies
    simulation_state['resources'] = resources
    simulation_state['respawn_time'] = respawn_time
    simulation_state['step'] = 0
    simulation_state['running'] = True

    print(f"🌍 Создано {colony_count} колоний и {resource_count} ресурсов")

    return Response({'status': 'started', 'message': 'Симуляция запущена!'})

@api_view(['POST'])
# Сделать шаг симуляции
def step_simulation(request):

    global simulation_state

    colonies = simulation_state['colonies']
    if not colonies:
        return Response({'error': 'Симуляция не запущена'}, status=400)

    resources = simulation_state['resources']

    for colony in colonies:
        colony.step()

    respawn_time = simulation_state.get('respawn_time', 10)

    # Восстановление ресурсов
    for resource in resources[:]:
        if resource.is_depleted():
            resource.respawn_timer += 1
            if resource.respawn_timer >= respawn_time:
                resource.recover()

    simulation_state['step'] += 1
    return Response({'status': 'step_completed', 'step': simulation_state['step']})

@api_view(['GET'])
# Получить текущее состояние симуляции
def get_state(request):

    colonies = simulation_state['colonies']
    if not colonies:
        return Response({'error': 'Симуляция не запущена'}, status=400)

    resources = simulation_state['resources']
    all_ants = []
    colonies_data = []

    for colony in colonies:

        alive_ants = [a for a in colony.ants if a.is_alive]

        # Муравьи
        for ant in alive_ants:
            all_ants.append({
                'id': ant.id,
                'x': ant.x,
                'y': ant.y,
                'health': ant.health,
                'role': ant.__class__.__name__,
                'worker_role': ant.role if isinstance(ant, Worker) else '',
                'is_alive': ant.is_alive,
                'color': colony.color,
            })

        # Статистика по колониям
        colonies_data.append({
            'x': colony.x,
            'y': colony.y,
            'name': colony.name,
            'color': colony.color,
            'food': colony.food,
            'water': colony.water,
            'size': colony.size,
            'population': len(alive_ants),
            'queens': len([a for a in alive_ants if isinstance(a, Queen)]),
            'soldiers': len([a for a in alive_ants if isinstance(a, Soldier)]),
            'workers': len([a for a in alive_ants if isinstance(a, Worker)]),
            'larvae': len(colony.larvae),
        })

    # Ресурсы
    resources_data = [
        {
            'x': r.x,
            'y': r.y,
            'type': r.type,
            'amount': r.amount,
        }
        for r in resources
        if r.amount > 0
    ]

    data = {
        'colonies': colonies_data,
        'ants': all_ants,
        'resources': resources_data,
        'step': simulation_state['step'],
    }

    # Сериализация и отправка данных
    serializer = StateSerializer(data)
    return Response(serializer.data)

# Разместить колонии на карте
def place_colonies(count, max_x=700, max_y=350, min_distance=120):

    placed = []
    attempts = 0
    max_attempts = 1000

    while len(placed) < count and attempts < max_attempts:

        attempts += 1
        x = random.randint(50, max_x)
        y = random.randint(50, max_y)

        # Проверка не слишком ли близко к другим колониям
        too_close = False
        for px, py in placed:
            if ((x - px)**2 + (y - py)**2)**0.5 < min_distance:
                too_close = True
                break

        if not too_close:
            placed.append((x, y))

    return placed