import type { Meta, StoryObj } from '@storybook/react-vite';
import { Avatar } from '../components/Avatar';

const meta: Meta<typeof Avatar> = { title: 'Components/Data display/Avatar', component: Avatar, tags: ['autodocs'], parameters: { miz: 'avatar' }, args: { name: 'Yacine Fares', size: 40 } };
export default meta;
export const Playground: StoryObj<typeof Avatar> = {};
export const Sizes: StoryObj<typeof Avatar> = {
  render: () => (
    <div className="flex items-center gap-4">
      {([24, 30, 32, 40, 48] as const).map((s, i) => (
        <Avatar key={s} size={s} name={['Annette Black', 'Cody Fisher', 'Jenny Wilson', 'Yacine Fares', 'Esther Howard'][i]!} />
      ))}
    </div>
  ),
};
