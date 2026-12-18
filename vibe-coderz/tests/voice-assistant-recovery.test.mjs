import { webcrypto } from 'node:crypto';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import ts from 'typescript';
const compile = (path) => ts.transpileModule(readFileSync(path, 'utf8'), { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020, jsx: ts.JsxEmit.ReactJSX } }).outputText;
const component = compile('src/components/studio/VoiceAssistant.tsx');
const watchdog = compile('src/lib/voice-session-watchdog.ts');
function harness({ failFirst = false, delayedSession = false, refused = false, withAudio = false, niche, inline = true, offline = false } = {}) {
  const hooks = [], clients = [], requests = [], timers = new Set(), timeouts = new Map();
  let cursor = 0, sessionResolve, effectCursor = 0;
  const ringback = { starts: 0, playing: false };
  const effectDeps = [], pendingEffects = [];
  const window = new EventTarget(); Object.assign(window, { isSecureContext: true, location: { search: '' } });
  const document = new EventTarget(), navigator = { onLine: !offline };
  const timeout = (fn, ms) => { const id = setTimeout(fn, ms); id.unref(); timers.add(id); timeouts.set(id, { fn, ms }); return id; };
  const clear = (id) => { clearTimeout(id); clearInterval(id); timers.delete(id); timeouts.delete(id); };
  const interval = (fn, ms) => { const id = setInterval(fn, ms); id.unref(); timers.add(id); return id; };
  const environment = { window, document, navigator, AbortController, AbortSignal, URLSearchParams, crypto: webcrypto, setTimeout: timeout, clearTimeout: clear, setInterval: interval, clearInterval: clear };
  const wd = {}; vm.runInNewContext(watchdog, { ...environment, exports: wd });
  class Client {
    constructor(options) { this.callbacks = options.callbacks; this.track = { enabled: true, stop() {} }; clients.push(this); }
    tracks() { return { local: { audio: this.track } }; }
    enableMic(enabled) { this.track.enabled = enabled; }
    async disconnect() { this.callbacks.onDisconnected(); }
    async connect(options) {
      this.offer = options.webrtcRequestParams.requestData;
      if (refused) {
        this.callbacks.onDisconnected();
        const error = new Error('Offer refused'); error.status = 429; throw error;
      }
      if (failFirst && clients.length === 1) throw new Error('signaling failed');
      this.callbacks.onBotReady();
    }
  }
  class Transport { peerConnection() { return undefined; } }
  const jsx = (type, props) => ({ type, props });
  const react = {
    useId: () => "test-assistant",
    useCallback: (fn) => { const index = cursor++; return hooks[index] ??= fn; },
    useRef: (initial) => { const index = cursor++; return hooks[index] ??= { current: initial }; },
    useState: (initial) => { const index = cursor++; if (!(index in hooks)) hooks[index] = initial;
      return [hooks[index], (value) => { hooks[index] = typeof value === 'function' ? value(hooks[index]) : value; }]; },
    useEffect(fn, deps) {
      const index = effectCursor++;
      if (!effectDeps[index] || deps.some((value, i) => !Object.is(value, effectDeps[index][i]))) {
        pendingEffects.push(() => { effectDeps[index] = deps; fn(); });
      }
    },
  };
  const exports = {};
  const fetch = async (url, options) => {
    const body = JSON.parse(options.body); requests.push({ url, body });
    if (url === '/api/voice/session' && delayedSession) return new Promise((resolve) => { sessionResolve = resolve; });
    return { ok: true, json: async () => url === '/api/voice/session' ? { conversationId: 'conversation', sessionToken: 'token', iceServers: [] } : url === '/api/voice/demo-email' ? { subject: '[SAMPLE / DEMO] Appointment request', text: 'SAMPLE / DEMO ONLY. No appointment has been booked.\n\nBusiness: Example Salon\nSample caller: Arif\nService: party makeup appointment request\nPreferred time (Pakistan local time / Asia/Karachi, unchecked): October 30th evening\nRequest details: Soft glam; ready-by 6pm\n\nOwner action in a real workflow: check availability.', delivery: 'not_sent' } : { ok: true } };
  };
  vm.runInNewContext(component, { ...environment, exports, fetch, require: (name) => {
    if (name === 'react') return react;
    if (name === 'react/jsx-runtime') return { jsx, jsxs: jsx, Fragment: 'fragment' };
    if (name === 'lucide-react') return {};
    if (name === 'next/link') return { default: 'a' };
    if (name === './VoiceBars') return { VoiceBars: 'voice-bars' };
    if (name.endsWith('.css')) return { default: {} };
    if (name === '@/lib/voice-session-watchdog') return wd;
    if (name === '@/lib/use-call-ringback') return { useCallRingback: () => ({
      startRingback() { ringback.starts += 1; ringback.playing = true; },
      stopRingback() { ringback.playing = false; },
    }) };
    if (name === '@pipecat-ai/client-js') return { PipecatClient: Client };
    if (name === '@/lib/reliable-small-webrtc') return { ReliableSmallWebRTCTransport: Transport };
    if (name === '@daily-co/daily-js') return { default: { getCallInstance: () => undefined } };
    throw new Error(name);
  } });
  const render = () => {
    cursor = 0; effectCursor = 0; pendingEffects.length = 0;
    const tree = exports.VoiceAssistant({ niche, inline });
    if (withAudio && !hooks[0].current) hooks[0].current = { play: async () => {}, pause() {}, load() {}, removeAttribute() {} };
    for (const node of nodes(tree)) {
      if (node.type === 'dialog' && node.props.ref && !node.props.ref.current) {
        node.props.ref.current = { open: false, showModal() { this.open = true; }, close() { this.open = false; } };
      }
    }
    pendingEffects.splice(0).forEach((effect) => effect());
    return tree;
  };
  const nodes = (node) => !node || typeof node !== 'object' ? [] : Array.isArray(node) ? node.flatMap(nodes) : [node, ...nodes(node.props?.children)];
  const text = (node) => node == null ? '' : typeof node !== 'object' ? String(node) : Array.isArray(node) ? node.map(text).join('') : text(node.props?.children);
  const button = (label) => nodes(render()).find((n) => n.type === 'button' && text(n).includes(label));
  return { clients, requests, window, navigator, button, ringback, text: () => text(render()),
    elements: () => nodes(render()),
    fireFarewell: () => {
      const entry = [...timeouts].find(([, t]) => t.ms === 1200);
      if (!entry) return false;
      clear(entry[0]); entry[1].fn(); return true;
    },
    fireIdle: () => { const [id, timer] = [...timeouts].find(([, t]) => t.ms === 60000); clear(id); timer.fn(); },
    completeSession: () => sessionResolve({ ok: true, json: async () => ({ conversationId: 'late', sessionToken: 'late-token' }) }),
    dispose: () => timers.forEach(clear),
  };
}
async function settle() { for (let i = 0; i < 8; i++) await new Promise(setImmediate); }
test('failed handshake retries with greeting eligible, observed opening is suppressed on later recovery', async () => {
  const h = harness({ failFirst: true });
  try {
    h.button('Start talking').props.onClick(); await settle();
    assert.equal(h.clients.length, 2);
    assert.deepEqual(h.ringback, { starts: 1, playing: false });
    assert.equal(h.clients[0].offer.greet, true);
    assert.equal(h.clients[1].offer.greet, true);
    const ready = h.clients[1].callbacks;
    ready.onServerMessage({ type: 'voice-opening', committed: true });
    ready.onBotLlmStarted(); ready.onBotStartedSpeaking(); ready.onBotLlmText({ text: 'Hello' });
    ready.onBotLlmStopped(); ready.onBotStoppedSpeaking();
    ready.onDisconnected(); await settle();
    assert.equal(h.clients.length, 3);
    assert.deepEqual(h.ringback, { starts: 1, playing: false });
    assert.equal(h.clients[2].offer.greet, false);
    ready.onDisconnected(); ready.onBotStartedSpeaking(); await settle();
    assert.equal(h.clients.length, 3); assert.match(h.text(), /Hold|Listening/);
    h.button('End').props.onClick(); await settle();
  } finally { h.dispose(); }
});
test('End before delayed session response cannot adopt or connect the late session', async () => {
  const h = harness({ delayedSession: true });
  try {
    h.button('Start talking').props.onClick(); await settle();
    assert.deepEqual(h.ringback, { starts: 1, playing: true });
    h.button('Cancel').props.onClick(); await settle();
    assert.equal(h.ringback.playing, false);
    h.completeSession(); await settle();
    assert.deepEqual(h.ringback, { starts: 1, playing: false });
    assert.equal(h.clients.length, 0);
    assert.match(h.text(), /Conversation ended/);
    assert.ok(h.requests.some((r) => r.url.endsWith('/end') && r.body.conversationId === 'late'));
  } finally { h.dispose(); }
});
test('offline recovery cancelled by End does not restart when online returns', async () => {
  const h = harness();
  try {
    h.button('Start talking').props.onClick(); await settle();
    h.navigator.onLine = false; h.window.dispatchEvent(new Event('offline')); await settle();
    assert.match(h.text(), /offline/);
    h.button('End').props.onClick(); await settle();
    h.navigator.onLine = true; h.window.dispatchEvent(new Event('online')); await settle();
    assert.equal(h.clients.length, 1); assert.match(h.text(), /Conversation ended/);
  } finally { h.dispose(); }
});
test('recovery is bounded and leaves working Reconnect and End controls', async () => {
  const h = harness();
  try {
    h.button('Start talking').props.onClick(); await settle();
    h.clients[0].callbacks.onServerMessage({ type: 'voice-opening', committed: true });
    h.clients[0].callbacks.onDisconnected(); await settle();
    assert.equal(h.clients.length, 2);
    h.clients[1].callbacks.onDisconnected(); await settle();
    assert.equal(h.clients.length, 2);
    assert.ok(h.button('Reconnect')); assert.ok(h.button('End'));
    h.button('Reconnect').props.onClick(); await settle();
    assert.equal(h.clients.length, 3); assert.equal(h.clients[2].offer.greet, false);
    h.button('End').props.onClick(); await settle();
  } finally { h.dispose(); }
});
test('generation finishing does not report listening until audio playback stops', async () => {
  const h = harness();
  try {
    h.button('Start talking').props.onClick(); await settle();
    const bot = h.clients[0].callbacks;
    bot.onBotLlmStarted(); bot.onBotStartedSpeaking(); bot.onBotLlmText({ text: 'Some reply' });
    bot.onBotLlmStopped(); assert.match(h.text(), /representative is speaking/);
    bot.onBotStoppedSpeaking(); assert.match(h.text(), /Listening to you/);
    bot.onBotLlmStarted(); bot.onBotStartedSpeaking(); bot.onBotLlmText({ text: 'A partial reply' });
    bot.onDisconnected(); await settle();
    assert.match(h.text(), /Reply interrupted/);
    assert.ok(h.requests.some((r) => r.url.endsWith('/transcript') && r.body.interrupted && r.body.text === 'A partial reply'));
    h.button('End').props.onClick(); await settle();
  } finally { h.dispose(); }
});

