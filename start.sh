#!/bin/bash

# Скрипт для быстрого запуска проекта курсов

echo "🚀 Запуск веб-сервиса по управлению курсами..."

# Проверяем, что мы в правильной директории
if [ ! -f "server/migrations.py" ]; then
    echo "❌ Запустите скрипт из корневой директории проекта"
    exit 1
fi

# Функция для проверки, запущен ли процесс
check_process() {
    if pgrep -f "$1" > /dev/null; then
        return 0
    else
        return 1
    fi
}

# Останавливаем существующие процессы
echo "🔄 Остановка существующих процессов..."
pkill -f "uvicorn" 2>/dev/null || true
pkill -f "react-scripts" 2>/dev/null || true

# Настройка базы данных
echo "📊 Настройка базы данных..."
cd server
source app/venv/bin/activate
python migrations.py reset
echo "✅ База данных настроена"

# Запуск сервера в фоне
echo "🖥️  Запуск сервера..."
nohup python3 -m uvicorn app.main:app --reload --host 0.0.0.0 --port 44445 > server.log 2>&1 &
SERVER_PID=$!

# Ждем запуска сервера
echo "⏳ Ожидание запуска сервера..."
sleep 5

# Проверяем, что сервер запустился
if check_process "uvicorn"; then
    echo "✅ Сервер запущен (PID: $SERVER_PID)"
else
    echo "❌ Ошибка запуска сервера"
    exit 1
fi

# Запуск клиента в фоне
echo "🌐 Запуск клиента..."
cd ../client
nohup npm run start > client.log 2>&1 &
CLIENT_PID=$!

# Ждем запуска клиента
echo "⏳ Ожидание запуска клиента..."
sleep 10

# Проверяем, что клиент запустился
if check_process "react-scripts"; then
    echo "✅ Клиент запущен (PID: $CLIENT_PID)"
else
    echo "❌ Ошибка запуска клиента"
    exit 1
fi

echo ""
echo "🎉 Проект успешно запущен!"
echo ""
echo "📱 Клиент: http://localhost:3000"
echo "🖥️  API: http://localhost:44445"
echo "📚 API Docs: http://localhost:44445/docs"
echo ""
echo "🔑 Тестовые данные:"
echo "   Организатор: organizer@mail.ru / ORGANIZER_12345"
echo ""
echo "📋 Логи:"
echo "   Сервер: server/server.log"
echo "   Клиент: client/client.log"
echo ""
echo "🛑 Для остановки:"
echo "   pkill -f uvicorn && pkill -f react-scripts"
echo ""

# Сохраняем PID процессов
echo $SERVER_PID > server.pid
echo $CLIENT_PID > client.pid

echo "💡 Процессы сохранены в server.pid и client.pid"
