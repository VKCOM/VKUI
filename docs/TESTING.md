## Быстрый старт

- `node --run test` — запускает все unit-тесты;
- `node --run test:e2e` — запускает в Docker-контейнере скриншотные тесты;
- `node --run test:e2e-update` — запускает в Docker-контейнере обновление скриншотных тестов.

## Виды тестов

Особенности ручной проверки модального окна с виртуальной клавиатурой описаны в [заметке о клавиатуре и прокрутке](VIRTUAL_KEYBOARD.md).

### Unit-тесты

Используем:

- [vitest](https://vitest.dev/)
- [react-testing-library](https://testing-library.com/docs/react-testing-library/example-intro)
- [vitest-axe](https://github.com/chaance/vitest-axe)

Описываем в файлах:

- Если это обычная функция, то `moduleName.test.ts`, (например, [`packages/vkui/src/lib/adaptivity/functions.test.ts`](../packages/vkui/src/lib/adaptivity/functions.test.ts))
- Если это React-компонент, то `ComponentName.test.tsx` (например, [`Checkbox.test.tsx`](../packages/vkui/src/components/Checkbox/Checkbox.test.tsx))

### Скриншотные тесты

Используем:

- [@playwright/test](https://playwright.dev/docs/test-intro) и gallery-компоненты Playwright
- [git-lfs](https://git-lfs.github.com) – помогает от раздувания репозитория из-за эталонных скриншотов.
- [Docker](https://www.docker.com/products/docker-desktop) – запускаем тесты в докере, чтобы для тестов было одинаковое окружение, что в CI, что локально. Этим достигается одинаковый рендер страницы. Для примера, шрифты рендерятся по разному в зависимости от ОС.

Описываем в файлах:

- Тест-кейсы и вызов API Playwright в `ComponentName.e2e.tsx` (например, [Accordion.e2e.tsx](../packages/vkui/src/components/Accordion/Accordion.e2e.tsx))
- Примеры компонента в `ComponentName.e2e-playground.tsx` (например, [Accordion.e2e-playground.tsx](../packages/vkui/src/components/Accordion/Accordion.e2e-playground.tsx))

[Галерея](../packages/vkui/playwright/gallery/main.tsx) загружает файлы `*.e2e-playground.tsx` в браузере. В тесте передаём в `mount()` имя экспорта и свойства компонента.

Настраиваем:

- В папке [packages/vkui/src/testing/e2e](../packages/vkui/src/testing/e2e) задаём кастомные свойства, создаём утилитарные функции уменьшающие бойлерплейт. Вот основные помощники:
  - [constants.ts](../packages/vkui/src/testing/e2e/constants.ts) – стоит обратить внимание на `TEST_CLASS_NAMES` (ищи примеры использования в коде).
  - [ComponentPlayground](../packages/vkui/src/testing/e2e/ComponentPlayground.tsx) – помогает создавать песочницу компонентов с разными вариациями его параметров.
  - [screenshotWithClipToContent](../packages/vkui/src/testing/e2e/screenshotWithClipToContent.ts) – обрезает скриншот до контентной части.
    > Напрямую её использовать не придётся. Она используется в `expectScreenshotClippedToContent()`, которая доступна через аргументы `test`.
    >
    > ```ts
    > test("base", async ({ expectScreenshotClippedToContent }) => {
    >   // ...
    >   await expectScreenshotClippedToContent();
    > });
    > ```
- В папке [packages/vkui/playwright](../packages/vkui/playwright) подключаем шрифты, CSS и gallery для компонентных тестов.
- В файле [packages/vkui/playwright-ct.config.ts](../packages/vkui/playwright-ct.config.ts) конфигурируем Playwright.
- Примеры переменных для локального запуска приведены в [packages/vkui/.env.development.local](../packages/vkui/.env.development.local).

#### Как формируются названия скриншотов?

За это отвечает функция [generateCustomScreenshotName](../packages/vkui/src/testing/e2e/utils.tsx), которая используется внутри `expectScreenshotClippedToContent()`.

Далее примеры того как отработает функция. Как входные данные возьмём:

- platform: 'android'
- browserName: 'chromium'
- colorScheme: 'light'

```tsx
test("Example", async ({ expectScreenshotClippedToContent }) => {
  // ...
  await expectScreenshotClippedToContent(); // => мы получим скриншот с названием 'example-android-chromium-light-1-snap.webp'
  await expectScreenshotClippedToContent(); // => мы получим скриншот с названием 'example-android-chromium-light-2-snap.webp'
});

test.describe("Example", () => {
  test("My AWESOME case description", async ({
    expectScreenshotClippedToContent,
  }) => {
    // ...
    await expectScreenshotClippedToContent(); // => мы получим скриншот с названием 'example-my-awesome-case-description-android-chromium-light-1-snap.webp'
  });
});
```

#### Запускаем тесты только для конкретных платформ

1. Перечисляем нужные платформы в `onlyForPlatforms`. Например, `test.use({ onlyForPlatforms: ['vkcom'] })` пропустит тесты на Android и iOS.
2. Если в тестовом файле есть другие тесты, то оборачиваем в `test.describe`, иначе `test.use` будет действовать и на них.

Пример

```tsx
// Accordion.e2e.tsx
import { test } from '@vkui-e2e/test';

test.describe(() => {
  test.use({ onlyForPlatforms: ['vkcom'] });
  test('Accordion', async ({ mount, expectScreenshotClippedToContent, componentPlaygroundProps }) => {
    await mount('AccordionPlayground', componentPlaygroundProps);
    await expectScreenshotClippedToContent();
  });
});
```

#### Зашиваем параметры адаптивности

1. Используем `test.use({ adaptivityProviderProps: {} })`;
2. Если в тестовом файле есть другие тесты, то оборачиваем в `test.describe`, иначе `test.use` будет действовать и на них.

Пример

```tsx
// Accordion.e2e.tsx
import { test } from '@vkui-e2e/test';
import { ViewWidth } from '../../lib/adaptivity';

test.describe(() => {
  test.use({ adaptivityProviderProps: { viewWidth: ViewWidth.TABLET } });
  test('Accordion', async ({ mount, expectScreenshotClippedToContent, componentPlaygroundProps }) => {
    await mount('AccordionPlayground', componentPlaygroundProps);
    await expectScreenshotClippedToContent();
  });
});
```

#### Debug

Для начала надо будет скачать браузеры, делаем это следующей командой:

```
node --run playwright:install
```

Если `packages/vkui/.env` ещё нет, скопируйте файл с примерами настроек:

```sh
cp packages/vkui/.env.development.local packages/vkui/.env
```

Чтобы ограничить запуск, укажите проекты в `PLAYWRIGHT_FORCE_PROJECTS` и шаблоны путей к тестам в `PLAYWRIGHT_TEST_MATCH`. Формат значений приведён в `.env.development.local`.

##### Live Debugging

1. Запускаем команду

   ```
   node --run test:e2e:ci -- --debug
   ```

2. Запустится Playwright Inspector и указанный браузер.
   > Подробнее см. https://playwright.dev/docs/debug#live-debugging

#### Troubleshooting

##### Ошибка `Unknown story` при вызове `mount()`

Проверьте, что имя в `mount()` совпадает с именем экспорта в файле `*.e2e-playground.tsx`. Например, тест [Accordion](../packages/vkui/src/components/Accordion/Accordion.e2e.tsx) передаёт строку `'AccordionPlayground'`.

## Покрытие

Чтобы сгенерировать отчёт о покрытии unit-тестами в каталоге `coverage/`:

> Note: карта покрытия будет создана только для пакета `@vkontakte/vkui`

```sh
node --run test:ci && node --run test:coverage
```
