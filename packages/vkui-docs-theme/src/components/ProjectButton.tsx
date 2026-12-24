import { Button } from '@vkontakte/vkui';
import { GithubIcon } from '../icons';
import type { DocsThemeConfig } from '../types';

export function ProjectButton({ projectLink }: Pick<DocsThemeConfig, 'projectLink'>) {
  return (
    <Button
      onlyIcon
      before={<GithubIcon width="24" height="24" viewBox="0 0 20 20" />}
      href={projectLink}
      aria-label="Github"
      appearance="neutral"
      mode="secondary"
      rel="noreferrer"
      target="_blank"
      size="l"
    />
  );
}
