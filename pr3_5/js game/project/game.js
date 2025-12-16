import { Pokemon } from './Pokemon.js';
import { logs } from './logs.js';

export class Game {
    constructor() {
        // Ініціалізація DOM елементів
        this.$btnKick = document.getElementById('btn-kick');
        this.$btnSpecial = document.getElementById('btn-special');
        this.$logs = document.getElementById('logs');
        this.$logo = document.getElementById('logo-reset');
        this.$kickInfo = document.getElementById('kick-info');
        this.$specialInfo = document.getElementById('special-info');
        
        // Перевірка наявності елементів
        if (!this.$btnKick || !this.$btnSpecial) {
            console.error('Кнопки не знайдені! Перевірте HTML.');
        }
        
        this.character = null;
        this.enemy = null;
        this.isGameActive = false;
        
        // Лічильники кліків
        this.kickButtonCounter = this.createClickCounter(7);
        this.specialButtonCounter = this.createClickCounter(5);
        
        this.init();
    }
    
    createClickCounter(maxClicks) {
        let count = 0;
        
        return {
            getState: () => ({
                canClick: count < maxClicks,
                remaining: maxClicks - count,
                count: count,
                max: maxClicks
            }),
            increment: () => {
                if (count < maxClicks) {
                    count++;
                    return true;
                }
                return false;
            },
            reset: () => {
                count = 0;
            }
        };
    }
    
    updateUI() {
        // Оновлюємо кнопки
        const kickState = this.kickButtonCounter.getState();
        const specialState = this.specialButtonCounter.getState();
        
        this.$btnKick.textContent = `Thunder Jolt (${kickState.remaining})`;
        this.$btnSpecial.textContent = `Thunderbolt (${specialState.remaining})`;
        
        // Оновлюємо індикатори
        if (this.$kickInfo) {
            this.$kickInfo.textContent = `Залишилось Thunder Jolt: ${kickState.remaining}`;
            this.$kickInfo.className = `click-info ${kickState.remaining <= 2 ? 'critical' : kickState.remaining <= 4 ? 'warning' : ''}`;
        }
        
        if (this.$specialInfo) {
            this.$specialInfo.textContent = `Залишилось Thunderbolt: ${specialState.remaining}`;
            this.$specialInfo.className = `click-info ${specialState.remaining <= 2 ? 'critical' : specialState.remaining <= 4 ? 'warning' : ''}`;
        }
        
        // Стилі кнопок
        this.$btnKick.classList.remove('warning', 'critical', 'disabled-state');
        this.$btnSpecial.classList.remove('warning', 'critical', 'disabled-state');
        
        if (!kickState.canClick) {
            this.$btnKick.disabled = true;
            this.$btnKick.classList.add('disabled-state');
        } else {
            this.$btnKick.disabled = false;
            if (kickState.remaining <= 2) {
                this.$btnKick.classList.add('critical');
            } else if (kickState.remaining <= 4) {
                this.$btnKick.classList.add('warning');
            }
        }
        
        if (!specialState.canClick) {
            this.$btnSpecial.disabled = true;
            this.$btnSpecial.classList.add('disabled-state');
        } else {
            this.$btnSpecial.disabled = false;
            if (specialState.remaining <= 2) {
                this.$btnSpecial.classList.add('critical');
            } else if (specialState.remaining <= 4) {
                this.$btnSpecial.classList.add('warning');
            }
        }
    }
    
    init() {
        console.log('🚀 Ініціалізація гри...');
        
        // Створюємо покемонів
        this.character = new Pokemon('Pikachu', 100);
        this.enemy = new Pokemon('Charmander', 100, true);
        
        this.isGameActive = true;
        
        // Оновлюємо UI
        this.updateUI();
        
        // Додаємо обробники подій
        this.$btnKick.addEventListener('click', () => this.handleKick());
        this.$btnSpecial.addEventListener('click', () => this.handleSpecial());
        
        if (this.$logo) {
            this.$logo.addEventListener('click', () => {
                console.log('🔄 Рестарт гри...');
                this.restartGame();
            });
        }
        
        // Очищаємо логи
        this.clearLogs();
        this.addLog('🎮 Гра розпочата! Хай переможе найсильніший!');
        
        console.log('✅ Гра успішно ініціалізована!');
    }
    
    generateLog(attacker, defender, damage) {
        const randomIndex = Math.floor(Math.random() * logs.length);
        let log = logs[randomIndex];
        
        log = log.replace('[ПЕРСОНАЖ №1]', attacker.name);
        log = log.replace('[ПЕРСОНАЖ №2]', defender.name);
        log += ` (Шкода: ${damage}, Залишилось HP: ${defender.damageHP})`;
        
        return log;
    }
    
