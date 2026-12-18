import { useState } from 'react';
import { AdaptivityProvider } from '../AdaptivityProvider/AdaptivityProvider';
import { AppRoot } from '../AppRoot/AppRoot';
import { ConfigProvider } from '../ConfigProvider/ConfigProvider';
import { ModalPage } from './ModalPage';

export const ModalPageKeyboardScrollPlayground = () => {
  const [open, setOpen] = useState(false);

  return (
    <ConfigProvider platform="ios">
      <AdaptivityProvider>
        <AppRoot scroll="contain">
          <button onClick={() => setOpen(true)}>Open ModalPage</button>
          <ModalPage
            id="modal"
            open={open}
            onClose={() => setOpen(false)}
            settlingHeight={75}
            noFocusToDialog
            disableOpenAnimation
            disableCloseAnimation
            footer={<textarea aria-label="Comment" />}
          >
            Comments
          </ModalPage>
        </AppRoot>
      </AdaptivityProvider>
    </ConfigProvider>
  );
};
