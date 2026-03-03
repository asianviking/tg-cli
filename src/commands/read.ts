import { z } from 'incur'
import * as tg from '../telegram-api.js'
import { requireToken } from '../cli.js'

export const read = {
  description: 'Get recent incoming messages via getUpdates',
  options: z.object({
    limit: z.number().default(10).describe('Max number of updates to fetch'),
    offset: z.number().optional().describe('Update offset (for pagination)'),
  }),
  alias: { limit: 'l' },
  examples: [
    { description: 'Fetch last 10 messages' },
    { options: { limit: 5 }, description: 'Fetch last 5 messages' },
  ],
  async run(c: any) {
    const token = requireToken(c)
    const res = await tg.getUpdates(token, {
      limit: c.options.limit,
      offset: c.options.offset,
    })

    if (!res.ok) {
      return c.error({
        code: 'API_ERROR',
        message: res.description,
        retryable: true,
      })
    }

    const messages = res.result
      .filter((u: tg.Update) => u.message)
      .map((u: tg.Update) => ({
        updateId: u.update_id,
        messageId: u.message!.message_id,
        chatId: u.message!.chat.id,
        chatTitle: u.message!.chat.title ?? u.message!.chat.first_name ?? String(u.message!.chat.id),
        from: u.message!.from?.username ?? u.message!.from?.first_name ?? 'unknown',
        text: u.message!.text ?? '(non-text message)',
        date: new Date(u.message!.date * 1000).toISOString(),
      }))

    const nextOffset = res.result.length > 0
      ? res.result[res.result.length - 1].update_id + 1
      : undefined

    return c.ok({
      count: messages.length,
      messages,
      ...(nextOffset ? { nextOffset } : {}),
    })
  },
}
