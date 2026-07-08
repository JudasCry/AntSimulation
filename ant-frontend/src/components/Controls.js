import React from 'react';

const Controls = ({

    onStart,
    onStep,
    onAuto,

    isRunning,
    speed,
    onSpeedChange,

    maxAge,
    onMaxAgeChange,
    maxCapacity,
    onMaxCapacityChange,
    maxPower,
    onMaxPowerChange,
    patrolRadius,
    onPatrolRadiusChange,

    queenMaxAge,
    onQueenMaxAgeChange,
    larvaInterval,
    onLarvaIntervalChange,
    larvaFoodCost,
    onLarvaFoodCostChange,
    larvaWaterCost,
    onLarvaWaterCostChange,

    colonyCount,
    onColonyCountChange,
    minColonyDistance,
    onMinColonyDistanceChange,
    workerCount,
    onWorkerCountChange,
    soldierCount,
    onSoldierCountChange,

    resourceCount,
    onResourceCountChange,
    respawnTime,
    onRespawnTimeChange,
    foodResourceAmount,
    onFoodResourceAmountChange,
    waterResourceAmount,
    onWaterResourceAmountChange,

}) => {

    return (
        <div>

            <div style={{display: 'flex', alignItems: 'center', gap: '15px', flexWrap: 'wrap'}}>

                <div>
                    {/* Кнопки старта, шага и авто-режима */}
                    <button onClick={onStart} style={buttonStyle}>▶ Старт</button>
                    <button onClick={onStep} style={{...buttonStyle,  backgroundColor: '#FF9800'}}>⏭ Шаг</button>
                    <button
                        onClick={onAuto}
                        style={{...buttonStyle,
                        backgroundColor: isRunning ? '#f44336' : '#4CAF50',}}>
                         {isRunning ? '⏹ Стоп' : '▶ Авто'}
                    </button>
                </div>

                {/* Ползунок скорости авто-режима */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '5px'}}>
                    <label>⚡ Скорость: <strong>{speed}ms</strong></label>
                    <br />
                    <input
                        type="range"
                        min="10"
                        max="100"
                        step="10"
                        value={speed}
                        onChange={(e) => onSpeedChange(Number(e.target.value))}
                        style={{ width: "180px" }}
                    />
                </div>
            </div>

            <div style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '20px',
                marginTop: '15px',
            }}>

                 {/* Группа ползунков для муравьёв */}
                <Group title="Муравьи" icon="🐜">

                    {/* Ползунок продолжительности жизни муравьёв */}
                    <div style={{ marginTop: '10px' }}>
                        <label>⏳ Продолжительность жизни: <strong>{maxAge}</strong></label>
                        <input
                            type="range"
                            min="500"
                            max="3000"
                            step="100"
                            value={maxAge}
                            onChange={(e) => onMaxAgeChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                    {/* Ползунок грузоподъёмности рабочего */}
                    <div style={{ marginTop: '10px' }}>
                        <label>💪 Грузоподъёмность рабочего: <strong>{maxCapacity}</strong></label>
                        <input
                            type="range"
                            min="10"
                            max="100"
                            step="5"
                            value={maxCapacity}
                            onChange={(e) => onMaxCapacityChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                    {/* Ползунок силы атаки воина */}
                    <div style={{ marginTop: '10px' }}>
                        <label>⚔️ Сила атаки воина: <strong>{maxPower}</strong></label>
                        <input
                            type="range"
                            min="10"
                            max="100"
                            step="5"
                            value={maxPower}
                            onChange={(e) => onMaxPowerChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                     {/* Ползунок радиуса патруля воина */}
                    <div style={{ marginTop: '10px' }}>
                        <label>⚔️ Радиус патруля воина: <strong>{patrolRadius}</strong></label>
                        <input
                            type="range"
                            min="20"
                            max="100"
                            step="10"
                            value={patrolRadius}
                            onChange={(e) => onPatrolRadiusChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                </Group>

                 {/* Группа ползунков для королевы */}
                <Group title="Королева" icon="👑">

                     {/* Ползунок продолжительности жизни королевы */}
                    <div style={{ marginTop: '10px' }}>
                        <label>⏳ Продолжительность жизни: <strong>{queenMaxAge}</strong></label>
                        <input
                            type="range"
                            min="2000"
                            max="6000"
                            step="500"
                            value={queenMaxAge}
                            onChange={(e) => onQueenMaxAgeChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                    {/* Ползунок интервала яиц личинок */}
                    <div style={{ marginTop: '10px' }}>
                        <label>🐛 Интервал личинок: <strong>{larvaInterval} шагов</strong></label>
                        <input
                            type="range"
                            min="10"
                            max="100"
                            step="5"
                            value={larvaInterval}
                            onChange={(e) => onLarvaIntervalChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                    {/* Ползунок интервала яиц личинок */}
                    <div style={{ marginTop: '10px' }}>
                        <label>🍎️ Расход еды на личинку: <strong>{larvaFoodCost}</strong></label>
                        <input
                            type="range"
                            min="0.1"
                            max="1"
                            step="0.1"
                            value={larvaFoodCost}
                            onChange={(e) => onLarvaFoodCostChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                    {/* Ползунок интервала яиц личинок */}
                    <div style={{ marginTop: '10px' }}>
                        <label>💧 Расход воды на личинку: <strong>{larvaWaterCost}</strong></label>
                        <input
                            type="range"
                            min="0.1"
                            max="1"
                            step="0.1"
                            value={larvaWaterCost}
                            onChange={(e) => onLarvaWaterCostChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                </Group>

                 {/* Группа ползунков для мира */}
                <Group title="Мир" icon="🌍">

                    {/* Ползунок количества колоний */}
                    <div style={{ marginTop: '10px' }}>
                        <label>🏠 Количество колоний: <strong>{colonyCount}</strong></label>
                        <input
                            type="range"
                            min="1"
                            max="4"
                            step="1"
                            value={colonyCount}
                            onChange={(e) => onColonyCountChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                      {/* Ползунок расстояния между колониями */}
                    <div style={{ marginTop: '10px' }}>
                        <label>↔ Расстояние между колониями: <strong>{minColonyDistance}</strong></label>
                        <input
                            type="range"
                            min="60"
                            max="210"
                            step="30"
                            value={minColonyDistance}
                            onChange={(e) => onMinColonyDistanceChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                    {/* Ползунок количества начальных рабочих */}
                    <div style={{ marginTop: '10px' }}>
                        <label>🛠️ Количество начальных рабочих: <strong>{workerCount}</strong></label>
                        <input
                            type="range"
                            min="1"
                            max="3"
                            step="1"
                            value={workerCount}
                            onChange={(e) => onWorkerCountChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                    {/* Ползунок количества начальных воинов */}
                    <div style={{ marginTop: '10px' }}>
                        <label>🛡️ Количество начальных воинов: <strong>{soldierCount}</strong></label>
                        <input
                            type="range"
                            min="1"
                            max="3"
                            step="1"
                            value={soldierCount}
                            onChange={(e) => onSoldierCountChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                </Group>

                  {/* Группа ползунков для ресурсов */}
                <Group title="Ресурсы" icon="🌼">

                    {/* Ползунок количества ресурсов */}
                    <div style={{ marginTop: '10px' }}>
                        <label>🌱 Количество ресурсов: <strong>{resourceCount}</strong></label>
                        <input
                            type="range"
                            min="5"
                            max="30"
                            step="1"
                            value={resourceCount}
                            onChange={(e) => onResourceCountChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                    {/* Ползунок времени восстановления ресурсов */}
                    <div style={{ marginTop: '10px' }}>
                        <label>⏱️ Время восстановления: <strong>{respawnTime}</strong></label>
                        <input
                            type="range"
                            min="100"
                            max="500"
                            step="100"
                            value={respawnTime}
                            onChange={(e) => onRespawnTimeChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                    {/* Ползунок количества еды в ресурсе */}
                    <div style={{ marginTop: '10px' }}>
                        <label>🍎 Среднее количество еды: <strong>{foodResourceAmount}</strong></label>
                        <input
                            type="range"
                            min="20"
                            max="100"
                            step="10"
                            value={foodResourceAmount}
                            onChange={(e) => onFoodResourceAmountChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                    {/* Ползунок количества воды в ресурсе */}
                    <div style={{ marginTop: '10px' }}>
                        <label>💧 Среднее количество воды: <strong>{waterResourceAmount}</strong></label>
                        <input
                            type="range"
                            min="20"
                            max="100"
                            step="10"
                            value={waterResourceAmount}
                            onChange={(e) => onWaterResourceAmountChange(Number(e.target.value))}
                            style={{ width: '150px' }}
                        />
                    </div>

                </Group>

            </div>
        </div>
    );
};

// Стиль кнопок //
const buttonStyle = {

    margin: '5px',
    padding: '8px 16px',
    border: 'none',
    borderRadius: '4px',
    color: 'white',
    cursor: 'pointer',

};

// Группа с заголовками //
const Group = ({ title, icon, children }) => {

    return (
        <div style={{
            marginTop: '15px',
            padding: '10px 15px',
            border: '1px solid #ddd',
            borderRadius: '8px',
            backgroundColor: '#f9f9f9',
        }}>
            <div style={{
                fontSize: '18px',
                fontWeight: 'bold',
                marginBottom: '10px',
                color: '#333'
            }}>
                {icon} {title}
            </div>
            {children}
        </div>
    );
};

export default Controls;