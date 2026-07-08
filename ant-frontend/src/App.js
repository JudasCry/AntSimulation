import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import SimulationCanvas from './components/SimulationCanvas';
import Controls from './components/Controls';
import Statistics from './components/Statistics';

function App() {

    // Хук состояния симуляции //
    const [state, setState] = useState({
        colonies: [],
        ants: [],
        resources: [],
        step: 0,
    });

    // Хук состояния автоматического режима //
    const [isRunning, setIsRunning] = useState(false);

    // Хук скорости симуляции //
    const [speed, setSpeed] = useState(10);

    // Хуки параметров симуляции //
    const [maxAge, setMaxAge] = useState(2000);
    const [maxCapacity, setMaxCapacity] = useState(50);
    const [maxPower, setMaxPower] = useState(20);
    const [patrolRadius, setPatrolRadius] = useState(50);

    const [queenMaxAge, setQueenMaxAge] = useState(4000);
    const [larvaInterval, setLarvaInterval] = useState(50);
    const [larvaFoodCost, setLarvaFoodCost] = useState(0.5);
    const [larvaWaterCost, setLarvaWaterCost] = useState(0.5);

    const [colonyCount, setColonyCount] = useState(1);
    const [minColonyDistance, setMinColonyDistance] = useState(120);
    const [workerCount, setWorkerCount] = useState(2);
    const [soldierCount, setSoldierCount] = useState(1);

    const [resourceCount, setResourceCount] = useState(10);
    const [respawnTime, setRespawnTime] = useState(100);
    const [foodResourceAmount, setFoodResourceAmount] = useState(50);
    const [waterResourceAmount, setWaterResourceAmount] = useState(50);

    // Хук ссылки на таймер //
    const timerRef = useRef(null);

    // Хук состояния истории популяции //
    const [history, setHistory] = useState([]);

    // Загрузить текущее состояние симуляции с сервера //
    const loadState = async () => {
        try {
            // Получаем данные и заполняем состояние //
            const response = await axios.get('/api/state/');
            const newState = {
                colonies: response.data.colonies || [],
                ants: response.data.ants || [],
                resources: response.data.resources || [],
                step: response.data.step || 0,
            };

            setState(newState);

            // Проверка на вымирание колонии //
            const alive = newState.ants.filter(a => a.is_alive).length;
            if (alive === 0 && newState.ants.length === 0) {
                clearInterval(timerRef.current);
                setIsRunning(false);
                console.log('⏹️ Колония вымерла!');
            }
        } catch (error) {
            console.error('Ошибка загрузки:', error);
        }
    };

    // Старт симуляции //
    const startSimulation = async () => {

        setHistory([]);

        // Отправляем команду "START" с параметрами симуляции //
        await axios.post('/api/start/', {

            max_age: maxAge,
            max_capacity: maxCapacity,
            max_power: maxPower,
            patrol_radius: patrolRadius,

            queen_max_age: queenMaxAge,
            larva_interval: larvaInterval,
            larva_food_cost: larvaFoodCost,
            larva_water_cost: larvaWaterCost,

            colony_count: colonyCount,
            min_colony_distance: minColonyDistance,
            worker_count: workerCount,
            soldier_count: soldierCount,

            resource_count: resourceCount,
            respawn_time: respawnTime,
            food_resource_amount: foodResourceAmount,
            water_resource_amount: waterResourceAmount,
        });
        await loadState();
    }

    // Шаг симуляции //
    const stepSimulation = async () => {
        try{
            await axios.post('/api/step/'); // Отправляем команду "STEP"
            await loadState();
        } catch (error) {
            console.error('Ошибка шага:', error);
        }
    }

    // Автоматический режим //
    const toggleAutoRun = () => {
        if (isRunning) {
            clearInterval(timerRef.current);
            setIsRunning(false);
        } else {
            timerRef.current = setInterval(stepSimulation, speed);
            setIsRunning(true);
        }
    };

    // Обновление скорости //
    const handleSpeedChange = (newSpeed) => {
        setSpeed(newSpeed);
        if (isRunning) {
            clearInterval(timerRef.current);
            timerRef.current = setInterval(stepSimulation, newSpeed);
        }
    };

    // Остановка таймера при закрытии страницы //
    useEffect(() => {
          return () => clearInterval(timerRef.current);
    }, []);

     return (
        <div style={{ padding: '15px', fontFamily: 'Arial' }}>

            <h1 style={{ textAlign: 'center' }}>🐜 Муравьиная колония</h1>

            <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap' }}>

                <div style={{ flex: '0 0 auto' }}>
                    <SimulationCanvas
                        colonies={state.colonies}
                        ants={state.ants}
                        resources={state.resources}
                        step={state.step}
                    />
                </div>

                <div style={{ flex: '0 0 auto', width: '320px' }}>
                    <Statistics
                        colonies={state.colonies}
                        ants={state.ants}
                        resources={state.resources}
                        step={state.step}
                        history={history}
                        setHistory={setHistory}
                    />
                </div>

                <div>
                    <Controls

                        onStart={startSimulation}
                        onStep={stepSimulation}
                        onAuto={toggleAutoRun}

                        isRunning={isRunning}

                        speed={speed}
                        onSpeedChange={handleSpeedChange}

                        maxAge={maxAge}
                        onMaxAgeChange={setMaxAge}
                        maxCapacity={maxCapacity}
                        onMaxCapacityChange={setMaxCapacity}
                        maxPower={maxPower}
                        onMaxPowerChange={setMaxPower}
                        patrolRadius={patrolRadius}
                        onPatrolRadiusChange={setPatrolRadius}

                        queenMaxAge={queenMaxAge}
                        onQueenMaxAgeChange={setQueenMaxAge}
                        larvaInterval={larvaInterval}
                        onLarvaIntervalChange={setLarvaInterval}
                        larvaFoodCost={larvaFoodCost}
                        onLarvaFoodCostChange={setLarvaFoodCost}
                        larvaWaterCost={larvaWaterCost}
                        onLarvaWaterCostChange={setLarvaWaterCost}

                        colonyCount={colonyCount}
                        onColonyCountChange={setColonyCount}
                        minColonyDistance={minColonyDistance}
                        onMinColonyDistanceChange={setMinColonyDistance}
                        workerCount={workerCount}
                        onWorkerCountChange={setWorkerCount}
                        soldierCount={soldierCount}
                        onSoldierCountChange={setSoldierCount}

                        resourceCount={resourceCount}
                        onResourceCountChange={setResourceCount}
                        respawnTime={respawnTime}
                        onRespawnTimeChange={setRespawnTime}
                        foodResourceAmount={foodResourceAmount}
                        onFoodResourceAmountChange={setFoodResourceAmount}
                        waterResourceAmount={waterResourceAmount}
                        onWaterResourceAmountChange={setWaterResourceAmount}
                    />
                </div>
            </div>
        </div>
    );
}

export default App;