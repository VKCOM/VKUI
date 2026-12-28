import { ComponentPlayground, type ComponentPlaygroundProps } from '@vkui-e2e/playground-helpers';
import { withLabel } from '@vkui-e2e/utils';
import { UsersStack, type UsersStackProps } from './UsersStack';

const base64Image =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAGQAAABkCAIAAAD/gAIDAAAACXBIWXMAAC4jAAAuIwF4pT92AAAA+' +
  '0lEQVR4nO3cwQmAMBQFQSP2Ze1WFltwURFhpoBHWP45Y865cM369QP+RKxArECsQKxArECsQKxArECsQKxArECsQKxArECsQKxArECsQKxArECsQKxge2' +
  'xpHI9NvWHu9zdcViBWIFYgViBWIFYgViBWIFYgViBWIFYgViBWIFYgViBWIFYgViBWIFYgViBWIFYgViBWIFYgViBWIFYgViBWIFYgViBWIFYgViBWIFY' +
  'gViBWIFYgViBWIFYgViBWIFYgViBWIFYgVjB8RH2dywrECsQKxArECsQKxArECsQKxArECsQKxArECsQKxArECsQKxArECsQKxApOni4IwwZ+iSIAAAAA' +
  'SUVORK5CYII=';

const oneImage = withLabel([base64Image], '1 image');
const twoImage = withLabel([base64Image, base64Image], '2 images');
const threeImage = withLabel([base64Image, base64Image, base64Image], '3 images');
const fourImage = withLabel([base64Image, base64Image, base64Image, base64Image], '4 images');

export const UsersStackPlayground = (props: ComponentPlaygroundProps) => {
  return (
    <ComponentPlayground
      {...props}
      propSets={[
        {
          children: ['Понравилось Анне и ещё XX людям'],
          photos: [oneImage, twoImage, threeImage, fourImage],
        },
        // при пустом children отсутствуют отступы
        {
          children: [undefined],
          photos: [threeImage],
        },
        {
          $direction: true,
          children: ['Понравилось Анне и ещё XX людям'],
          photos: [threeImage, fourImage],
        },
        {
          children: [undefined],
          photos: [threeImage],
          count: [99],
        },
      ]}
    >
      {(props: UsersStackProps) => <UsersStack {...props} />}
    </ComponentPlayground>
  );
};
