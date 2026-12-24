/*
 * The player streams a re-encoded HLS version. The file the author uploaded is
 * still on their personal data server (PDS), so that is what gets saved.
 */
type DidDocument = {
  service?: {id?: string; type?: string; serviceEndpoint?: unknown}[]
}

export function didDocumentUrl(did: string): string {
  if (did.startsWith('did:plc:')) return `https://plc.directory/${did}`
  const host = did.match(/^did:web:([a-z0-9.-]+)$/i)?.[1]
  if (host) return `https://${host}/.well-known/did.json`
  throw new Error('Unsupported DID')
}

export function pdsFromDidDocument(doc: DidDocument): string {
  const endpoint = doc.service?.find(
    s =>
      s.id?.endsWith('#atproto_pds') && s.type === 'AtprotoPersonalDataServer',
  )?.serviceEndpoint
  if (typeof endpoint !== 'string' || !endpoint.startsWith('https://')) {
    throw new Error('No PDS in DID document')
  }
  return endpoint.replace(/\/+$/, '')
}

export async function resolveBlobUrl(did: string, cid: string) {
  const res = await fetch(didDocumentUrl(did))
  if (!res.ok) throw new Error(`DID lookup failed (${res.status})`)
  const pds = pdsFromDidDocument((await res.json()) as DidDocument)
  const params = new URLSearchParams({did, cid})
  return `${pds}/xrpc/com.atproto.sync.getBlob?${params.toString()}`
}

const EXTENSIONS: Record<string, string> = {
  'video/mp4': 'mp4',
  'video/webm': 'webm',
  'video/quicktime': 'mov',
  'video/mpeg': 'mpeg',
  'image/gif': 'gif',
  'image/webp': 'webp',
}

export function mediaExtension(
  mimeType: string | null | undefined,
  fallback: 'mp4' | 'gif',
) {
  return EXTENSIONS[mimeType?.split(';')[0].trim() ?? ''] ?? fallback
}
