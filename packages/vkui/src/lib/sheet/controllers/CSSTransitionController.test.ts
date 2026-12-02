import { describe, expect, it } from 'vitest';
import { CSSTransitionController } from './CSSTransitionController';

describe(CSSTransitionController, () => {
  it('clears the snap point immediately when transition-property is none', () => {
    const element = document.createElement('div');
    element.style.transitionProperty = 'none';
    element.style.transitionDuration = '0.4s';

    const controller = new CSSTransitionController<string>(element, '--snap-point');
    controller.set('100px');

    expect(element.style.getPropertyValue('--snap-point')).toBe('100px');

    controller.cleanupOnTransitionEnd();

    expect(element.style.getPropertyValue('--snap-point')).toBe('');
  });

  it('keeps the new drag position when the previous transition is canceled', () => {
    const element = document.createElement('div');
    element.style.transitionProperty = 'transform';
    element.style.transitionDuration = '0.4s';

    const controller = new CSSTransitionController<string>(element, '--snap-point');
    controller.set('100px').cleanupOnTransitionEnd();

    controller.disableTransition().set('70px');
    element.dispatchEvent(new Event('transitioncancel'));

    expect(element.style.getPropertyValue('--snap-point')).toBe('70px');
    expect(element.style.transition).toBe('none');
  });
});