test('refused offer does not start a retry from its disconnected callback', async () => {
  const h = harness({ refused: true });
  try {
    h.button('Start talking').props.onClick(); await settle();
    assert.equal(h.clients.length, 1); assert.match(h.text(), /assistant is busy/);
    assert.deepEqual(h.ringback, { starts: 1, playing: false });
    assert.ok(h.button('Reconnect')); h.button('End').props.onClick(); await settle();
  } finally { h.dispose(); }
});

test('farewell mutes input and rejects new turns and late SDK callbacks until End', async () => {
  const h = harness({ withAudio: true });
  try {
    h.button('Start talking').props.onClick(); await settle();
    const bot = h.clients[0].callbacks;
    bot.onBotLlmStarted(); bot.onBotStartedSpeaking(); bot.onBotLlmText({ text: 'Hello' });
    bot.onBotLlmStopped(); bot.onBotStoppedSpeaking();
    h.elements().find(n => n.type === 'input').props.onChange({ target: { value: 'A late message' } });
    assert.equal(h.elements().find(n => n.props?.['aria-label'] === 'Send message').props.disabled, false);
    h.fireIdle(); await settle();
    assert.equal(h.clients[0].track.enabled, false);
    assert.equal(h.elements().find(n => n.props?.['aria-label'] === 'Send message').props.disabled, true);
    await h.elements().find(n => n.type === 'form').props.onSubmit({ preventDefault() {} });
    assert.equal(h.requests.filter(r => r.url.endsWith('/input')).length, 0);
    bot.onBotLlmStarted(); bot.onDisconnected(); await settle();
    assert.equal(h.clients.length, 1);
    assert.match(h.text(), /one minute without visitor input/);
    h.button('End').props.onClick(); await settle();
  } finally { h.dispose(); }
});


