# AI Client React SPA

Готовый клиент под сервер:

```txt
https://testuser1-task1-3847.infra.wsk17.dev
```

## Запуск

```bash
npm install
npm run dev
```

Открыть в браузере адрес, который покажет Vite. Обычно:

```txt
http://localhost:5173
```

## Как получить API token

1. Открой сервер в браузере.
2. Войди в админку.
3. Создай или скопируй API token.
4. Вставь token в поле **API Token** в приложении и нажми **Сохранить**.

Токен хранится в `localStorage`, поэтому после перезагрузки страницы он остается.

## Что реализовано

- React SPA.
- React Router.
- Home со списком сервисов по алфавиту.
- ChatterBlast:
  - старт нового разговора;
  - продолжение текущего разговора;
  - polling ответа каждые 1 секунду;
  - эффект печатной машинки 2–20 мс на символ;
  - блокировка кнопки во время ответа.
- DreamWeaver:
  - генерация изображения по тексту;
  - polling статуса каждые 2 секунды;
  - прогресс в процентах;
  - preview/final image;
  - сохранение изображения;
  - upscale x2;
  - zoom in / zoom out через API.
- MindReader:
  - загрузка изображения;
  - отправка multipart/form-data;
  - вывод количества объектов;
  - красные рамки и подписи поверх изображения.
- Обработка ошибок:
  - 400 Bad Request;
  - 401 Unauthorized;
  - 403 Forbidden;
  - 404 Not Found;
  - 503 Service Unavailable.

## Где настроен API

Файл:

```txt
src/services/api.js
```

Главные настройки:

```js
const BASE_URL = 'https://testuser1-task1-3847.infra.wsk17.dev'
config.headers['X-API-TOKEN'] = token
```

## Тестовые картинки

В проект добавлена папка:

```txt
public/mindreader-images
```

Эти картинки можно использовать на странице MindReader для проверки распознавания.
