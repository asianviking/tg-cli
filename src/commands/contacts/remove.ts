import { z } from 'incur'
import { removeContact } from '../../contacts.js'

export const contactsRemove = {
  description: 'Remove a saved contact',
  args: z.object({
    name: z.string().describe('Contact name to remove'),
  }),
  examples: [
    { args: { name: 'old-chat' }, description: 'Remove a contact' },
  ],
  async run(c: any) {
    const { removed, store } = await removeContact(c.args.name)

    if (!removed) {
      return c.error({
        code: 'NOT_FOUND',
        message: `Contact "${c.args.name}" not found`,
        retryable: false,
        cta: {
          description: 'Check existing contacts:',
          commands: [
            { command: 'contacts list', description: 'View all contacts' },
          ],
        },
      })
    }

    return c.ok({
      removed: c.args.name,
      remainingContacts: Object.keys(store).length,
    })
  },
}
