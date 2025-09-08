#!/bin/bash

# Скрипт для остановки проекта курсов

echo "🛑 Остановка веб-сервиса по управлению курсами..."

# Останавливаем процессы по PID файлам
if [ -f "server.pid" ]; then
    SERVER_PID=$(cat server.pid)
    if kill -0 $SERVER_PID 2>/dev/null; then
        kill $SERVER_PID
        echo "✅ Сервер остановлен (PID: $SERVER_PID)"
    fi
    rm server.pid
fi

if [ -f "client.pid" ]; then
    CLIENT_PID=$(cat client.pid)
    if kill -0 $CLIENT_PID 2>/dev/null; then
        kill $CLIENT_PID
        echo "✅ Клиент остановлен (PID: $CLIENT_PID)"
    fi
    rm client.pid
fi

# Дополнительная очистка процессов
pkill -f "uvicorn" 2>/dev/null && echo "✅ Остатки сервера очищены"
pkill -f "react-scripts" 2>/dev/null && echo "✅ Остатки клиента очищены"

echo "🎉 Все процессы остановлены"
