import { z } from 'incur'
import * as tg from '../telegram-api.js'
import { resolveChat } from '../contacts.js'
import { requireToken } from '../cli.js'

export const edit = {
  description: 'Edit an existing message',
  args: z.object({
    messageId: z.string().describe('ID of the message to edit'),
    text: z.string().describe('New message text'),
  }),
  options: z.object({
    chat: z.string().describe('Chat ID or contact name'),
    parseMode: z.enum(['HTML', 'Markdown', 'MarkdownV2']).optional().describe('Message formatting mode'),
  }),
  alias: { chat: 'c', parseMode: 'p' },
  env: z.object({
    TELEGRAM_CHAT_ID: z.string().optional().describe('Default chat ID'),
  }),
  examples: [
    { args: { messageId: '42', text: 'updated text' }, options: { chat: 'friend' }, description: 'Edit a message by ID' },
  ],
  async run(c: any) {
    const chatInput = c.options.chat ?? c.env.TELEGRAM_CHAT_ID
    if (!chatInput) {
      return c.error({ code: 'MISSING_CHAT', message: 'Provide --chat or set TELEGRAM_CHAT_ID', retryable: true })
    }

    const chatId = await resolveChat(chatInput)
    if (chatId === null) {
      return c.error({ code: 'UNKNOWN_CONTACT', message: `Contact "${chatInput}" not found`, retryable: true })
    }

    const token = requireToken(c)
    const res = await tg.editMessageText(token, {
      chat_id: chatId,
      message_id: Number(c.args.messageId),
      text: c.args.text,
      parse_mode: c.options.parseMode,
    })

    if (!res.ok) {
      return c.error({ code: 'EDIT_FAILED', message: res.description, retryable: true })
    }

    return c.ok({
      messageId: res.result.message_id,
      chatId: res.result.chat.id,
      text: c.args.text,
    })
  },
}
