import * as React from 'react';

/**
 * Контекст для компонентов, которые используют `Touch` как корневую обёртку
 * и сохраняют всплытие событий касания от дочерних компонентов.
 */
const TouchRootContext: React.Context<boolean> = React.createContext<boolean>(false);

// eslint-disable-next-line import/no-default-export
export default TouchRootContext;
