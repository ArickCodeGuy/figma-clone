import type { Meta, StoryObj } from '@storybook/react-vite';
import KTooltip from '../KTooltip';
import { KButton } from '../../KButton';
import { KIcon } from '../../KIcon';

export default {
  title: 'Components/KTooltip',
  component: KTooltip,
  tags: ['autodocs'],
  decorators: [
    (Story) => (
      <div style={{ padding: '60px 160px' }}>
        <Story />
      </div>
    ),
  ],
} as Meta;

type Story = StoryObj<typeof KTooltip>;

export const Primary: Story = {
  args: {
    content: 'Save the sketch.\n Second line',
    children: (
      <KButton type="button" iconLeft="floppy-disk">
        Save
      </KButton>
    ),
  },
};

export const Multiline: Story = {
  args: {
    content: 'Shortcuts:\nCtrl + S to save\nCtrl + Z to undo',
    placement: 'right',
    children: (
      <KButton type="button" presetStyle="SECONDARY">
        Shortcuts
      </KButton>
    ),
  },
};

export const Bottom: Story = {
  args: {
    content: 'Opens below',
    placement: 'bottom',
    delay: 0,
    children: <span tabIndex={0}>Hover me</span>,
  },
};

export const Disabled: Story = {
  args: {
    content: 'Never shown',
    disabled: true,
    children: (
      <KButton type="button" presetStyle="SECONDARY">
        No tooltip
      </KButton>
    ),
  },
};

export const Icon: Story = {
  args: {
    content: 'Icon tooltip',
    children: <KIcon name="circle-info" />,
  },
};
