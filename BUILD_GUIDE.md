# CodeFolio guide
Separate private dashboard model from published public projection. Draft/save does not automatically expose a portfolio; record published version. Implement two distinct actual React templates from design notes, selected by allowlisted templateId; unknown ID falls back rather than dynamic code/module path injection.

Canonical route/u/:username avoids collisions with/api,/admin,/login; if using/:username reserve those identifiers and normalize/uniquely enforce names. Direct-link refresh on deployment must resolve the public data, not404. Separate authenticated edit API from read-only public profile projection so emails/secrets are not leaked. SSR/prerendering or supported metadata approach is a student framework choice; title tags alone do not guarantee indexing.

Allow only approved link protocols, escape text, sanitize rich content and prevent user CSS/scripts from executing. URL starter allowshttp/https only and no embedded credentials; add host/content rules before server fetching. Never fetch arbitrary submitted links server-side without SSRF controls. Images/resumes null in seeds and render fallback with accessible labels.

Contact form queues server-side email to verified owner recipient, not client-supplied arbitrary destination. Rate limit/spam handling and consent; fake demo cannot send real mail. Custom domain needs ownership verification, allowed Host mapping and TLS; never trust Host header as tenant authority without verified mapping. Simulated redirect must be labelled, not claimed actual custom-domain hosting. Feature gating server-side.
