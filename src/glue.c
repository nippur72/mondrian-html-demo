/* Thin wrapper around the Mondrian library for the browser. */
#include "mondrian/mondrian.h"
#include <emscripten.h>
#include <stddef.h>

static mondrian_t *m;
static mondrian_status_t st;

EMSCRIPTEN_KEEPALIVE int w_open(void) {
    if (m) mondrian_close(m);
    m = mondrian_open("/w.bin");
    return m != NULL;
}
EMSCRIPTEN_KEEPALIVE void w_tx_reset(void) { mondrian_tx_reset(m); }
EMSCRIPTEN_KEEPALIVE int w_tx(const float *speech, int n, float *out) { return mondrian_tx(m, speech, n, out); }
EMSCRIPTEN_KEEPALIVE int w_tx_end(float *out) { return mondrian_tx_end(m, out); }
EMSCRIPTEN_KEEPALIVE void w_rx_reset(void) { mondrian_rx_reset(m); }
EMSCRIPTEN_KEEPALIVE int w_rx(const float *modem, int n, float *out) { return mondrian_rx(m, modem, n, out); }
/* Refreshes the status; returns sync. The getters below read that snapshot. */
EMSCRIPTEN_KEEPALIVE int w_status(void) { mondrian_rx_status(m, &st); return st.sync; }
EMSCRIPTEN_KEEPALIVE float w_snr(void) { return st.snr_db; }
EMSCRIPTEN_KEEPALIVE float w_offset(void) { return st.freq_offset; }
EMSCRIPTEN_KEEPALIVE const char *w_call(void) { return st.callsign; }
EMSCRIPTEN_KEEPALIVE int w_scope(float *iq) { return mondrian_rx_scope(m, iq, NULL); }
