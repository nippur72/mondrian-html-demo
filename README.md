# Mondrian PTT

Demo web di [Mondrian](https://github.com/ibelinp/mondrian-vocoder), il vocoder neurale per radio HF di Pieter Ibelings,
compilato in WebAssembly. Tutto gira nel browser.

- **Registra / Stop**: registra la voce dal microfono.
- **Send**: codifica la registrazione e la riproduce come segnale Mondrian (350-2650 Hz).
- **Receive**: ascolta dal microfono, aggancia il segnale e riproduce la voce decodificata.

## Pubblicazione su GitHub Pages

Settings → Pages → Deploy from a branch → `main`, cartella `/ (root)`. Non serve alcuna build: i file compilati sono nel repo.

## In locale

Serve un server web, perché worker e WebAssembly non funzionano da `file://`:

    npm install
    npm start

Il microfono è disponibile solo su HTTPS o `localhost`.

## Ricompilare il codec

`sh build.sh` con Emscripten. I sorgenti in `src/mondrian/` sono copiati senza modifiche da mondrian-vocoder, commit
`e99a1733c37514b0490075fb9c2635296c80bce5`.

## Licenza

Il codec e i pesi sono MIT, vedi [src/mondrian/LICENSE](src/mondrian/LICENSE).
