import { Cli } from 'incur'
import { contactsAdd } from './add.js'
import { contactsList } from './list.js'
import { contactsRemove } from './remove.js'

export const contactsCli = Cli.create('contacts', {
  description: 'Manage named contacts (chat ID aliases)',
})
  .command('add', contactsAdd)
  .command('list', contactsList)
  .command('remove', contactsRemove)
