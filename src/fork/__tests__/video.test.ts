import {didDocumentUrl, pdsFromDidDocument, videoExtension} from '../video/blob'

describe('video blob lookup', () => {
  it('finds the DID document for both kinds of DID', () => {
    expect(didDocumentUrl('did:plc:abc')).toBe(
      'https://plc.directory/did:plc:abc',
    )
    expect(didDocumentUrl('did:web:example.com')).toBe(
      'https://example.com/.well-known/did.json',
    )
    expect(() => didDocumentUrl('did:web:example.com/x')).toThrow()
    expect(() => didDocumentUrl('did:key:z')).toThrow()
  })

  it('picks the PDS out of the services', () => {
    const pds = {
      id: '#atproto_pds',
      type: 'AtprotoPersonalDataServer',
      serviceEndpoint: 'https://pds.example.com/',
    }
    const labeler = {
      id: '#atproto_labeler',
      type: 'AtprotoLabeler',
      serviceEndpoint: 'https://l.example.com',
    }
    expect(pdsFromDidDocument({service: [labeler, pds]})).toBe(
      'https://pds.example.com',
    )
    expect(() => pdsFromDidDocument({service: [labeler]})).toThrow()
    expect(() =>
      pdsFromDidDocument({
        service: [{...pds, serviceEndpoint: 'http://pds.example.com'}],
      }),
    ).toThrow()
  })

  it('names the file by its type', () => {
    expect(videoExtension('video/quicktime')).toBe('mov')
    expect(videoExtension('video/mp4; codecs=avc1')).toBe('mp4')
    expect(videoExtension('')).toBe('mp4')
  })
})