    handleKick() {
        if (!this.isGameActive) {
            console.warn('Гра не активна!');
            return;
        }
        
        const state = this.kickButtonCounter.getState();
        if (!state.canClick) {
            console.log('Ліміт Thunder Jolt вичерпано!');
            return;
        }
        
        const clicked = this.kickButtonCounter.increment();
        if (clicked) {
            console.log('⚡ Thunder Jolt Attack');
            
            // Оновлюємо UI
            this.updateUI();
            
            // Генеруємо шкоду
            const charDamage = this.random(5, 15);
            const enemyDamage = this.random(15, 25);
            
            // Завдаємо шкоди
            this.character.dealDamage(charDamage);
            this.enemy.dealDamage(enemyDamage);
            
            // Генеруємо логи
            const log1 = this.generateLog(this.enemy, this.character, charDamage);
            const log2 = this.generateLog(this.character, this.enemy, enemyDamage);
            
            this.addLog(log1, 'enemy-log');
            this.addLog(log2, 'character-log');
            
            // Перевіряємо переможця
            this.checkWinner();
        }
    }
    
    handleSpecial() {
        if (!this.isGameActive) {
            console.warn('Гра не активна!');
            return;
        }
        
        const state = this.specialButtonCounter.getState();
        if (!state.canClick) {
            console.log('Ліміт Thunderbolt вичерпано!');
            return;
        }
        
        const clicked = this.specialButtonCounter.increment();
        if (clicked) {
            console.log('💥 Thunderbolt Special Attack');
            
            // Оновлюємо UI
            this.updateUI();
            
            // Генеруємо шкоду
            const charDamage = this.random(2, 10);
            const enemyDamage = this.random(25, 35);
            
            // Завдаємо шкоди
            this.character.dealDamage(charDamage);
            this.enemy.dealDamage(enemyDamage);
            
            // Генеруємо логи
            const log1 = this.generateLog(this.enemy, this.character, charDamage);
            const log2 = this.generateLog(this.character, this.enemy, enemyDamage);
            
            this.addLog(log1, 'enemy-log');
            this.addLog(log2, 'special-log');
            
            // Перевіряємо переможця
            this.checkWinner();
        }
    }
    
    addLog(message, className = '') {
        if (!this.$logs) return;
        
        const p = document.createElement('p');
        p.textContent = `[${new Date().toLocaleTimeString()}] ${message}`;
        
        if (className) {
            p.className = className;
        }
        
        // Додаємо анімацію
        p.style.animation = 'slideIn 0.3s ease';
        
        // Вставляємо після заголовка
        const header = this.$logs.querySelector('.logs-header');
        if (header) {
            this.$logs.insertBefore(p, header.nextSibling);
        } else {
            this.$logs.appendChild(p);
        }
        
        // Обмежуємо кількість записів
        const allLogs = this.$logs.querySelectorAll('p');
        if (allLogs.length > 20) {
            allLogs[allLogs.length - 1].remove();
        }
    }
    
    clearLogs() {
        if (this.$logs) {
            this.$logs.innerHTML = '<div class="logs-header">Журнал бою</div>';
        }
    }
    
    checkWinner() {
        if (!this.character.isAlive() && !this.enemy.isAlive()) {
            this.endGame('🤝 Нічия! Обидва покемони вибули з бою.');
        } else if (!this.character.isAlive()) {
            this.endGame(`😭 ${this.character.name} програв бій! ${this.enemy.name} перемагає!`);
        } else if (!this.enemy.isAlive()) {
            this.endGame(`🎉 ${this.enemy.name} програв бій! ${this.character.name} перемагає!`);
        }
    }
    
    endGame(message) {
        this.isGameActive = false;
        
        // Блокуємо кнопки
        this.$btnKick.disabled = true;
        this.$btnSpecial.disabled = true;
        this.$btnKick.classList.add('disabled-state');
        this.$btnSpecial.classList.add('disabled-state');
        
        // Показуємо повідомлення
        setTimeout(() => {
            alert(message);
            this.addLog(`🏁 ${message}`);
        }, 300);
    }
    
    restartGame() {
        console.log('🔄 Перезапуск гри...');
        
        // Скидаємо покемонів
        this.character.reset();
        this.enemy.reset();
        
        // Скидаємо лічильники
        this.kickButtonCounter.reset();
        this.specialButtonCounter.reset();
        
        // Оновлюємо UI
        this.updateUI();
        
        // Очищаємо логи
        this.clearLogs();
        
        // Відновлюємо гру
        this.isGameActive = true;
        
        this.addLog('🔄 Гра перезапущена! Новий бій!');
    }
    
    random(min, max) {
        return Math.ceil(Math.random() * (max - min) + min);
    }
}