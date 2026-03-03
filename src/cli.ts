#!/usr/bin/env node
import { Cli, z } from 'incur'
import { execSync } from 'node:child_process'
import { info } from './commands/info.js'
import { send } from './commands/send.js'
import { read } from './commands/read.js'
import { edit } from './commands/edit.js'
import { del } from './commands/delete.js'
import { contactsCli } from './commands/contacts/index.js'

function loadToken(): string | null {
  const envToken = process.env.TELEGRAM_BOT_TOKEN
  if (envToken) return envToken

  try {
    const raw = execSync('takopi config get transports.telegram.bot_token', {
      encoding: 'utf8',
      stdio: ['pipe', 'pipe', 'pipe'],
    }).trim()
    // takopi config get returns TOML-formatted values (quoted strings)
    const token = raw.replace(/^"|"$/g, '')
    return token || null
  } catch {
    return null
  }
}

export function requireToken(c: any): string | never {
  const token = c.var.token
  if (token) return token
  return c.error({
    code: 'NO_TOKEN',
    message: 'Could not load Telegram bot token',
    retryable: true,
    cta: {
      description: 'Set the token:',
      commands: [
        'Set TELEGRAM_BOT_TOKEN env var, or run: takopi config set transports.telegram.bot_token <token>',
      ],
    },
  })
}

const cli = Cli.create('telegram', {
  description: 'Telegram Bot API CLI — send, read, and manage messages',
  version: '0.1.0',
  vars: z.object({
    token: z.string().default(''),
  }),
})

cli.use(async (c, next) => {
  const token = loadToken()
  if (token) c.set('token', token)
  await next()
})

cli
  .command('info', info)
  .command('send', send)
  .command('read', read)
  .command('edit', edit)
  .command('delete', del)
  .command(contactsCli)

cli.serve()

export default cli
