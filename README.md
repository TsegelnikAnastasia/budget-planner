# Планирование бюджета проекта (курсовая работа, вариант 25)

Стек: Node.js + Express 5, PostgreSQL 15 (Docker), Prisma 6, express-session, bcrypt, Vanilla JS.

## Запуск
1. `docker compose up -d` — запустить PostgreSQL (порт 5433).
2. Скопировать `.env.example` в `.env`, заполнить `SESSION_SECRET`.
3. `npm install`
4. `npx prisma generate`
5. `npx prisma migrate deploy` (или `npx prisma db push`, если миграций нет)
6. `npm run seed` — тестовые данные (необязательно).
7. `npm start` → http://localhost:3000

Учётные записи: администратор `admin / admin123`, пользователь `user1 / user123` (после `npm run seed`).

## Структура
- `config/` — подключение к БД, константы
- `models/` — классы User, Stage, Project (вся бизнес-логика расчётов)
- `utils/` — AppError, валидаторы, округление денег
- `middleware/` — проверка входа/прав, обработчик ошибок
- `services/` — бизнес-логика и работа с БД
- `controllers/` — обработка HTTP-запросов
- `routes/` — таблица маршрутов
- `public/` — фронтенд
- `scripts/` — служебные скрипты (seedDemo, clearUsers)

## Ожидаемые результаты тестовых данных (seed)
| Проект | Часов | Итоговая стоимость | Для заказчика (с накладными, рисками, НДС) |
|---|---|---|---|
| Интернет-магазин | 400 | 12 900,00 | 20 124,00 |
| Мобильное приложение | 120 | 3 760,00 | 5 865,60 |
| Сайт-визитка | 15 | 450,00 | 702,00 |
