# Гайд по написанию адаптивных компонентов

Есть два способа:

1. **CSS Media Queries**
2. **JS Media Queries**

Для поддержки SSR приоритет мы отдаём _первому способу_.

## CSS Media Queries

Изначально писать адаптивность стоит через **CSS Media Queries**.

Для медиа запросов мы используем [custom-media-queries](https://preset-env.cssdb.org/features/#custom-media-queries).
Текущие медиа запросы можно посмотреть в типе [CSSCustomMedias](../packages/vkui/src/lib/adaptivity/types.ts).

При разработке следует предусмотреть возможность переопределения параметров адаптивности через `AdaptivityProvider`.

**Пример 1.**

```tsx
<AdaptivityProvider density="compact">
  <Component />
</AdaptivityProvider>
```

_Component.tsx_

```tsx
import { classNames } from '@vkontakte/vkjs';
import { useAdaptivity } from '../../hooks/useAdaptivity';
import styles from './Component.module.css';

const densityClassNames = {
  none: styles.densityNone, // означает, что `density` не определён в `AdaptivityProvider` – используем `@media`
  compact: styles.densityCompact,
};

const Component = () => {
  const { density = 'none' } = useAdaptivity();

  return (
    <div
      className={classNames(
        styles.host,
        // компонент слушает только compact
        density !== 'regular' && densityClassNames[density],
      )}
    />
  );
};
```

_Component.module.css_

```css
/* Равносильно модификатору `densityRegular` */
.host {
  color: red;
  padding: 20px;
}

.densityCompact {
  padding: 10px;
}

@media (--density-compact) {
  .densityNone {
    padding: 10px;
  }
}
```

Мы задаём `padding: 10px;` для размера `density-compact` и `padding: 20px;` для размера `density-regular`.
В `@media (--density-compact)` мы задаём `padding: 10px;` для компонента только если `density` не переопределен.

**Пример 2.**

```tsx
<AdaptivityProvider viewWidth={ViewWidth.TABLET}>
  <Component />
</AdaptivityProvider>
```

_Component.tsx_

```tsx
import { classNames } from '@vkontakte/vkjs';
import { useAdaptivity } from '../../hooks/useAdaptivity';
import { viewWidthToClassName } from '../../lib/adaptivity';
import styles from './Component.module.css';

const viewWidthClassNames = {
  none: styles.viewWidthNone, // означает, что viewWidth не определён в AdaptivityProvider – используем `@media`
  smallTabletMinus: styles.viewWidthSmallTabletMinus,
  smallTabletPlus: styles.viewWidthSmallTabletPlus,
};

const Component = () => {
  const { viewWidth } = useAdaptivity();

  return (
    <div
      className={classNames(styles.host, viewWidthToClassName(viewWidthClassNames, viewWidth))}
    />
  );
};
```

_Component.module.css_

```css
.host {
  color: red;
}

.viewWidthSmallTabletPlus {
  color: blue;
}

@media (--viewWidth-smallTabletPlus) {
  .viewWidthNone {
    color: blue;
  }
}

.viewWidthSmallTabletMinus {
  color: green;
}

@media (--viewWidth-smallTabletMinus) {
  .viewWidthNone {
    color: green;
  }
}
```

По историческим причинам, в JS (см. [AdaptivityProvider](../packages/vkui/src/components/AdaptivityProvider/AdaptivityProvider.tsx))
и в CSS (см. [customMedias.generated.css](../packages/vkui/src/styles/customMedias.generated.css)) по-разному определяются брейкпоинты. В CSS они
выходят более расширенными, а в JS ограничиваются точечными значениями. Для конвертации этой разницы создана функция [viewWidthToClassName](../packages/vkui/src/lib/adaptivity/functions.ts).

### Хук [useAdaptivityConditionalRender](../packages/vkui/src/hooks/useAdaptivityConditionalRender/useAdaptivityConditionalRender.tsx)

Помогает скрывать/показать блок в зависимости от `@media` или `AdaptivityProvider`.

### Подводные камни

В процессе перевода существующих компонентов на новую систему адаптивности возникли места, в которых пришлось отступить
от стандартного поведения.

- `.modeNone`

  [GroupContainer](../packages/vkui/src/components/Group/GroupContainer.tsx) добавляет класс `.modeNone`, когда режим `layoutMode` не задан и его не удалось определить из контекста. В этом случае ширину учитывают [стили Group](../packages/vkui/src/components/Group/Group.module.css): начиная с `--viewWidth-smallTabletPlus` группа выглядит как карточка, на более узком экране — как `plain`.

## JS Media Queries

**JS Media Queries** мы используем только для компонентов, которые гарантировано будут показаны после **первого**
рендера страницы. Если разметка зависит от размера экрана, при SSR возможна ошибка гидратации. На стороне сервера нет
доступа к клиентским API, которые используются для реализации **JS Media Queries**.

Зачастую это _всплывающие окна_: **модалки**, **тултипы**, **дропдауны** и др.

### Почему мы не рекомендуем использовать **CSS Media Queries** для всплывающих окон

В случаях, где внешний вид компонента меняется в зависимости от размера вьюпорта, для адаптивности через CSS мы должны
создать несколько разметок (для мобильного и десктопа, например) и показывать только одну из них. Для _всплывающих окон_
такой подход обозначает дублирование атрибута `id`. При этом с точки зрения UX такие окна появляются либо после вызова
их программно, либо после вызова их пользователем, то есть рендериться на сервере они не будут. Поэтому для _всплывающих
окон_ мы используем адаптивность через JS. Для этого создан хук [`useAdaptivityWithJSMediaQueries()`](../packages/vkui/src/hooks/useAdaptivityWithJSMediaQueries.ts).

Например, [ModalPageInternal](../packages/vkui/src/components/ModalPage/ModalPageInternal.tsx) использует `useAdaptivityWithJSMediaQueries()`. Если окно должно открываться по нажатию, начните с закрытого состояния:

```tsx
const App = () => {
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>Открыть окно</Button>
      <ModalPage open={open} onClose={() => setOpen(false)}>
        Содержимое окна
      </ModalPage>
    </>
  );
};
```
