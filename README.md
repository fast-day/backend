# Приветствую 👋 Показываю один раз как запустить проект

*Поднимем приложение одной командой через docker.*

Тебе понадобятся свободные порты: `8080`, `9001`, `5433`, `6379` и услановленный Docker

## Смотри че делаем дальше
**1. Клонируй репо**

```bash
git clone https://github.com/fast-day/backend.git demo-backend
cd demo-backend
```

**2. Супер! Идем дальше. Теперь создай `.env` файлик**
```bash
# Linux
cp .env.example .env
```
```bash
# Windows
copy .env.example .env
```

**3. А теперь давай запустим машинку** 
```bash
docker compose -f docker-compose.demo.yml up --build
```

*Подожди пару минут пока образ соберется.*


## Так, Теперь посмотрим че у нас имеется
| СЕРВИС | URL |
| :--- | :--- |
| API-дока | http://localhost:8080/docs |
| Postman | https://www.postman.com/crm222-3709/workspace/backend-demo-api |
| PostgreSQL | `localhost:5433` |
| Redis | `localhost:6379` |
| MinIO | http://localhost:9001 |

*PS. Доку в Postman не описывал. Если хочешь протестить ручки, велком.*

### Подключение к PostgreSQL, Redis и MinIO

### Через GUI-клиент

Подойдёт любой: BeekeeperStudio DBeaver, pgAdmin, RedisInsight и т.д.

| Параметр | PostgreSQL | Redis |
| :--- | :--- |:--- |
| Host | `localhost` | `localhost` |
| Port | `5433` | `6379` |
| User | из `.env` | - |
| Password | из `.env` | из `.env`, если задан |
| Database | из `.env` | - |

### *ИЛИ* Через терминал
```bash
# PostgreSQL: подставь user и db из .env
psql -h localhost -p 5433 -U <user> -d <db>
```
```bash
# Redis
redis-cli -h localhost -p 6379
```

### MinIO
Тут все проще. Открой http://localhost:9001 и войди с логином и паролем из `.env`

## Напомню как остановить
```bash
# Остановить
docker compose -f docker-compose.demo.yml down
```
```bash
# Остановить и удалить все данные
docker compose -f docker-compose.demo.yml down -v
```

> Это демо-сборка. Все порты открыты наружу, пароли дефолтные. Проверяй, смотри и пиши если че найдешь)

*Захочешь поковырять фронт: [инуструкция как запустить фронт](https://github.com/fast-day/crm)*
