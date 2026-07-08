import React, { useState, useEffect, useRef } from 'react';

const Statistics = ({ colonies, ants, resources, step, history, setHistory }) => {

    // Ссылка на Canvas для графика популяции //
    const chartRef = useRef(null);

    // Вычисление данных для панели статистики //
    const totalColonies = colonies.length;

    const totalLarvae = colonies.reduce((sum, c) => sum + c.larvae, 0);
    const totalFood = colonies.reduce((sum, c) => sum + c.food, 0);
    const totalWater = colonies.reduce((sum, c) => sum + c.water, 0);

    const totalResources = resources ? resources.length : 0;
    const foodResources = resources ? resources.filter(r => r.type === 'food').length : 0;
    const waterResources = resources ? resources.filter(r => r.type === 'water').length : 0;

    const aliveAnts = ants.filter(a => a.is_alive);
    const totalAnts = aliveAnts.length;

    const totalQueens = aliveAnts.filter(a => a.role === 'Queen').length;
    const totalSoldiers = aliveAnts.filter(a => a.role === 'Soldier').length;
    const totalWorkers = aliveAnts.filter(a => a.role === 'Worker').length;

    const totalForagers = aliveAnts.filter(a => a.worker_role === 'forager').length;
    const totalNursemaids = aliveAnts.filter(a => a.worker_role === 'nursemaid').length;
    const totalBuilders = aliveAnts.filter(a => a.worker_role === 'builder').length;

    // Добавляем данные в историю при изменении colonies //
    useEffect(() => {

        if (colonies && colonies.length > 0) {

            setHistory(prev => {

                const newData = {
                    queens: totalQueens,
                    soldiers: totalSoldiers,
                    workers: totalWorkers,
                    larvae: totalLarvae,
                    foragers: totalForagers,
                    nursemaids: totalNursemaids,
                    builders: totalBuilders,
                };

                // Добавляем только если данные изменились //
                const last = prev[prev.length - 1];
                if (last &&
                    last.queens === newData.queens &&
                    last.soldiers === newData.soldiers &&
                    last.workers === newData.workers &&
                    last.larvae === newData.larvae) {
                    return prev;
                }

                // Ограничение истории 100 точками //
                const newHistory = [...prev, newData];
                if (newHistory.length > 100) {
                    return newHistory.slice(-100);
                }
                return newHistory;
            });
        }
    }, [colonies]);

    // Отрисовка графика динамики популяции при обновлении истории //
    useEffect(() => {

        const canvas = chartRef.current;
        if (!canvas || history.length === 0) return;

        const ctx = canvas.getContext('2d');
        const W = canvas.width;
        const H = canvas.height;

        ctx.clearRect(0, 0, W, H);
        ctx.fillStyle = '#f9f9f9';
        ctx.fillRect(0, 0, W, H);

        // Находим максимальный элемент для масштабирования //
        const maxValue = Math.max(
            1,
            ...history.map(d => Math.max(
                d.queens, d.soldiers, d.workers, d.larvae,
                d.foragers || 0, d.nursemaids || 0, d.builders || 0
            ))
        );

        const padding = 20;
        const graphW = W - padding * 2;
        const graphH = H - padding * 2;

        // Данные для отрисовки линий графика //
        const dataTypes = [
            { key: 'queens', color: '#FFD700', label: 'Королевы' },
            { key: 'soldiers', color: '#FF4444', label: 'Воины' },
            { key: 'larvae', color: '#4CAF50', label: 'Личинки' },
            { key: 'foragers', color: '#964B00', label: 'Фуражиры' },
            { key: 'nursemaids', color: '#F19CBB', label: 'Няньки' },
            { key: 'builders', color: '#FFA500', label: 'Строители' },
        ];

        // Отрисовка линий //
        dataTypes.forEach(({ key, color }) => {

            const data = history.map(d => d[key] || 0);

            ctx.beginPath();
            ctx.strokeStyle = color;
            ctx.lineWidth = 2;

            for (let i = 0; i < data.length; i++) {
                const x = padding + (i / (data.length - 1 || 1)) * graphW;
                const y = padding + graphH - (data[i] / maxValue) * graphH;
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.stroke();
        });

        // Подписи значений //
        ctx.fillStyle = 'black';
        ctx.font = '12px Arial';
        ctx.textAlign = 'right';

        const numSteps = Math.min(9, Math.max(5, Math.floor(maxValue / 10) + 1));
        const stepSize = maxValue / (numSteps - 1);

        for (let i = 0; i < numSteps; i++) {
            const val = i * stepSize;
            const y = padding + graphH - (val / maxValue) * graphH;
            ctx.fillText(Math.round(val), padding - 4, y + 3);
        }

    }, [history]);

    // Если нет колоний, то показываем заглушку //
    if (!colonies || colonies.length === 0) {
        return (
            <div style={styles.container}>
                <h4 style={styles.title}>📊 Статистика</h4>
                <div style={styles.empty}>
                    <span>⏳ Запустите симуляцию</span>
                </div>
            </div>
        );
    }

    return (

        <div style={styles.container}>

            <div style={styles.header}>
                <h4 style={styles.title}>📊 Статистика</h4>
                <StatItem icon="⏳" label="Шаг" value={step || 0} />
            </div>

            <div style={styles.separator}/>

            {/* Общие показатели */}
            <div style={styles.sectionTitle}>📈 Общая</div>

            <div style={styles.row}>
                <StatItem icon="🏠" label="Колоний" value={totalColonies} />
                <StatItem icon="🐜" label="Муравьев" value={totalAnts} />
                <StatItem icon="🐛" label="Личинок" value={totalLarvae} />
            </div>

            <div style={styles.separator}/>

            {/* Муравьи по классам */}
            <div style={styles.row}>
                <StatItem icon="👑" label="Королевы" value={totalQueens} color="#FFD700" />
                <StatItem icon="⚔️" label="Воины" value={totalSoldiers} color="#FF0000" />
                <StatItem icon="🛠️" label="Рабочие" value={totalWorkers} color="#0000FF" />
            </div>

            <div style={styles.separator}/>

            {/* Муравьи по ролям */}
            <div style={styles.row}>
                <StatItem icon="📦" label="Фуражиры" value={totalForagers} color="#964B00" />
                <StatItem icon="🤱" label="Няньки" value={totalNursemaids} color="#F19CBB" />
                <StatItem icon="🦺️" label="Строители" value={totalBuilders} color="#FFA500" />
            </div>

            <div style={styles.separator}/>

            {/* Ресурсы */}
            <div style={styles.row}>
                <StatItem icon="🍎" label="Еда" value={totalFood} color="#008000" />
                <StatItem icon="💧" label="Вода" value={totalWater} color="#42AAFF" />
                <StatItem icon="🌱" label="Ресурсов" value={totalResources} color="#32CD32"/>
            </div>

            <div style={styles.separator}/>

            {/* Статистика по колониям */}
             <div style={styles.sectionTitle}>🏠 По колониям</div>

            {colonies.map((colony, index) => {

                const colonyAnts = ants.filter(a =>
                    a.is_alive &&
                    colonies[index] &&
                    a.color === colony.color
                );

                const colonyForagers = colonyAnts.filter(a => a.worker_role === 'forager').length;
                const colonyNursemaids = colonyAnts.filter(a => a.worker_role === 'nursemaid').length;
                const colonyBuilders = colonyAnts.filter(a => a.worker_role === 'builder').length;

                const colonyTotal = colony.queens + colony.soldiers + colony.workers;

                return (

                    <div key={index} style={styles.colonyCard}>

                        {/* Название колонии с цветом, уровнем, личинками и муравьями */}
                        <div style={styles.colonyHeader}>
                            <span style={{
                                display: 'inline-block',
                                width: '12px',
                                height: '12px',
                                borderRadius: '50%',
                                backgroundColor: colony.color,
                                marginRight: '6px'
                            }} />
                            <span style={styles.colonyName}>{colony.name}</span>
                            <span style={styles.colonyLevel}>𝑳𝐕𝑳 {colony.size}</span>
                            <span style={styles.colonyLarvae}>🐛 {colony.larvae}</span>
                            <span style={styles.colonyTotal}>🐜 {colonyTotal}</span>
                        </div>

                        {/* Детали колонии */}
                        <div style={styles.colonyDetails}>
                            <div style={styles.colonyRow}>
                                <span>👑<span style={{ color: '#FFD700' }}>{colony.queens}</span></span>
                                <span>⚔️<span style={{ color: '#FF0000' }}>{colony.soldiers}</span></span>
                                <span>🛠️<span style={{ color: '#0000FF' }}>{colony.workers}</span></span>
                                <span>📦<span style={{ color: '#964B00' }}>{colonyForagers}</span></span>
                                <span>🤱<span style={{ color: '#F19CBB' }}>{colonyNursemaids}</span></span>
                                <span>🦺<span style={{ color: '#FFA500' }}>{colonyBuilders}</span></span>
                                <span>🍎<span style={{ color: '#008000' }}>{Math.round(colony.food)}</span></span>
                                <span>💧<span style={{ color: '#42AAFF' }}>{Math.round(colony.water)}</span></span>
                            </div>
                        </div>
                    </div>
                );
            })}

            {/* График популяции */}
            <div style={styles.separator}/>
            <div style={styles.sectionTitle}>📈 Динамика популяции</div>
            <canvas
                ref={chartRef}
                width={300}
                height={200}
                style={{
                    width: '100%',
                    height: '200px',
                    backgroundColor: '#1a1a2e',
                    borderRadius: '4px',
                    border: '1px solid #3a3a4a',
                }}
            />

            {/* Легенда графика */}
            <div style={{ ...styles.colonyRow, justifyContent: 'center', gap: '15px' }}>
                <span style={styles.legendItem}>
                    <span style={{ ...styles.legendLine, backgroundColor: '#FFD700' }} />
                    Королевы
                </span>
                <span style={styles.legendItem}>
                    <span style={{ ...styles.legendLine, backgroundColor: '#FF4444' }} />
                    Воины
                </span>
                <span style={styles.legendItem}>
                    <span style={{ ...styles.legendLine, backgroundColor: '#4CAF50' }} />
                    Личинки
                </span>
            </div>

            <div style={{ ...styles.colonyRow, justifyContent: 'center', gap: '15px' }}>
                <span style={styles.legendItem}>
                    <span style={{ ...styles.legendLine, backgroundColor: '#964B00' }} />
                    Фуражиры
                </span>
                <span style={styles.legendItem}>
                    <span style={{ ...styles.legendLine, backgroundColor: '#F19CBB' }} />
                    Няньки
                </span>
                <span style={styles.legendItem}>
                    <span style={{ ...styles.legendLine, backgroundColor: '#FFA500' }} />
                    Строители
                </span>
            </div>

        </div>
    );
};

// Компонент одного общего показателя //
const StatItem = ({ icon, label, value, color = '#333' }) => {
    return (
        <div style={styles.statItem}>
            <span style={styles.icon}>{icon}</span>
            <span style={styles.label}>{label}:</span>
            <span style={{ ...styles.value, color }}>{value}</span>
        </div>
    );
};

// Стили //
const styles = {
    container: {
        backgroundColor: '#f9f9f9',
        padding: '10px 14px',
        borderRadius: '8px',
        border: '1px solid #3a3a4a',
        width: '100%',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '14px',
        fontWeight: 'bold',
    },
    title: {
        margin: 0,
        fontSize: '14px',
        fontWeight: 'bold',
    },
    sectionTitle: {
        fontSize: '14px',
        fontWeight: 'bold',
        marginTop: '6px',
        marginBottom: '6px',
    },
    row: {
        display: 'flex',
        flexWrap: 'nowrap',
        gap: '2px 8px',
        marginBottom: '1px',
    },
    statItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
    },
    icon: {
        fontSize: '14px',
    },
    label: {
        color: '#333',
        fontSize: '12px',
    },
    value: {
        fontWeight: 'bold',
        fontSize: '14px',
        minWidth: '20px',
        color: '#cdd6f4',
    },
    separator: {
        height: '1px',
        backgroundColor: '#3a3a4a',
        margin: '4px 0',
    },
    empty: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        color: '#6c7086',
        fontSize: '14px',
        padding: '10px 0',
    },
    colonyCard: {
        border: '1px solid #3a3a4a',
        borderRadius: '8px',
        padding: '6px 10px',
        marginBottom: '4px',
        cursor: 'pointer',
        transition: 'all 0.2s',
    },
    colonyHeader: {
        display: 'flex',
        alignItems: 'center',
        fontSize: '13px',
        gap: '8px',
    },
    colonyName: {
        fontWeight: 'bold',
        flex: 1,
    },
    colonyLevel: {
        fontWeight: 'bold',
        flex: 1,
    },
    colonyLarvae: {
        fontSize: '12px',
        fontWeight: 'bold',
    },
    colonyTotal: {
        fontSize: '12px',
        fontWeight: 'bold',
    },
    colonyDetails: {
        marginTop: '6px',
        paddingTop: '6px',
        borderTop: '1px solid #3a3a4a',
    },
    colonyRow: {
        display: 'flex',
        gap: '12px',
        fontSize: '12px',
        padding: '2px 0',
    },
    legendItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '6px',
        fontSize: '12px',
    },
    legendLine: {
        display: 'inline-block',
        width: '20px',
        height: '3px',
    },
};

export default Statistics;