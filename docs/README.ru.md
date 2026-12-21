<div align="center">
  <img src="../apps/web/public/favicon.svg" width="104" height="104" alt="Логотип NPCIRS">

  # NPCIRS

  <!-- TODO: расшифровка аббревиатуры NPCIRS -->

  **Планирование поставок крови: одна таблица на регион.**

  Организации в ведении каждого субъекта Российской Федерации и каждого федерального органа, их объёмы и цены по продуктам крови, загрузка из Word и печать обратно в Word.

  [English](../README.md) · [Русский](README.ru.md) · [Español](README.es.md) · [한국어](README.ko.md)

  [![Запуск](https://img.shields.io/badge/Запуск-make%20dev-e11d48?style=for-the-badge)](#быстрый-старт)
  [![CI](https://github.com/d9911/NPCIRS-website/actions/workflows/ci.yml/badge.svg)](https://github.com/d9911/NPCIRS-website/actions/workflows/ci.yml)
  [![MIT](https://img.shields.io/badge/License-MIT-c9513e)](../LICENSE)

  <img src="images/desktop-en-dark.jpg" alt="Главная страница в тёмной теме" width="100%">

  <img src="images/phone-ru-light.jpg" alt="Возможности поставок на телефоне, светлая тема" width="32%">
  <img src="images/phone-ko-dark.jpg" alt="Главная на телефоне, тёмная тема, корейский" width="32%">
</div>

## Что внутри

| | |
| --- | --- |
| **Главная** | Итоги по регионам, организациям и каждому продукту крови, блок «Планирование поставок», крупнейшие регионы и структура задач. |
| **Возможности поставок** | 85 субъектов и 72 федеральных органа из классификатора r1022 с поиском. Выберите любой, чтобы редактировать его организации в таблице как в электронной таблице. |
| **Проверка при вводе** | ИНН с контрольной цифрой, числа в формате `NUMERIC(17,6)`, обязательное наименование. Кнопка «Сохранить» недоступна, пока есть ошибки. |
| **Word туда и обратно** | Загрузка таблицы из `.docx` (печатная форма или простая таблица), печать установленной формы «СВЕДЕНИЯ о возможностях организаций…». |
| **Надёжное сохранение** | Таблица сохраняется целиком в одной транзакции. При уходе с несохранёнными строками приложение переспрашивает. |
| **Четыре языка, две темы** | Английский, русский, испанский, корейский; светлое и тёмное стекло. |
| **PWA** | Устанавливается как приложение; списки и статистика доступны офлайн. |

<img src="images/desktop-ru-light.jpg" alt="Таблица возможностей поставок в светлой теме" width="100%">

## Быстрый старт

Нужны Node.js 24+ и Docker.

```bash
make install
make dev      # Postgres в Docker, API на :3010, веб на http://localhost:5180
```

Или весь стек в Docker:

```bash
make up       # http://localhost:8090
```

При первом запуске API создаёт таблицы, загружает классификатор и при `SEED_DEMO=true` несколько демонстрационных организаций. Их названия, адреса и ИНН выдуманы.

## Команды

| Команда | Что делает |
| --- | --- |
| `make dev` | Postgres в Docker, API и веб с перезагрузкой |
| `make db` / `make db-stop` | Запустить или остановить только Postgres |
| `make db-reset` | Удалить том базы и запустить Postgres заново |
| `make up` / `make down` / `make logs` | Стек в Docker |
| `make check` | Типы, линтеры (ESLint, Prettier, Steiger) и тесты: то же, что в CI |
| `make build` | Продакшен-сборка обоих приложений |
| `make format` | Prettier и автоисправления ESLint |
| `make deploy-vercel` | Выложить веб на Vercel (нужен публичный API в `VITE_API_URL`) |

## API

```bash
curl localhost:3010/api/regions                                  # субъекты и федеральные органы
curl localhost:3010/api/regions/0100000000/suppliers             # организации одного региона
curl -X PUT localhost:3010/api/regions/0100000000/suppliers \
  -H 'Content-Type: application/json' \
  -d '{"rows":[{"name":"Центр крови","inn":"7707083893","plasmaMax":"12.5"}]}'
curl -o form.docx localhost:3010/api/regions/0100000000/suppliers/export.docx
curl -X POST localhost:3010/api/suppliers/import \
  -H 'Content-Type: application/octet-stream' --data-binary @form.docx
curl localhost:3010/api/stats
```

`PUT` заменяет таблицу региона: строки с `id` обновляются, без `id` добавляются, отсутствующие удаляются. Импорт только разбирает файл; строки попадают в базу, когда пользователь нажимает «Сохранить».

ТЗ отбирает коды длиной 10, начинающиеся с `0` или `13`. В приложенном к ТЗ классификаторе большинство кодов субъектов начинаются с 1–9, и это правило оставило бы 6 субъектов из 85. API следует смыслу правила: коды субъектов `NNN0000000` и действующие федеральные органы `13…`.

## Профили функций

`VITE_FEATURE_PROFILE` (`production` или `development`) включает загрузку из Word, печать в Word и наклон карточек. См. `apps/web/src/shared/config/features.ts`.

## Разработка

У каждого приложения свой `package.json`, корневой `Makefile` запускает их. Веб устроен по [Feature-Sliced Design](https://feature-sliced.design):

| Слой | Что здесь |
| --- | --- |
| `app` | роутер, каркас страницы, глобальные стили и токены |
| `pages` | главная, возможности поставок, заглушки разделов, «не найдено» |
| `widgets` | боковое меню, список регионов, таблица организаций |
| `features` | загрузка из Word, печать в Word, тема, язык, установка |
| `entities` | регион, организация-поставщик |
| `shared` | HTTP-клиент, конфигурация, i18n, утилиты, UI-кит |

ТЗ и классификатор r1022 лежат в [docs/spec](spec). Изменения описаны в [CHANGELOG.md](CHANGELOG.md).

## Лицензия

[MIT](../LICENSE) © 2022–2026 d9911