test('message input shows before a call, hides while connecting and disappears when the call ends', async () => {
  const h = harness({ delayedSession: true });
  try {
    assert.equal(h.elements().some(n => n.type === 'form'), true);
    h.button('Start talking').props.onClick(); await settle();
    assert.equal(h.elements().some(n => n.type === 'form'), false);
    assert.ok(h.elements().some(n => n.props?.['data-state'] === 'connecting'));
    h.completeSession(); await settle();
    assert.equal(h.elements().some(n => n.type === 'form'), true);
    h.button('End').props.onClick(); await settle();
    assert.equal(h.elements().some(n => n.type === 'form'), false);
  } finally { h.dispose(); }
});

// The niche uses the existing transport/recovery flow with the same allowlisted key.
test('niche remains attached to session creation and every recovered voice offer', async () => {
  const h = harness({ failFirst: true, niche: 'garage-doors' });
  try {
    await h.button('Start talking').props.onClick();
    await settle();
    assert.equal(h.requests.find((request) => request.url === '/api/voice/session').body.niche, 'garage-doors');
    assert.equal(h.clients.length, 2);
    for (const client of h.clients) assert.equal(client.offer.niche, 'garage-doors');
  } finally { h.dispose(); }
});

for (const niche of ['garage-doors', 'salons', 'heating-plumbing', 'sadia-khan-salon']) {
  test(`${niche}: completion presents only call details and keeps them available after End`, async () => {
    const h = harness({ niche });
    try {
      h.button('Start talking').props.onClick(); await settle();
      h.clients[0].callbacks.onServerMessage({ type: 'demo-complete' }); await settle();
      const request = h.requests.find((request) => request.url === '/api/voice/demo-email');
      assert.equal(request.body.conversationId, 'conversation');
      assert.equal(request.body.consent, undefined);
      assert.match(h.text(), /Appointment details/);
      for (const value of ['Caller', 'Arif', 'Service', 'party makeup appointment request', 'Preferred time', 'October 30th evening', 'Notes', 'Soft glam; ready-by 6pm']) assert.ok(h.text().includes(value), value);
      for (const extra of ['SAMPLE / DEMO', 'Business:', 'Example Salon', 'Owner action', 'Sending is off', 'unchecked', 'What an owner would receive']) assert.ok(!h.text().includes(extra), extra);
      const popup = h.elements().find((node) => node.type === 'dialog' && node.props['aria-labelledby'] === 'appointment-title');
      assert.equal(popup.props.ref.current.open, true, 'completion opens the modal without scrolling or a button press');
      h.button('Done').props.onClick(); await settle();
      assert.ok(h.button('View appointment'));
      assert.equal(popup.props.ref.current.open, false);
      h.button('View appointment').props.onClick(); await settle();
      h.elements();
      assert.equal(popup.props.ref.current.open, true);
      h.button('End').props.onClick(); await settle();
      assert.match(h.text(), /Arif/);
      assert.equal(h.requests.filter((request) => request.url === '/api/voice/demo-email').length, 1);
    } finally { h.dispose(); }
  });
}

