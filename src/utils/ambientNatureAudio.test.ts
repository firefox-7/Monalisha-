import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AMBIENT_TARGET_GAIN,
  BIRD_PHRASES,
  computeNextChirpDelayMs,
  pickBirdPhrase,
  resolveAmbientVolume,
} from './ambientNatureAudio';

test('resolveAmbientVolume stays silent when muted by default or untriggered', () => {
  assert.equal(
    resolveAmbientVolume({
      isMuted: true,
      isTriggered: true,
      isInView: true,
      isTabVisible: true,
      isEvening: false,
    }),
    0,
  );

  assert.equal(
    resolveAmbientVolume({
      isMuted: false,
      isTriggered: false,
      isInView: true,
      isTabVisible: true,
      isEvening: false,
    }),
    0,
  );
});

test('resolveAmbientVolume pauses off-screen or in hidden tab and softens in evening', () => {
  assert.equal(
    resolveAmbientVolume({
      isMuted: false,
      isTriggered: true,
      isInView: false,
      isTabVisible: true,
      isEvening: false,
    }),
    0,
  );

  assert.equal(
    resolveAmbientVolume({
      isMuted: false,
      isTriggered: true,
      isInView: true,
      isTabVisible: false,
      isEvening: false,
    }),
    0,
  );

  const dayVol = resolveAmbientVolume({
    isMuted: false,
    isTriggered: true,
    isInView: true,
    isTabVisible: true,
    isEvening: false,
  });
  const eveningVol = resolveAmbientVolume({
    isMuted: false,
    isTriggered: true,
    isInView: true,
    isTabVisible: true,
    isEvening: true,
  });

  assert.equal(dayVol, AMBIENT_TARGET_GAIN);
  assert.ok(dayVol > 0 && dayVol <= 0.08);
  assert.ok(eveningVol > 0 && eveningVol < dayVol);
});

test('computeNextChirpDelayMs spaces evening calls wider and clamps bounds', () => {
  const dayMin = computeNextChirpDelayMs(0, false);
  const dayMax = computeNextChirpDelayMs(1, false);
  const eveMin = computeNextChirpDelayMs(0, true);
  const eveMax = computeNextChirpDelayMs(1, true);

  assert.ok(dayMin < dayMax);
  assert.ok(eveMin > dayMin);
  assert.ok(eveMax > dayMax);
  assert.equal(computeNextChirpDelayMs(-5, false), dayMin);
  assert.equal(computeNextChirpDelayMs(5, true), eveMax);
});

test('pickBirdPhrase returns valid phrases across [0, 1)', () => {
  assert.equal(pickBirdPhrase(0).id, BIRD_PHRASES[0].id);
  assert.equal(
    pickBirdPhrase(0.999).id,
    BIRD_PHRASES[BIRD_PHRASES.length - 1].id,
  );
});
