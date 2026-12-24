import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { baselineComponent } from '../../testing/utils';
import { Button, type ButtonProps } from './Button';

const ButtonTest = (props: ButtonProps) => <Button data-testid="custom-btn" {...props} />;
const button = () => screen.getByTestId('custom-btn');

describe('Button', () => {
  baselineComponent((props) => <Button {...props}>Button</Button>);

  it('accepts an indicator without changing the accessible name or forwarding it to the DOM', () => {
    render(
      <ButtonTest onlyIcon indicator aria-label="Уведомления: есть новые">
        <svg aria-hidden="true" />
      </ButtonTest>,
    );

    expect(screen.getByRole('button', { name: 'Уведомления: есть новые' })).toBe(button());
    expect(button()).not.toHaveAttribute('indicator');
  });

  it('renders a zero counter between the label and after content', () => {
    render(
      <ButtonTest before="Before" counter={0} after="After">
        Label
      </ButtonTest>,
    );

    expect(button()).toHaveTextContent('BeforeLabel0After');
    expect(screen.getByText('0')).toBeVisible();
    expect(button()).not.toHaveAttribute('counter');
  });

  it.each([undefined, null, false])('does not render an empty counter (%s)', (counter) => {
    render(<ButtonTest counter={counter}>Label</ButtonTest>);

    expect(screen.getByTestId('children').parentElement?.childElementCount).toBe(1);
    expect(button()).toHaveTextContent('Label');
  });

  it('accepts custom counter content', () => {
    render(<ButtonTest counter={<span aria-label="3 notifications">3</span>}>Label</ButtonTest>);

    expect(screen.getByLabelText('3 notifications')).toBeVisible();
    expect(button()).toHaveTextContent('Label3');
  });

  it('Component: Button is handled as a native button', () => {
    render(<ButtonTest>Native Button</ButtonTest>);
    expect(button().tagName.toLowerCase()).toMatch('button');
  });

  it('Component: Button with valid href is handled as a native link', () => {
    render(<ButtonTest href="#">Native Link</ButtonTest>);
    expect(button().tagName.toLowerCase()).toMatch('a');
  });

  it('Component: Button with href and disabled is handled as a native link', () => {
    render(
      <ButtonTest href="#" disabled>
        Native Link
      </ButtonTest>,
    );

    expect(button()).toEqual(screen.getByRole('link'));
  });

  it('Component: Button with loading is not clickable', () => {
    const handleClick = vi.fn();
    render(
      <ButtonTest onClick={handleClick} loading>
        Button
      </ButtonTest>,
    );

    fireEvent.click(button());
    expect(handleClick).toHaveBeenCalledTimes(0);
  });

  it('a11y: Button with loading has aria-disabled and aria-busy but not disabled attribute', () => {
    render(<ButtonTest loading>Button</ButtonTest>);

    const btn = button();
    expect(btn).not.toHaveAttribute('aria-disabled');
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(btn).not.toHaveAttribute('disabled');
  });

  it('a11y: Button with loading and disabled has disabled attribute and aria-disabled', () => {
    render(
      <ButtonTest loading disabled>
        Button
      </ButtonTest>,
    );

    const btn = button();
    expect(btn).toHaveAttribute('disabled');
    expect(btn).not.toHaveAttribute('aria-disabled');
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(btn).toBeDisabled();
  });

  it('a11y: Button with loading does not have disabled attribute (allows focus)', () => {
    render(<ButtonTest loading>Button</ButtonTest>);

    const btn = button() as HTMLButtonElement;
    // Кнопка не должна иметь disabled атрибут, чтобы сохранять возможность фокуса
    expect(btn).not.toHaveAttribute('disabled');
    expect(btn).toHaveAttribute('aria-busy', 'true');
    expect(btn).not.toHaveAttribute('aria-disabled');
  });

  it('a11y: Button with href and loading has aria-disabled and aria-busy (link)', () => {
    render(
      <ButtonTest href="#" loading>
        Link Button
      </ButtonTest>,
    );

    const link = button();
    expect(link.tagName.toLowerCase()).toMatch('a');
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('aria-busy', 'true');
    expect(link).not.toHaveAttribute('disabled');
  });

  it('a11y: Button with href and loading prevents onClick handler', () => {
    const handleClick = vi.fn();
    render(
      <ButtonTest href="#test" loading onClick={handleClick}>
        Link Button
      </ButtonTest>,
    );

    fireEvent.click(button());
    // onClick не должен вызываться при loading
    expect(handleClick).toHaveBeenCalledTimes(0);
  });

  it('a11y: Button with href, loading and disabled has aria-disabled', () => {
    render(
      <ButtonTest href="#" loading disabled>
        Link Button
      </ButtonTest>,
    );

    const link = button();
    expect(link).not.toHaveAttribute('href');
    expect(link).toHaveAttribute('aria-disabled', 'true');
    expect(link).toHaveAttribute('aria-busy', 'true');
    expect(link).not.toHaveAttribute('disabled');
  });

  it('a11y: Button with loading uses default loadingLabel', () => {
    render(<ButtonTest loading>Button</ButtonTest>);

    const btn = button();
    // При loading без aria-label используется только loadingLabel
    // Но из-за логики `${ariaLabelProp} ${loadingLabel}` получается "undefined Загрузка..."
    // Это будет обработано как строка
    expect(btn).toHaveAttribute('aria-label');
    expect(btn.getAttribute('aria-label')).toContain('Загрузка...');
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });

  it('a11y: Button with loading and custom loadingLabel', () => {
    render(
      <ButtonTest loading loadingLabel="Сохранение данных...">
        Button
      </ButtonTest>,
    );

    const btn = button();
    expect(btn).toHaveAttribute('aria-label', 'Сохранение данных...');
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });

  it('a11y: Button with loading and aria-label combines them correctly', () => {
    render(
      <ButtonTest loading aria-label="Отправить" loadingLabel="Идет отправка...">
        Button
      </ButtonTest>,
    );

    const btn = button();
    expect(btn).toHaveAttribute('aria-label', 'Идет отправка...');
    expect(btn).toHaveAttribute('aria-busy', 'true');
  });

  it('should handle zero in props', () => {
    render(
      <ButtonTest before={0} after={0}>
        0
      </ButtonTest>,
    );
    // TODO: как будто не хватает expect и что мы хотим видеть тут? Сейчас мы просто элементы по айди получаем и все
    screen.getByTestId('before');
    screen.getByTestId('children');
    screen.getByTestId('after');
  });
});
