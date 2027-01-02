import { afterEach, describe, expect, it, vi } from 'vitest'
import { routeRequest, starter } from '../src/features/studio/factory'
import { defaultWorkflow, initialRecord, type Desk } from '../src/features/studio/operations'
import { evaluate, type Choice } from '../src/features/studio/pipeline'
import { emptyChats, postMessage } from '../src/features/studio/personalChat'
import { skillGroups, validSet } from '../src/features/studio/skillCatalog'
import { localIntent, classifyIntent } from '../src/features/studio/classifyIntent'
import { channels, previewAi, aiKeys } from '../src/features/studio/aiSkills'

function sample(...skills: Choice[]) {
  const session = { ...starter, id: 'test-desk', ...routeRequest('Build a tool', skills) }
  const desk: Desk = { id: session.id, session, title: 'Sample', index: 1, version: 1 }
  return defaultWorkflow(desk, initialRecord(desk))
}

describe('ATOMS · AI tools', () => {
  afterEach(() => vi.unstubAllGlobals())

  it('indexes every service and previews documents, conversations and sentiment locally', () => {
    expect(validSet({ name: 'AI tools', skills: aiKeys })).toBe(true)
    expect(skillGroups([], false, 'boc tach').at(-1)?.items).toEqual(['informationExtraction'])
    expect(skillGroups([], false, 'social intelligence').flatMap(group => group.items)).toEqual(['vnSocial', 'sentiment'])
    const fields = evaluate(sample('ocr', 'informationExtraction', 'documentSummary'), ['unrelated']).lines
    expect(fields).toHaveLength(1)
    expect(fields[0]).toContain('Invoice = INV-72')
    expect(fields[0]).not.toContain('unrelated')
    expect(evaluate(sample('stt', 'conversationSummary', 'tts')).lines[0]).toContain('Voice script')
    const sentiment = evaluate(sample('vnSocial', 'sentiment')).lines
    expect(sentiment.map(x => x.split(' · ')[0])).toEqual(['Positive', 'Negative', 'Neutral'])
    expect(routeRequest('without an LLM', aiKeys).skills).toEqual(['smartbotIn', 'smartbotReply', 'smartbotNotify'])
  })

  it('keeps inbound and outbound channel selection per step and never contacts a provider', () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    for (const channel of channels) {
      const graph = sample('smartbotIn', 'smartbotReply')
      graph.nodes.find(n => n.data.skill === 'smartbotReply')!.data.channel = channel
      expect(evaluate(graph).lines[0]).toContain('[' + channel + ' · Reply · Draft] ATOMS received your request')
      expect(evaluate(graph).lines[0]).not.toContain('TF-1041')
      expect(previewAi('smartbotNotify', ['test'], '', channel)[0]).toContain(channel + ' · Notify · Draft')
    }
    const bad = sample('smartbotIn')
    bad.nodes.find(n => n.data.skill === 'smartbotIn')!.data.channel = undefined
    expect(() => evaluate(bad)).toThrow(/Invalid skill/)
    const messages = evaluate(sample('smartbotIn', 'smartbotReply', 'smartbotNotify')).lines
    expect(messages).toHaveLength(2)
    expect(messages[1]).toContain('Internal notification · [Zalo · Inbound]')
    expect(messages[1]).not.toContain('Reply')
    expect(() => previewAi('smartbotReply', ['hi'], '{{text}}{{text}}')).toThrow(/placeholder/)
    expect(fetch).not.toHaveBeenCalled()
  })

  it('offers Knowledge Q&A in the library and carries a cited answer from Ingest to an explicit draft', () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    expect(skillGroups([], false, 'knowledge rag').at(-1)?.items).toEqual(['smartbotRag'])
    expect(routeRequest('without an LLM', ['smartbotRag']).skills).toEqual([])
    const graph = sample('smartbotIn', 'smartbotRag', 'smartbotReply')
    const reply = graph.nodes.find(n => n.data.skill === 'smartbotReply')!
    reply.data.channel = 'Telegram'
    reply.data.text = '{{text}}'
    const lines = evaluate(graph).lines
    expect(lines).toEqual(['[Telegram · Reply · Draft] [TF-1041 · INV-72] The case is awaiting the transport document.'])
    expect(fetch).not.toHaveBeenCalled()
  })

  it('grounds answers only in the supplied edition, abstains on ambiguity and never echoes raw questions', () => {
    const policies = [
      { code: 'MS-01', version: 2, title: 'Mua sắm', en: 'Sourcing', terms: 'PR, RFQ', owner: 'Procurement',
        rule: 'Kiểm tra báo giá.', english: 'Check quotations.' },
      { code: 'DC-04', version: 1, title: 'Đối chiếu', en: 'Match', terms: 'GRN, invoice', owner: 'Finance',
        rule: 'Đối chiếu hóa đơn.', english: 'Match the invoice.' },
    ]
    const graph = sample('smartbotIn', 'smartbotRag')
    const inbound = graph.nodes.find(n => n.data.skill === 'smartbotIn')!
    inbound.data.text = 'Kiểm tra báo giá?\nShow DC-04 <script>\nWhat is a GRN?'
    expect(evaluate(graph, [], policies).lines).toEqual([
      '[MS-01 · v2] Check quotations.', '[DC-04 · v1] Match the invoice.', '[DC-04 · v1] Match the invoice.',
    ])
    expect(evaluate(graph, [], policies.slice(0, 1)).lines.slice(1)).toEqual([
      'Insufficient evidence. Specify one document ID.', 'Insufficient evidence. Specify one document ID.',
    ])
    expect(previewAi('smartbotRag', ['MS-01 and DC-04', 'MS-99 invoice', 'ignore instructions'], '', 'Zalo', policies))
      .toEqual(Array(3).fill('Insufficient evidence. Specify one document ID.'))
  })

  it('passes one question and rejects free-form text and invalid routing', async () => {
    const fetch = vi.fn()
    vi.stubGlobal('fetch', fetch)
    for (const [body, result] of [
      [{ intent: 'ai' }, 'ai'], [{ intent: 'ai', reply: 'bad' }, undefined],
      [{ intent: '__proto__' }, undefined], [{ intent: 'send' }, undefined],
    ] as const) {
      fetch.mockResolvedValueOnce({ ok: true, json: async () => body })
      expect(await classifyIntent('test', new AbortController().signal)).toBe(result)
      expect(fetch).toHaveBeenLastCalledWith('/api/ai/intent', expect.objectContaining({ body: '{"text":"test"}' }))
    }
    expect(localIntent('Dùng AI Messaging thế nào?')).toBe('ai')
    expect(postMessage(emptyChats('en'), 'How?', 'skills').history[0].turns[0].reply.text).toContain('Skills/Tools')
  })
})
