import type { Meta, StoryObj } from '@storybook/react-vite';
import KTitle from '../KTitle';
import { fn } from 'storybook/test';

export default {
  title: 'Components/KTitle',
  component: KTitle,
  tags: ['autodocs'],
} as Meta;

type Story = StoryObj<typeof KTitle>;

export const Primary: Story = {
  args: {
    children: 'Title',
    actions: [
      {
        iconLeft: 'user',
        title: 'User',
        onClick: () => fn,
      },
      {
        iconLeft: 'user',
        title: 'User',
        onClick: () => fn,
      },
      {
        iconLeft: 'user',
        title: 'User',
        onClick: () => fn,
      },
      {
        iconLeft: 'user',
        title: 'User',
        onClick: () => fn,
      },
    ],
  },
};
