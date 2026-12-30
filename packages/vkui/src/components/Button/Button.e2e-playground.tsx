import { Icon12Add, Icon12Tag, Icon16Add, Icon24Camera } from '@vkontakte/icons';
import { ComponentPlayground, type ComponentPlaygroundProps } from '@vkui-e2e/playground-helpers';
import { ButtonGroup } from '../ButtonGroup/ButtonGroup';
import { Button, type ButtonProps } from './Button';

export const ButtonPlayground = (props: ComponentPlaygroundProps) => {
  return (
    <ComponentPlayground
      {...props}
      propSets={[
        {
          mode: ['primary', 'secondary', 'outline', 'link'],
          disabled: [undefined, true],
        },
        {
          size: ['s', 'm', 'l'],
          stretched: [undefined, true],
          href: [undefined, '#'],
          $adaptivity: 'y',
        },
        {
          mode: ['primary'],
          before: [<Icon16Add key="icon-16" />],
          $adaptivity: 'y',
        },
        {
          mode: ['outline'],
          before: [<Icon16Add key="icon-16" />],
        },
        {
          mode: ['primary'],
          before: [undefined, <Icon24Camera key="icon-24" />],
          counter: [16],
          size: ['l'],
          $adaptivity: 'y',
        },
        {
          mode: ['outline'],
          before: [undefined, <Icon24Camera key="icon-24" />],
          counter: [16],
          size: ['l'],
        },
        {
          mode: ['primary', 'secondary'],
          before: [<Icon24Camera key="icon-24" />],
          counter: [16],
          size: ['s', 'm', 'l'],
          disableSpinnerAnimation: [true],
          loading: [true],
        },
        {
          mode: ['primary', 'secondary', 'outline', 'link'],
          appearance: ['neutral', 'overlay', 'custom'],
        },
        {
          mode: ['primary'],
          appearance: ['neutral'],
          size: ['s', 'm', 'l'],
          $adaptivity: 'y',
        },
        {
          size: ['s', 'm', 'l'],
          stretched: [true],
          align: ['left', 'center', 'right'],
        },
        {
          size: ['s', 'm', 'l'],
          rounded: [true],
        },
        {
          elevation: ['1', '2', '3', '4'],
        },
      ]}
    >
      {(props: ButtonProps) => <Button {...props}>Кнопка</Button>}
    </ComponentPlayground>
  );
};

export const ButtonWithCounterPlayground = (props: ComponentPlaygroundProps) => {
  return (
    <ComponentPlayground
      {...props}
      propSets={[
        {
          mode: ['primary', 'secondary', 'outline', 'link'],
          appearance: ['neutral', 'overlay', 'custom'],
          size: ['s', 'm', 'l'],
          counter: [16],
        },
        {
          size: ['s', 'm', 'l'],
          counter: [0],
          after: [<Icon16Add key="after" />],
        },
      ]}
    >
      {(props: ButtonProps) => {
        const ButtonElement = <Button {...props}>Кнопка</Button>;
        if (props.appearance === 'overlay') {
          return (
            <div style={{ backgroundColor: 'var(--vkui--color_background_contrast_inverse)' }}>
              {ButtonElement}
            </div>
          );
        }
        return ButtonElement;
      }}
    </ComponentPlayground>
  );
};

export const ButtonLoadingPlayground = () => (
  <>
    <Button loading>Animated</Button>
    <Button loading disableSpinnerAnimation>
      Static
    </Button>
    <Button loading mode="link">
      Link
    </Button>
  </>
);

export const ButtonWithPaddingsPlayground = (props: ComponentPlaygroundProps) => {
  return (
    <ComponentPlayground
      {...props}
      propSets={[
        {
          size: ['s', 'm', 'l'],
          stretched: [true, false],
          before: [<Icon12Add key="before" />],
        },
        {
          size: ['s', 'm', 'l'],
          stretched: [true, false],
          after: [<Icon12Tag key="after" />],
          $adaptivity: 'y',
        },
      ]}
    >
      {(props: ButtonProps) => (
        <div style={{ display: 'flex', flexWrap: 'wrap' }}>
          {(['primary', 'secondary', 'outline', 'link'] as const).map((mode) => (
            <Button key={mode} {...props} mode={mode} onlyIcon />
          ))}
        </div>
      )}
    </ComponentPlayground>
  );
};

export const ButtonWithStatePlayground = (props: ComponentPlaygroundProps) => {
  return (
    <ComponentPlayground
      {...props}
      propSets={[
        {
          mode: ['primary', 'secondary', 'outline', 'link'],
          appearance: ['neutral', 'overlay', 'custom'],
          before: [<Icon24Camera key="icon-24" />],
          counter: [16],
        },
      ]}
    >
      {(props: ButtonProps) => {
        const ButtonElement = (
          <ButtonGroup>
            <Button {...props}>Кнопка</Button>
            <Button {...props} hovered>
              Кнопка
            </Button>
            <Button {...props} activated>
              Кнопка
            </Button>
          </ButtonGroup>
        );
        if (props.appearance === 'overlay') {
          return (
            <div style={{ backgroundColor: 'var(--vkui--color_background_contrast_inverse)' }}>
              {ButtonElement}
            </div>
          );
        }
        return ButtonElement;
      }}
    </ComponentPlayground>
  );
};
