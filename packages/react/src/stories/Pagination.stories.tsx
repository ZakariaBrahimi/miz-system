import type { Meta, StoryObj } from '@storybook/react-vite';
import { useState } from 'react';
import { Pagination } from '../components/Pagination';

const meta: Meta<typeof Pagination> = { title: 'Dashboard/Pagination', component: Pagination, tags: ['autodocs'], parameters: { miz: 'pagination', layout: 'padded' } };
export default meta;
function Demo({ total }: { total: number }) {
  const [page, setPage] = useState(1);
  return <Pagination page={page} pageSize={9} total={total} onPageChange={setPage} />;
}
export const Short: StoryObj<typeof Pagination> = { render: () => <Demo total={27} /> };
export const Long: StoryObj<typeof Pagination> = { render: () => <Demo total={240} /> };
