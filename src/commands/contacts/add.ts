import { z } from 'incur'
import { addContact, getContactsPath } from '../../contacts.js'

export const contactsAdd = {
  description: 'Save a named contact (chat ID alias)',
  args: z.object({
    name: z.string().describe('Contact name (used with --chat)'),
  }),
  options: z.object({
    id: z.number().describe('Telegram chat ID'),
  }),
  examples: [
    { args: { name: 'friend' }, options: { id: 123456789 }, description: 'Add a contact' },
  ],
  async run(c: any) {
    const chatId = c.options.id
    if (!Number.isInteger(chatId)) {
      return c.error({ code: 'INVALID_CHAT_ID', message: 'Chat ID must be an integer', retryable: true })
    }

    const store = await addContact(c.args.name, chatId)
    return c.ok({
      added: c.args.name,
      chatId,
      totalContacts: Object.keys(store).length,
      path: getContactsPath(),
    }, {
      cta: {
        description: 'Now you can:',
        commands: [
          { command: 'send', args: { text: 'hello' }, options: { chat: c.args.name }, description: 'Send a message' },
          { command: 'contacts list', description: 'View all contacts' },
        ],
      },
    })
  },
}
