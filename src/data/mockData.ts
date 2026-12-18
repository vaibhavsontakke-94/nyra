import type { Conversation, DocumentItem, FileItem, ImageAsset } from '../types'
import { minutesAgo } from '../utils'

export const initialConversations: Conversation[] = [
  {
    id: 'conv-launch',
    title: 'Product launch brief',
    updatedAt: minutesAgo(18),
    messages: [
      {
        id: 'msg-launch-1',
        role: 'user',
        content: 'Draft a short launch brief for a focused AI workspace. Keep it practical and calm in tone.',
        createdAt: minutesAgo(20),
      },
      {
        id: 'msg-launch-2',
        role: 'assistant',
        createdAt: minutesAgo(18),
        content: `Here is a concise brief you can build on.

## Launch brief

Nyra AI is a focused workspace for thinking, writing, and working with your own material. It brings conversations, documents, and files into one quiet place.

**Positioning**
- For people who want clarity without a crowded interface
- Fast access to context, with a familiar file-first workflow
- A calm default that stays comfortable over long sessions

| Priority | Audience | Measure |
| --- | --- | --- |
| Clarity | Everyday knowledge workers | Time to first useful answer |
| Trust | Research and operations teams | Source visibility |
| Focus | Independent professionals | Daily return rate |

 snippet of the response format:

\`\`\`ts
type Response = {
  answer: string
  sources: string[]
}
\`\`\`

The core message is simple: a professional AI workspace that stays out of the way. [1]`,
      },
    ],
  },
  {
    id: 'conv-research',
    title: 'Q3 research notes',
    updatedAt: minutesAgo(240),
    messages: [
      {
        id: 'msg-research-1',
        role: 'user',
        content: 'Summarize the three themes from my Q3 research notes.',
        createdAt: minutesAgo(245),
      },
      {
        id: 'msg-research-2',
        role: 'assistant',
        createdAt: minutesAgo(240),
        content: `Three themes stood out:

1. **Workflow fit** matters more than feature count.
2. **Trust** comes from visible sources and predictable behavior.
3. **Speed** is felt most in the first few seconds of a session.

A good next step is to turn these into hypotheses for the next round of interviews.`,
      },
    ],
  },
  {
    id: 'conv-workspace',
    title: 'Workspace setup',
    updatedAt: minutesAgo(1500),
    messages: [
      {
        id: 'msg-workspace-1',
        role: 'user',
        content: 'What should I organize first in a new AI workspace?',
        createdAt: minutesAgo(1505),
      },
      {
        id: 'msg-workspace-2',
        role: 'assistant',
        createdAt: minutesAgo(1500),
        content: `Start with a small, stable structure: **Documents** for source material, **Files** for working assets, and **Images** for visual references. Add folders only when a group has a clear owner and purpose.`,
      },
    ],
  },
  {
    id: 'conv-brand',
    title: 'Brand voice exploration',
    updatedAt: minutesAgo(4300),
    messages: [
      {
        id: 'msg-brand-1',
        role: 'user',
        content: 'Give me three words to describe a calm AI brand.',
        createdAt: minutesAgo(4305),
      },
      {
        id: 'msg-brand-2',
        role: 'assistant',
        createdAt: minutesAgo(4300),
        content: `Consider **considered**, **quiet**, and **capable**. They suggest confidence without noise.`,
      },
    ],
  },
]

export const initialDocuments: DocumentItem[] = [
  {
    id: 'doc-1',
    name: 'Product requirements.pdf',
    type: 'PDF',
    size: 2_400_000,
    uploadedAt: minutesAgo(35),
    status: 'ready',
    preview: 'A structured requirements document covering product principles, scope, and success criteria.',
  },
  {
    id: 'doc-2',
    name: 'Research synthesis.docx',
    type: 'DOCX',
    size: 860_000,
    uploadedAt: minutesAgo(180),
    status: 'ready',
    preview: 'Synthesis of eight research conversations with themes, quotes, and follow-up questions.',
  },
  {
    id: 'doc-3',
    name: 'Meeting notes.txt',
    type: 'TXT',
    size: 18_000,
    uploadedAt: minutesAgo(420),
    status: 'ready',
    preview: 'Weekly product review notes and action items.',
  },
  {
    id: 'doc-4',
    name: 'Market landscape.pdf',
    type: 'PDF',
    size: 4_100_000,
    uploadedAt: minutesAgo(12),
    status: 'processing',
    preview: 'Competitive landscape and positioning references.',
  },
  {
    id: 'doc-5',
    name: 'Legacy export.docx',
    type: 'DOCX',
    size: 1_200_000,
    uploadedAt: minutesAgo(2800),
    status: 'failed',
    preview: 'This file could not be processed. Try uploading it again.',
  },
]

export const initialFiles: FileItem[] = [
  { id: 'folder-design', name: 'Design assets', kind: 'folder', type: 'Folder', size: 0, modifiedAt: minutesAgo(60), parentId: null },
  { id: 'folder-research', name: 'Research', kind: 'folder', type: 'Folder', size: 0, modifiedAt: minutesAgo(240), parentId: null },
  { id: 'folder-contracts', name: 'Contracts', kind: 'folder', type: 'Folder', size: 0, modifiedAt: minutesAgo(2800), parentId: null },
  { id: 'file-1', name: 'Workspace overview.pdf', kind: 'file', type: 'PDF', size: 1_800_000, modifiedAt: minutesAgo(90), parentId: null },
  { id: 'file-2', name: 'Brand notes.md', kind: 'file', type: 'MD', size: 24_000, modifiedAt: minutesAgo(310), parentId: null },
  { id: 'file-3', name: 'Interface audit.csv', kind: 'file', type: 'CSV', size: 96_000, modifiedAt: minutesAgo(1500), parentId: null },
  { id: 'file-4', name: 'Palette reference.png', kind: 'file', type: 'PNG', size: 640_000, modifiedAt: minutesAgo(45), parentId: 'folder-design' },
  { id: 'file-5', name: 'Interview transcript.txt', kind: 'file', type: 'TXT', size: 72_000, modifiedAt: minutesAgo(220), parentId: 'folder-research' },
]

export const initialImages: ImageAsset[] = [
  { id: 'img-1', name: 'Quiet gradient.svg', src: '/samples/quiet-gradient.svg', size: 184_000, dimensions: '1200 × 800', createdAt: minutesAgo(25) },
  { id: 'img-2', name: 'Soft geometry.svg', src: '/samples/soft-geometry.svg', size: 142_000, dimensions: '1200 × 800', createdAt: minutesAgo(95) },
  { id: 'img-3', name: 'Violet field.svg', src: '/samples/violet-field.svg', size: 210_000, dimensions: '1200 × 800', createdAt: minutesAgo(480) },
  { id: 'img-4', name: 'Line study.svg', src: '/samples/line-study.svg', size: 128_000, dimensions: '1200 × 800', createdAt: minutesAgo(1400) },
  { id: 'img-5', name: 'Night panel.svg', src: '/samples/night-panel.svg', size: 176_000, dimensions: '1200 × 800', createdAt: minutesAgo(2900) },
  { id: 'img-6', name: 'Paper texture.svg', src: '/samples/paper-texture.svg', size: 154_000, dimensions: '1200 × 800', createdAt: minutesAgo(4200) },
]

export const sampleResponse = `Here is a clear way to approach that.

Start with the smallest useful version, then refine it once you can see it in context. This keeps the work focused and makes feedback easier to act on.

- Define the outcome in one sentence
- Choose the few elements that actually matter
- Review the result at a normal viewing size
- Make one deliberate pass of polish

If you share a little more detail, I can tailor this into a concrete plan.`
