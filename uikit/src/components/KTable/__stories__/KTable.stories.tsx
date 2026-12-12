import type { Meta, StoryObj } from '@storybook/react-vite';
import KTable from '../KTable';
import { fn } from 'storybook/test';

export default {
  title: 'Components/KTable',
  component: KTable,
  tags: ['autodocs'],
  args: { headTextClick: fn(), onPageChange: fn() },
  decorators: [
    (Story) => (
      <div style={{ width: 500 }}>
        <Story />
      </div>
    ),
  ],
} as Meta;

type Story = StoryObj<typeof KTable>;

const head = [
  { key: 'name', content: 'Name' },
  { key: 'type', content: 'Type' },
  { key: 'size', content: 'Size' },
];

const body = [
  { key: '1', content: { name: 'Background', type: 'Rectangle', size: 800 } },
  { key: '2', content: { name: 'Logo', type: 'Circle', size: 0 } },
  { key: '3', content: { name: 'Divider', type: 'Line' } },
];

const actions = [
  { icon: 'pen' as const, title: 'Edit', action: fn() },
  { icon: 'copy' as const, title: 'Duplicate', action: fn() },
  { icon: 'trash' as const, title: 'Delete', action: fn() },
];

export const Primary: Story = {
  args: { head, body },
};

export const WithActions: Story = {
  args: { head, body, actions },
};

export const Sorted: Story = {
  args: {
    head: [
      ...head.slice(0, 2),
      { key: 'size', content: 'Size', sortable: false },
    ],
    body,
    defaultSort: { key: 'name', direction: 'asc' },
  },
};

export const Paginated: Story = {
  args: {
    head,
    actions,
    pageSize: 5,
    body: Array.from({ length: 12 }, (_, i) => ({
      key: String(i + 1),
      content: {
        name: (
          <>
            Shape <span style={{ color: 'red' }}>${i + 1}</span>
          </>
        ),
        type: i % 2 ? 'Circle' : 'Rectangle',
        size: (i * 37) % 100,
      },
    })),
  },
};

export const Empty: Story = {
  args: { head, body: [], actions },
};

const selectActions = [
  { iconLeft: 'copy' as const, children: 'Duplicate', action: fn() },
  { iconLeft: 'trash' as const, children: 'Delete', action: fn() },
];

export const Selectable: Story = {
  args: {
    head,
    body,
    actions,
    selectable: true,
    selectActions,
    onSelectedRowsChange: fn(),
    onRowDoubleClick: fn(),
  },
};

export const Preselected: Story = {
  args: {
    head,
    body,
    selectable: true,
    selectActions,
    selectedRows: [body[1]],
    onSelectedRowsChange: fn(),
  },
};

export const LongText: Story = {
  args: {
    head: [
      { key: 'name', content: 'Name', style: { width: 140 } },
      { key: 'description', content: 'Description' },
    ],
    body: [
      {
        key: '1',
        content: {
          name: 'Background',
          description:
            'Full size rectangle behind every other shape of the sketch, filled with the page color and locked, so it is not moved by accident',
        },
      },
      { key: '2', content: { name: 'Logo', description: 'Circle' } },
    ],
    actions,
  },
};
