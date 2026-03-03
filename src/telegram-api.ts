const BASE = 'https://api.telegram.org'

type ApiResult<T> = { ok: true; result: T } | { ok: false; description: string; error_code: number }

async function call<T>(token: string, method: string, body?: Record<string, unknown>): Promise<ApiResult<T>> {
  const res = await fetch(`${BASE}/bot${token}/${method}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  })
  return (await res.json()) as ApiResult<T>
}

export type User = {
  id: number
  is_bot: boolean
  first_name: string
  username?: string
}

export type Chat = {
  id: number
  type: string
  title?: string
  username?: string
  first_name?: string
}

export type Message = {
  message_id: number
  from?: User
  chat: Chat
  date: number
  text?: string
}

export type Update = {
  update_id: number
  message?: Message
}

export async function getMe(token: string) {
  return call<User>(token, 'getMe')
}

export async function sendMessage(token: string, opts: {
  chat_id: number
  text: string
  parse_mode?: string
  message_thread_id?: number
  disable_notification?: boolean
}) {
  return call<Message>(token, 'sendMessage', opts)
}

export async function getUpdates(token: string, opts?: {
  offset?: number
  limit?: number
  timeout?: number
}) {
  return call<Update[]>(token, 'getUpdates', opts)
}

export async function editMessageText(token: string, opts: {
  chat_id: number
  message_id: number
  text: string
  parse_mode?: string
}) {
  return call<Message>(token, 'editMessageText', opts)
}

export async function deleteMessage(token: string, opts: {
  chat_id: number
  message_id: number
}) {
  return call<boolean>(token, 'deleteMessage', opts)
}
