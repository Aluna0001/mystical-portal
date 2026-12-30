<script>
  import { getDailyHoroscope } from '../services/horoscopeService.js'
  import { zodiacSigns } from '../data/zodiacSigns.js'

  let selected = $state(null)
  let horoscope = $state(null)
  let error = $state(null)

  async function choose(zodiac) {
    selected = zodiac
    horoscope = null
    error = null

    const result = await getDailyHoroscope(zodiac.name)
    // Ignore the answer if another sign was chosen in the meantime
    if (selected.name !== zodiac.name) return
    if (result.error) error = result.error
    else horoscope = result.horoscope
  }
</script>

<div class="cosmic-page">
  <h1>Cosmic Fortune</h1>
  <p class="subtitle">Choose a zodiac sign and receive guidance from the universe</p>

  <div class="signs">
    {#each zodiacSigns as zodiac (zodiac.name)}
      <button
        class:selected={selected?.name === zodiac.name}
        aria-pressed={selected?.name === zodiac.name}
        onclick={() => choose(zodiac)}
      >
        {zodiac.symbol} {zodiac.name}
      </button>
    {/each}
  </div>

  {#if error}
    <p class="error">{error}</p>
  {:else if horoscope}
    <div class="fortune-box">
      <p class="zodiac-sign">{selected.name} {selected.symbol}</p>
      <p class="fortune-text">{horoscope}</p>
      <p class="refresh-note">✦ Written by Mistral AI. A new fortune arrives at midnight. ✦</p>
    </div>
  {:else if selected}
    <div class="loading-box">
      <div class="spinner">✨</div>
      <p>The cosmos is aligning...</p>
    </div>
  {/if}
</div>

<style>
  .cosmic-page {
    max-width: 720px;
    margin: 0 auto;
    text-align: center;
  }

  .signs {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: 10px;
    margin-bottom: clamp(24px, 5vw, 40px);
  }

  .signs button {
    min-height: 48px;
    padding: 8px 4px;
    background: rgba(26, 26, 46, 0.6);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
    color: var(--color-text);
    font-size: 15px;
    white-space: nowrap;
  }

  .signs button.selected {
    border-color: var(--color-primary);
    background: var(--color-primary-soft);
  }

  @media (hover: hover) {
    .signs button:hover {
      border-color: var(--color-primary);
    }
  }

  @media (max-width: 560px) {
    .signs {
      grid-template-columns: repeat(3, 1fr);
      gap: 8px;
    }

    .signs button {
      font-size: clamp(12px, 3.6vw, 14px);
    }
  }

  .loading-box {
    padding: 40px 20px;
    color: var(--color-text-muted);
  }

  .spinner {
    font-size: 48px;
    margin-bottom: 20px;
    animation: spin 3s linear infinite;
  }

  @keyframes spin {
    to { transform: rotate(360deg); }
  }

  .error {
    color: #ff8088;
  }

  .fortune-box {
    background: linear-gradient(135deg, rgba(155, 89, 182, 0.2), rgba(212, 175, 55, 0.08));
    border: 1px solid var(--color-primary);
    border-radius: var(--radius-lg);
    padding: clamp(24px, 6vw, 48px) clamp(20px, 5vw, 40px);
  }

  .zodiac-sign {
    font-size: 20px;
    letter-spacing: 2px;
    text-transform: uppercase;
    margin-bottom: 16px;
  }

  .fortune-text {
    font-size: clamp(17px, 2.5vw, 20px);
    line-height: 1.7;
    color: var(--color-text-light);
    font-style: italic;
    margin-bottom: 24px;
  }

  .refresh-note {
    font-size: 13px;
    color: var(--color-text-muted);
  }
</style>
