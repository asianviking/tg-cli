import { readContacts, getContactsPath } from '../../contacts.js'

export const contactsList = {
  description: 'List all saved contacts',
  examples: [
    { description: 'Show all named contacts and their chat IDs' },
  ],
  async run(c: any) {
    const store = await readContacts()
    const contacts = Object.entries(store).map(([name, chatId]) => ({ name, chatId }))

    return c.ok({
      count: contacts.length,
      contacts,
      path: getContactsPath(),
    }, {
      ...(contacts.length === 0
        ? {
            cta: {
              description: 'No contacts yet. Add one:',
              commands: [
                { command: 'contacts add', args: { name: 'me', chatId: '123456' }, description: 'Save a contact' },
              ],
            },
          }
        : {}),
    })
  },
}
