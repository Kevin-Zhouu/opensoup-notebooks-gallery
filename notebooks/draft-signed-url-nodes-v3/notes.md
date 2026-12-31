# Signed-URL upload & malware scan (Refined)

## Separating control plane from data plane

Proxying 4 MB uploads through the [Upload API](focus:api) ties up application workers and memory. Instead, the API stays up on the **control plane**, issuing a 5-minute presigned URL so the [Photo app](focus:app) streams raw bytes directly across the **data plane** into private [Quarantine](focus:bucket) storage.

## Upload and airlock lifecycle

[Play Clean Upload](frame:main)
[Try Malware Blocked](frame:main?scenario=infected)

1. **Control plane handshake (`1` → `2`):** The phone requests an upload slot and receives a short-lived signed URL.
2. **Direct 4 MB bypass (`3`):** Bytes skip the [Upload API](focus:api) (`Bypassed · 0 MB`) and lock inside private [Quarantine](focus:bucket).
3. **Isolated airlock (`4` → `5`):** The [Virus scanner](focus:scanner) sits physically between private storage and [Public CDN](focus:cdn), promoting only clean uploads.

## Failure isolation

- **Malware blocked:** When `evil.jpg` trips the sandbox, the crimson shield slams shut before the edge wire and [Public CDN](focus:cdn) stays completely cold and empty.
- **Short TTL:** A 5-minute expiry bounds replay risk without storing server-side upload sessions.
