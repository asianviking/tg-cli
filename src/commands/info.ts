import { z } from 'incur'
import * as tg from '../telegram-api.js'
import { requireToken } from '../cli.js'

export const info = {
  description: 'Get bot info (username, ID) via getMe',
  examples: [
    { description: 'Check bot identity and token validity' },
  ],
  async run(c: any) {
    const token = requireToken(c)
    const res = await tg.getMe(token)
    if (!res.ok) {
      return c.error({
        code: 'API_ERROR',
        message: res.description,
        retryable: false,
      })
    }
    return c.ok({
      id: res.result.id,
      username: res.result.username,
      name: res.result.first_name,
      isBot: res.result.is_bot,
    })
  },
}
