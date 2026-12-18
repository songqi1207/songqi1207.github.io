# 圣诞星际邮局
The existing starry-christmas template ID and URL remain unchanged so previous short links resolve to the upgraded card. Ten chapters share one full-screen scene, audio state, transitions and progress.

- Adapted from the owner's greeting-effects-lab: star-trail constellation points and segment hit-testing; particles compute and Canvas simulation; depth example photo layers; stereo Web Audio bell interactions.
- WebGPU compute path uses 16,384 particles with runtime Canvas fallback (3,400 particles). Aurora and perspective star flight are Canvas-based rather than GPU fluid simulation. Default photo is layered; uploaded photos use tilt only unless prepared depth layers are supplied.
- First two cards remain unchanged. Studio uses API health feature `starMedia` to show extended star customization only when the deployed Worker supports it. Legacy cards keep name, sender and wish.
- Worker source and `greeting-api/test-star.mjs` cover new optional photos, voice/music, handwriting and long letter. To activate, deploy the updated Worker to the existing Cloudflare service with its existing KV/R2 and secret bindings; confirm /health reports features.starMedia=true. Do not replace existing bindings.
- Art: original ImageGen observatory, starfield and bell assets in this directory; optimized as WebP.
