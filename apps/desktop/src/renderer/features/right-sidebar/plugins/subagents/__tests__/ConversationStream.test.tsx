// @vitest-environment jsdom
import { render, screen, cleanup } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { ConversationStream } from '../ConversationStream';
import type { SubagentConversationItem } from '../subagentConversation';

vi.mock('react-i18next', () => ({ useTranslation: () => ({ t: (s: string) => s }) }));
vi.mock('@/cindy-brain/PluginUiContributions', () => ({ usePluginUiMessageCandidates: () => ({}) }));
vi.mock('@/components/chat/UserMessage', () => ({ UserMessage: () => null }));
vi.mock('../SubagentToolCard', () => ({ SubagentToolCard: () => null }));
vi.mock('@/components/chat/AssistantMessage', () => ({
  AssistantMessage: ({ content, preservePlainText }: { content: string; preservePlainText: boolean }) =>
    <div data-testid="message" data-plain={String(preservePlainText)}>{content}</div>,
}));

afterEach(cleanup);

it('preserves complete multiline JSON and leaves Markdown on its normal path', () => {
  const json = '{\n  "text": "partial",\n  "id": 1234567890123456789,\n  "value": 1.10\n}';
  const items = [json, 'Hello\n**world**', '{\n  invalid\n}'].map((content, i) => ({
    kind: 'assistant', id: String(i), content, occurredAt: 1,
  })) as SubagentConversationItem[];
  render(<ConversationStream items={items} workdir="" allowPrivilegedLinks={false} />);
  const messages = screen.getAllByTestId('message');
  expect(messages[0].textContent).toBe(json);
  expect(messages.map((message) => message.dataset.plain)).toEqual(['true', 'false', 'false']);
});
