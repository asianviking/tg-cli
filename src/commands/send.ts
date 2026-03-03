import { z } from 'incur'
import * as tg from '../telegram-api.js'
import { resolveChat } from '../contacts.js'
import { requireToken } from '../cli.js'

export const send = {
  description: 'Send a text message to a chat',
  args: z.object({
    text: z.string().describe('Message text to send'),
  }),
  options: z.object({
    chat: z.string().describe('Chat ID or contact name'),
    parseMode: z.enum(['HTML', 'Markdown', 'MarkdownV2']).optional().describe('Message formatting mode'),
    topic: z.number().optional().describe('Forum topic/thread ID'),
    silent: z.boolean().optional().describe('Send without notification'),
  }),
  alias: { chat: 'c', parseMode: 'p', silent: 's' },
  env: z.object({
    TELEGRAM_CHAT_ID: z.string().optional().describe('Default chat ID'),
  }),
  examples: [
    { args: { text: 'hello world' }, options: { chat: 'friend' }, description: 'Send to a named contact' },
    { args: { text: '<b>bold</b>' }, options: { chat: '123456', parseMode: 'HTML' }, description: 'Send formatted HTML' },
  ],
  async run(c: any) {
    const chatInput = c.options.chat ?? c.env.TELEGRAM_CHAT_ID
    if (!chatInput) {
      return c.error({
        code: 'MISSING_CHAT',
        message: 'Provide --chat or set TELEGRAM_CHAT_ID',
        retryable: true,
        cta: {
          description: 'Set up a contact or provide chat ID:',
          commands: [
            { command: 'contacts add', args: { name: 'me', chatId: '123456' }, description: 'Save a contact' },
          ],
        },
      })
    }

    const chatId = await resolveChat(chatInput)
    if (chatId === null) {
      return c.error({
        code: 'UNKNOWN_CONTACT',
        message: `Contact "${chatInput}" not found`,
        retryable: true,
        cta: {
          description: 'Add it first:',
          commands: [
            { command: 'contacts add', args: { name: chatInput, chatId: '123456' }, description: 'Save contact' },
            { command: 'contacts list', description: 'View saved contacts' },
          ],
        },
      })
    }

    const token = requireToken(c)
    const res = await tg.sendMessage(token, {
      chat_id: chatId,
      text: c.args.text,
      parse_mode: c.options.parseMode,
      message_thread_id: c.options.topic,
      disable_notification: c.options.silent,
    })

    if (!res.ok) {
      return c.error({
        code: 'SEND_FAILED',
        message: res.description,
        retryable: true,
      })
    }

    return c.ok({
      messageId: res.result.message_id,
      chatId: res.result.chat.id,
      text: c.args.text,
    }, {
      cta: {
        description: 'Next:',
        commands: [
          { command: 'edit', args: { messageId: String(res.result.message_id) }, options: { chat: chatInput }, description: 'Edit this message' },
          { command: 'delete', args: { messageId: String(res.result.message_id) }, options: { chat: chatInput }, description: 'Delete this message' },
        ],
      },
    })
  },
}
