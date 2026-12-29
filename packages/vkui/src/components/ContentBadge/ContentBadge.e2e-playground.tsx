import type * as React from 'react';
import { Icon12Services, Icon16Services, Icon20ServicesFilled } from '@vkontakte/icons';
import { ComponentPlayground, type ComponentPlaygroundProps } from '@vkui-e2e/playground-helpers';
import { ContentBadge, type ContentBadgeProps } from './ContentBadge';

const containerStyle: React.CSSProperties = {
  position: 'relative',
  display: 'flex',
  alignItems: 'center',
  gap: 24,
  flexWrap: 'wrap',
  outline: '1px dashed',
  padding: 24,
  backgroundColor: 'var(--vkui--color_background_content)',
};

const overlayStyle: React.CSSProperties = {
  backgroundImage: 'linear-gradient(to top, #a18cd1 0%, #fbc2eb 100%)',
  borderRadius: 'var(--vkui--size_border_radius_paper--regular)',
};

export const ContentBadgePlayground = (props: ComponentPlaygroundProps) => {
  return (
    <ComponentPlayground
      {...props}
      propSets={[
        { size: ['s', 'm'], fade: [false, true], subtitle: [undefined, 'Subtitle'] },
        { appearance: ['neutral', 'overlay'], mode: ['primary', 'secondary'] },
        {
          appearance: ['custom'],
          appearanceCustomColor: ['#FF6699', 'var(--vkui--color_icon_tertiary)'],
          mode: ['primary', 'secondary'],
        },
      ]}
    >
      {({ size, children = 'Text', ...restProps }: ContentBadgeProps) => {
        const Icon = size === 's' ? Icon12Services : Icon16Services;
        const SingleIcon = size === 's' ? Icon16Services : Icon20ServicesFilled;

        return (
          <div
            style={
              restProps.appearance === 'overlay'
                ? { ...containerStyle, ...overlayStyle }
                : containerStyle
            }
          >
            <ContentBadge {...restProps} size={size}>
              {children}
            </ContentBadge>

            <ContentBadge {...restProps} size={size} before={<Icon aria-hidden="true" />}>
              {children}
            </ContentBadge>

            <ContentBadge {...restProps} size={size} after={<Icon aria-hidden="true" />}>
              {children}
            </ContentBadge>

            <ContentBadge
              {...restProps}
              size={size}
              before={<Icon aria-hidden="true" />}
              after={<Icon aria-hidden="true" />}
            >
              {children}
            </ContentBadge>

            <ContentBadge {...restProps} size={size} onlyIcon>
              <SingleIcon />
            </ContentBadge>
          </div>
        );
      }}
    </ComponentPlayground>
  );
};
