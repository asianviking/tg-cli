import { z } from 'incur'
import * as tg from '../telegram-api.js'
import { resolveChat } from '../contacts.js'
import { requireToken } from '../cli.js'

export const del = {
  description: 'Delete a message',
  args: z.object({
    messageId: z.string().describe('ID of the message to delete'),
  }),
  options: z.object({
    chat: z.string().describe('Chat ID or contact name'),
  }),
  alias: { chat: 'c' },
  env: z.object({
    TELEGRAM_CHAT_ID: z.string().optional().describe('Default chat ID'),
  }),
  examples: [
    { args: { messageId: '42' }, options: { chat: 'friend' }, description: 'Delete a message by ID' },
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
    const res = await tg.deleteMessage(token, {
      chat_id: chatId,
      message_id: Number(c.args.messageId),
    })

    if (!res.ok) {
      return c.error({ code: 'DELETE_FAILED', message: res.description, retryable: true })
    }

    return c.ok({
      deleted: true,
      messageId: Number(c.args.messageId),
      chatId,
    })
  },
}