test('typing a question before a call starts one and sends that question', async () => {
  const h = harness({});
  try {
    h.elements().find(n => n.type === 'input').props.onChange({ target: { value: 'Do you build shops?' } });
    await h.elements().find(n => n.type === 'form').props.onSubmit({ preventDefault() {} }); await settle();
    assert.equal(h.clients.length, 1);
    const sent = h.requests.filter(r => r.url.endsWith('/input'));
    assert.equal(sent.length, 1);
    assert.match(JSON.stringify(sent[0].body), /Do you build shops\?/);
  } finally { h.dispose(); }
});

// The floating button: no panel in a call, a small card when something cuts it off.
const bars = (h) => h.elements().find((n) => n.type === 'voice-bars').props.state;
const card = (h) => h.elements().find((n) => n.props?.role === 'alert');
const launch = (h) => h.elements().find((n) => n.type === 'button' && 'aria-expanded' in n.props).props.onClick();
async function call(h) { launch(h); h.button('Accept').props.onClick(); await settle(); }

test('floating call shows only the button, whose bars follow the AI', async () => {
  const h = harness({ inline: false });
  try {
    assert.equal(bars(h), 'rest');
    await call(h);
    assert.equal(bars(h), 'listening');
    const bot = h.clients[0].callbacks;
    bot.onBotLlmStarted(); bot.onBotStartedSpeaking(); bot.onBotLlmText({ text: 'Hello there' });
    assert.equal(bars(h), 'speaking');
    assert.equal(h.elements().some((n) => n.type === 'dialog'), false);
    assert.equal(card(h), undefined);
    assert.doesNotMatch(h.text(), /Hello there/);
    bot.onBotLlmStopped(); bot.onBotStoppedSpeaking();
    assert.equal(bars(h), 'listening');
    launch(h); await settle();
    assert.equal(bars(h), 'rest'); assert.equal(card(h), undefined);
  } finally { h.dispose(); }
});

