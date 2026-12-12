import type { Meta, StoryObj } from '@storybook/react-vite';
import KTitle from '../KTitle';
import { fn } from 'storybook/test';
import { KTooltip } from '../../KTooltip';
import { KIcon } from '../../KIcon';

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

export const ActionsPresetStyle: Story = {
  args: {
    children: 'Title',
    actionsPresetStyle: 'SECONDARY-TRANSPARENT',
    actions: [
      { iconLeft: 'pen', title: 'Edit', onClick: fn() },
      { iconLeft: 'trash', title: 'Delete', onClick: fn() },
      {
        iconLeft: 'plus',
        title: 'Add',
        presetStyle: 'DEFAULT',
        onClick: fn(),
      },
    ],
  },
};

export const TitleWithTooltip: Story = {
  args: {
    children: (
      <>
        Some text{' '}
        <KTooltip className="tooltip-text-style" content="Tooltip text">
          <KIcon name="circle-info" />
        </KTooltip>
      </>
    ),
  },
};
