import type { Meta, StoryObj } from '@storybook/react-vite';
import { Skeleton } from '../components/Skeleton';
import { Spinner } from '../components/Spinner';

const meta: Meta<typeof Spinner> = { title: 'Components/Feedback/Spinner & skeleton', component: Spinner, tags: ['autodocs'], parameters: { miz: 'loading' } };
export default meta;
export const SpinnerDots: StoryObj<typeof Spinner> = { render: () => <div className="flex items-center gap-6 text-primary-600"><Spinner /><Spinner size={8} /></div> };
export const SkeletonLines: StoryObj<typeof Spinner> = {
  render: () => (
    <div className="w-[420px] space-y-3">
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
    </div>
  ),
};
