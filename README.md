# Mondrian HTML demo

Web demo of [Mondrian](https://github.com/ibelinp/mondrian-vocoder), the neural vocoder for HF radio by Pieter Ibelings,
compiled to WebAssembly. Everything runs in the browser.

- **Record / Stop**: records your voice from the microphone.
- **Send**: encodes the recording and plays it as a Mondrian signal (350-2650 Hz).
- **Receive**: listens to the microphone, locks onto the signal and plays the decoded voice.

## Publishing on GitHub Pages

Settings → Pages → Deploy from a branch → `main`, folder `/ (root)`. No build is needed: the compiled files are in the repo.

## Running locally

A web server is required, because workers and WebAssembly do not work from `file://`:

    npm install
    npm start

The microphone is only available over HTTPS or on `localhost`.

## Rebuilding the codec

Run `sh build.sh` with Emscripten. The sources in `src/mondrian/` are unmodified copies from mondrian-vocoder, commit
`e99a1733c37514b0490075fb9c2635296c80bce5`.

## License

The codec and the weights are MIT, see [src/mondrian/LICENSE](src/mondrian/LICENSE).
