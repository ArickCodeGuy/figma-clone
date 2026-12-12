import type { Meta, StoryObj } from '@storybook/react-vite';
import KTextarea from '../KTextarea';
import { fn } from 'storybook/test';

export default {
  title: 'Components/KTextarea',
  component: KTextarea,
  tags: ['autodocs'],
  args: { onChange: fn(), onInput: fn() },
} as Meta;

type Story = StoryObj<typeof KTextarea>;

export const Primary: Story = {
  args: {
    value: 'First line\nSecond line\n\nAfter an empty line',
    label: 'Description',
    required: true,
  },
};

export const WithPlaceholder: Story = {
  args: {
    value: '',
    label: 'Notes',
    placeholder: 'Write a few lines',
  },
};

export const AutoResize: Story = {
  args: {
    value: Array.from({ length: 6 }, (_, i) => `Line ${i + 1}`).join('\n'),
    label: 'Grows up to 8 lines',
    rows: 2,
    autoResize: true,
    maxRows: 8,
  },
};

export const ReadOnly: Story = {
  args: {
    value: 'Read only\non two lines',
    label: 'Read only',
    readOnly: true,
  },
};

export const Disabled: Story = {
  args: {
    value: 'Disabled value',
    label: 'Disabled',
    disabled: true,
  },
};