test('floating call that keeps dropping shows a card, and Close clears it', async () => {
  const h = harness({ inline: false });
  try {
    await call(h);
    h.clients[0].callbacks.onServerMessage({ type: 'voice-opening', committed: true });
    h.clients[0].callbacks.onDisconnected();
    assert.match(h.text(), /The call dropped.*Getting you back/);
    await settle();
    assert.match(h.text(), /You’re back/);
    h.clients[1].callbacks.onDisconnected(); await settle();
    assert.match(h.text(), /The call dropped/);
    assert.equal(bars(h), 'rest');
    h.button('Close').props.onClick(); await settle();
    assert.equal(card(h), undefined);
    await call(h);
    assert.equal(h.clients.length, 3); assert.equal(h.clients[2].offer.greet, true);
  } finally { h.dispose(); }
});

test('floating call says so when the visitor is offline or the AI is busy', async () => {
  const offline = harness({ inline: false, offline: true });
  const busy = harness({ inline: false, refused: true });
  try {
    await call(offline);
    assert.equal(offline.clients.length, 0);
    assert.match(offline.text(), /Couldn’t connect.*Check your internet connection, then try again/);
    await call(busy);
    assert.match(busy.text(), /Our AI is busy/);
  } finally { offline.dispose(); busy.dispose(); }
});

