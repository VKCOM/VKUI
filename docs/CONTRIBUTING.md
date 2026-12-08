## Разработка

В проекте используется `yarn workspaces`.

Ознакомиться можно по ссылке [Workspaces | Yarn](https://yarnpkg.com/features/workspaces).

### Быстрый старт

1. Склонируйте репозиторий и перейдите в созданную директорию.
2. [Установите](https://nodejs.org/en/download) версию Node.js из [.nvmrc](../.nvmrc). Если у вас есть [nvm](https://github.com/nvm-sh/nvm), запустите `nvm install && nvm use` в корневой папке репозитория.
3. Если Corepack ещё не установлен, установите его командой `npm install -g corepack`. Включите его командой `corepack enable`.
4. Установите зависимости: `yarn install`.
5. Для работы с документацией запустите `yarn docs:website`. Для работы со Storybook создайте `packages/vkui/.env`, если его ещё нет (`touch packages/vkui/.env`), и запустите `yarn docs:storybook`.

По умолчанию Storybook доступен на `http://localhost:6006`.

### Дополнительные настройки по желанию

Добавить файл `.git-blame-ignore-revs` в свой git-конфиг:

```sh
git config blame.ignoreRevsFile .git-blame-ignore-revs
```

Это поможет игнорировать коммиты, связанные с изменениями стиля кода. `git blame` будет чище.

## Чеклист для компонента

### Организационные моменты

- Один PR — одна фича/багфикс (рефакторинги выносим в отдельный PR)
- Дизайн компонента описан в [Figma](https://www.figma.com/@vk)
- Компонент находится в своей папке в `src/components` и не делит её с другими публичными компонентами (один файл — один компонент)
- Добавьте MDX-страницу в `website/content/components` и подключите её к навигации в `website/content/components/_meta.tsx`. Чтобы компонент был доступен в примерах, добавьте его в `website/components/mdx/Playground/scope.ts`.
- Вся документация и предупреждения в коде компонента (`warnOnce`) написаны на русском языке

### Требования к Storybook

#### 1. Создание stories

- Каждый компонент должен иметь файл \*.stories.tsx в своей директории
- При необходимости можно добавлять дополнительные стори для демонстрации различных состояний компонента

#### 2. Добавление на страницу "Components Overview"

- Каждый новый компонент должен быть представлен на странице "Components Overview"
- Обязательно должно быть стори с названием "Playground", чтобы корректно работала навигация к странице компонента в сторибуке
- Подключение осуществляется через файл `packages/vkui/website/components-overview/config.tsx`
  - По умолчанию превью берется из стори компонента (обычно из "Playground")
  - Для сложных компонентов можно создать кастомное превью:
    - Кастомные превью размещаются в директории `packages/vkui/website/components-overview/custom-components-preview`
    - В `config.tsx` нужно указать использование кастомного превью вместо стандартного

### Требования к разработке

- В проекте используется [CSS Modules](https://github.com/css-modules/css-modules) (примеры можно увидить ниже).

  > ⚠️ [Composition](https://github.com/css-modules/css-modules/blob/master/docs/composition.md)
  >
  > Не используем композицию, т.к. в ней нет необходимости,
  > а также в будущем она может усложнить переход на другое решение.

- CSS-классы должны быть в формате camelCase: `elementNameModification`. [Гайд по написанию стилей](CSS_GUIDE.md)
- Свойства `className` и `style` навешиваются на корневой элемент компонента
- Свойства, не используемые в коде компонента, навешиваются на **главный** элемент компонента. По умолчанию главным является корневой элемент:

  ```jsx
  import { classNames } from '@vkontakte/vkjs';
  import styles from './Component.module.css';

  const Component = ({ className, ...restProps }) => (
    <div {...restProps} className={classNames(styles.host, className)} />
  );
  ```

  Бывают случаи, например, поле ввода, когда главным является именно `input`, а не обёртка:

  ```jsx
  import { classNames } from '@vkontakte/vkjs';
  import styles from './Input.module.css';

  const Input = ({ mode, style, className, ...restProps }) => {
    return (
      <div
        className={classNames(className, styles.host, mode === 'default' && styles.modeDefault)}
        style={style}
      >
        <input {...restProps} />
      </div>
    );
  };
  ```

- Компонент корректно отрисовывается, если не передавать никаких свойств. Вместо `defaultProps`, [deprecated для функциональных компонентов](https://github.com/facebook/react/pull/16210), задаём значения по умолчанию при деструктуризации:

  ```jsx
  import { classNames } from '@vkontakte/vkjs';
  import styles from './Component.module.css';

  const Component = ({ mode = 'default', className, ...restProps }) => (
    <div
      className={classNames(className, styles.host, mode === 'default' && styles.modeDefault)}
      {...restProps}
    />
  );
  ```

- Для цветов, скруглений, размеров, отступов и теней используются css-переменные из [vkui-tokens](https://github.com/VKCOM/vkui-tokens)
- Для типографии используются компоненты [Typography](https://vkui.io/components/typography) там, где это возможно
- Добавлен `export` компонента и его свойств в `packages/vkui/src/index.ts`
- При описании свойств для тестирования (data-testid) следует придерживаться следующего соглашения:
  - Шаблон JSDoc комментария: "Передает атрибут `data-testid` для <кого>"
  - Пример:
    ```tsx
    type AlertProps = {
      /**
       * Передает атрибут `data-testid` для кнопки закрытия
       */
      dismissButtonTestId?: string | undefined;
    };
    ```
- Компонент покрыт юнит- и скриншотными тестами. [Гайд по тестированию](TESTING.md)
- Компонент корректно отображается на всех платформах, размерах и цветовых схемах. В документации, включая Storybook, для всех этих параметров есть переключатели
- Код корректно работает на [поддерживаемых нами браузерах](https://github.com/VKCOM/VKUI#%D0%B1%D1%80%D0%B0%D1%83%D0%B7%D0%B5%D1%80%D1%8B)
- Для поддержки адаптивности следует придерживаться [гайда по написанию адаптивных компонентов](ADAPTIVITY_GUIDE.md)
- `a11y` (см. пример хорошего PR с внедрением доступности, на который можно равняться [#3337](https://github.com/VKCOM/VKUI/issues/3337)):
  - Компонент соответствует требованиям `a11y`
  - Написаны юнит-тесты на кейсы связанные с `a11y`
  - В документации компонента есть раздел про `a11y` (если необходимо)
  - Анимации, которые могут вызвать утомляемость у людей с нарушением вестибулярного аппарата,
    учитывают запрос `@media (prefers-reduced-motion: reduce)`. Зачастую это анимации появления/исчезновения.
    В них передвижения, по типу `transform: translate()`, и/или изменения размера, по типу `transform: scale()`,
    должны быть приведены к анимации через прозрачность, например, как сделано в `Alert`. Есть
    исключение, когда пользователь сам изменяет объект, например, swipe-back в компоненте `View`,
    или анимация совсем незначительная, например, как в `Switch` или в `<Cell mode="removable" />` (в **iOS**).

    В PR [#6979](https://github.com/VKCOM/VKUI/pull/6979) можно посмотреть больше примеров таких упрощений.
