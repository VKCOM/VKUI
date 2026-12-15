import * as React from 'react';
import { AppRoot } from '../AppRoot/AppRoot';
import { Popover } from './Popover';

export const PopoverModalPlayground = () => (
  <AppRoot>
    <div style={{ minHeight: '200vh', padding: 100 }}>
      <Popover
        modal
        content={
          <Popover modal content={<button>Nested content</button>}>
            <button>Open nested</button>
          </Popover>
        }
      >
        <button>Open parent</button>
      </Popover>
    </div>
  </AppRoot>
);

export const PopoverNestedReviewPlayground = ({
  modal = false,
  childZIndex,
}: {
  modal?: boolean;
  childZIndex?: number;
}) => {
  const [shown, setShown] = React.useState(true);
  return (
    <AppRoot>
      <div style={{ minHeight: '200vh', padding: 100 }}>
        <Popover
          shown={shown}
          onShownChange={setShown}
          keepMounted
          modal={modal}
          zIndex={1000}
          content={
            <Popover
              modal={modal}
              zIndex={childZIndex}
              content={
                <>
                  <button>Nested content</button>
                  <button onClick={() => setShown(false)}>Hide parent</button>
                </>
              }
            >
              <button>Open nested</button>
            </Popover>
          }
        >
          <button onClick={() => setShown(true)}>Open parent</button>
        </Popover>
      </div>
    </AppRoot>
  );
};
