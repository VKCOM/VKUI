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
