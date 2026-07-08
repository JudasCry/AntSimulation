import React, { useRef, useEffect } from 'react';

const SimulationCanvas = ({colonies, ants, resources, step}) => {

    const canvasRef = useRef(null); // Ссылка на DOM-элемент Canvas

    // Перерисовка Canvas при изменении данных симуляции //
    useEffect(() => {

        const canvas = canvasRef.current;
        if (!canvas) return;

        if (!colonies || !ants || !resources) {
            return;
        }

        const ctx = canvas.getContext('2d');

        const W = canvas.width;
        const H = canvas.height;

        // Очищаем холст //
        ctx.fillStyle  = '#f0f0f0';
        ctx.fillRect(0, 0, W, H);

        // Рисуем сетку //
        ctx.strokeStyle = '#ddd';
        ctx.lineWidth = 0.5;
        for (let i = 0; i <= 400; i += 40) {
            ctx.beginPath();
            ctx.moveTo(i * 2, 0);
            ctx.lineTo(i * 2, H);
            ctx.stroke();
            ctx.beginPath();
            ctx.moveTo(0, i * 2);
            ctx.lineTo(W, i * 2);
            ctx.stroke();
        }

        // Рисуем колонии //
        colonies.forEach(colony => {

            const cx = colony.x * 2;
            const cy = colony.y * 2;

            // Круг колонии //
            ctx.fillStyle = colony.color || '#8B4513';
            ctx.shadowColor = 'rgba(0,0,0,0.2)';
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(cx, cy, 30, 0, Math.PI * 2);
            ctx.fill();
            ctx.shadowBlur = 0;

            // Обводка //
            ctx.strokeStyle = '#333';
            ctx.lineWidth = 2;
            ctx.stroke();

        });

        // Рисуем ресурсы //
        resources.forEach(res => {

            const foodEmojis = ['🍎', '🍄', '🌰', '🌿', '🍒', '🍓', '🍇'];
            const seed = (res.x * 7 + res.y * 11) % foodEmojis.length;
            const foodEmoji = foodEmojis[seed];

            ctx.font = '28px Arial';
            if (res.type === 'food') ctx.fillText(foodEmoji, res.x * 2 - 14, res.y * 2 + 14);
            else ctx.fillText('💧', res.x * 2 - 14, res.y * 2 + 14);

        });

        // Рисуем муравьёв //
        ants.forEach(ant => {

            if (!ant.is_alive) return;

            const ax = ant.x * 2;
            const ay = ant.y * 2;

            // Цвета муравьёв //
            let color;
            if (ant.role === 'Queen') {
                color = '#FFD700';  // Золотой для царицы
            } else {
                color = ant.color || '#4444FF'; // Цвет колонии
            }

            ctx.shadowColor = 'rgba(0,0,0,0.2)';
            ctx.shadowBlur = 4;

            // Рисуем муравья //
            ctx.fillStyle = color;
            ctx.beginPath();
            ctx.arc(ax, ay, 10, 0, Math.PI * 2);
            ctx.fill();

            // Обводка //
            ctx.strokeStyle = 'rgba(0,0,0,0.3)';
            ctx.lineWidth = 0.5;
            ctx.stroke();
            ctx.shadowBlur = 0;

            // Роль (буква) //
            ctx.fillStyle = 'white';
            ctx.font = 'bold 10px Arial';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            let label = '?';
            if (ant.role === 'Queen') {
                label = 'Q';
            } else if (ant.role === 'Soldier') {
                label = 'S';
            } else if (ant.role === 'Worker') {
                if (ant.worker_role === 'forager') {
                    label = 'F';
                } else if (ant.worker_role === 'nursemaid') {
                    label = 'N';
                } else if (ant.worker_role === 'builder') {
                    label = 'B';
                } else {
                    label = 'W';
                }
            }

            ctx.fillText(label, ax, ay + 0.5);
            ctx.textBaseline = 'alphabetic';

        });

        // Легенда //
        const legendX = W - 150;
        const legendY = 20;
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(0,0,0,0.1)';
        ctx.fillRect(legendX, legendY, 130, 60 + 3 * 20 + 10);
        ctx.shadowBlur = 0;
        ctx.strokeStyle = '#ccc';
        ctx.lineWidth = 1;
        ctx.strokeRect(legendX, legendY, 130, 60 + 3 * 20 + 10);

        ctx.fillStyle = '#333';
        ctx.font = 'bold 11px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('🏷️ Легенда', legendX + 10, legendY + 16);

        const roles = [
            { label: 'Q', name: 'Царица' },
            { label: 'S', name: 'Солдат' },
            { label: 'L', name: 'Фуражир' },
            { label: 'N', name: 'Нянька' },
            { label: 'B', name: 'Строитель' },
        ];

        roles.forEach((role, i) => {

            const yPos = legendY + 20 + i * 20 + 14;

            // Буква //
            ctx.fillStyle = 'black';
            ctx.font = 'bold 12px Arial'
            ctx.textAlign = 'center'
            ctx.textBaseline = 'middle';
            ctx.fillText(role.label, legendX + 15, yPos - 2);
            ctx.textBaseline = 'alphabetic';

            // Название роли //
            ctx.fillStyle = '#333';
            ctx.font = '11px Arial';
            ctx.textAlign = 'left';
            ctx.fillText('— ' + role.name, legendX + 28, yPos + 1);
        });

    }, [colonies, ants, resources, step]);

    return (
        <canvas
            ref={canvasRef}
            width={1500}
            height={750}
            style={{
                border: '2px solid #333',
                backgroundColor: '#f0f0f0',
                borderRadius: '8px',
                boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
            }}
        />
    );
};

export default SimulationCanvas;