test('floating call explains why it ended after a quiet minute', async () => {
  const h = harness({ inline: false });
  try {
    await call(h);
    const bot = h.clients[0].callbacks;
    bot.onBotLlmStarted(); bot.onBotStartedSpeaking(); bot.onBotLlmText({ text: 'Hello' });
    bot.onBotLlmStopped(); bot.onBotStoppedSpeaking();
    h.fireIdle(); await settle();
    assert.match(h.text(), /Call ended.*We didn’t hear you for a minute/);
  } finally { h.dispose(); }
});

test('a farewell waits for playback and releases the call once', async () => {
  const h = harness();
  try {
    h.button('Start talking').props.onClick(); await settle();
    const c = h.clients[0].callbacks;
    c.onServerMessage({type:'farewell-pending'});
    c.onServerMessage({type:'farewell-pending'});
    c.onBotLlmStarted(); c.onBotStartedSpeaking(); c.onBotLlmStopped();
    assert.equal(h.fireFarewell(), false);
    c.onBotStoppedSpeaking();
    assert.equal(h.fireFarewell(), true);
    await settle();
    assert.equal(h.requests.filter(r => r.body.reason === 'caller_goodbye').length, 1);
    assert.equal(h.clients.length, 1);
    assert.match(h.text(), /Conversation ended/);
  } finally { h.dispose(); }
});

test('continuing after goodbye cancels the hangup, including during the grace period', async () => {
  const h = harness();
  try {
    h.button('Start talking').props.onClick(); await settle();
    const c = h.clients[0].callbacks;
    for (const utterance of ['Thanks!', 'What if I say goodbye?', 'Goodbye, actually wait']) {
      c.onUserTranscript({text:utterance,final:true});
      c.onBotLlmStarted(); c.onBotStartedSpeaking(); c.onBotStoppedSpeaking(); c.onBotLlmStopped();
      assert.equal(h.fireFarewell(), false);
    }
    c.onUserTranscript({text:'Okay, goodbye.',final:true});
    c.onBotLlmStarted(); c.onBotStartedSpeaking(); c.onBotStoppedSpeaking(); c.onBotLlmStopped();
    c.onUserStartedSpeaking();
    assert.equal(h.fireFarewell(), false);
    c.onServerMessage({type:'farewell-pending'});
    c.onBotLlmStarted(); c.onBotStartedSpeaking(); c.onUserStartedSpeaking();
    c.onBotStoppedSpeaking(); c.onBotLlmStopped();
    assert.equal(h.fireFarewell(), false);
    assert.ok(!h.requests.some(r=>r.url.endsWith('/end')));
  } finally { h.dispose(); }
});

for (const [niche, words] of [['roofers',['Okay,','goodbye.']], ['sky-global-holidays',['مع السلامة']], ['sadia-khan-salon',['اللہ حافظ']]]) {
  test(niche + ' closes on a complete sign-off even without the tool event', async () => {
    const h = harness({niche});
    try {
      h.button('Start talking').props.onClick(); await settle();
      const c = h.clients[0].callbacks;
      c.onUserStartedSpeaking(); c.onUserStoppedSpeaking();
      for (const text of words) c.onUserTranscript({final:true,text});
      c.onBotLlmStarted(); c.onBotStartedSpeaking(); c.onBotLlmStopped();
      assert.equal(h.fireFarewell(), false);
      c.onBotStoppedSpeaking();
      assert.equal(h.fireFarewell(), true);
      await settle();
      assert.equal(h.requests.filter(r => r.body.reason === 'caller_goodbye').length, 1);
    } finally { h.dispose(); }
  });
}

test('leaving the page releases a live demo session only once', async () => {
  const h=harness({niche:'roofers'});
  try {
    h.button('Start talking').props.onClick(); await settle();
    h.window.dispatchEvent(new Event('pagehide')); await settle();
    assert.equal(h.requests.filter(r => r.body.reason === 'page_closed').length, 1);
    assert.equal(h.clients.length, 1);
  } finally { h.dispose(); }
});
