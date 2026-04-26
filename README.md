# Docker Docs RAG Chatbot — Web UI

Static web UI for the [`docker-docs-rag-chatbot`](https://github.com/josemcorderoc/docker-docs-rag-chatbot)
API. Submit a Docker `get-started` question, see the answer, expand the
references that were used to ground it.

The UI consumes only the chatbot's published JSON API contract — it has no
dependency on any code in the API repo. Deployed via GitHub Pages.

## Local development

```bash
# Open index.html directly in your browser, or serve over HTTP:
python3 -m http.server 8000
# → http://localhost:8000
```

To point at a different backend, edit the `API_BASE` constant at the top of
`script.js`. The staging URL is the default.

## Deployment

Pushed to `main` is auto-published by GitHub Pages.
