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
      <div class="zodiac-header">
        <p class="zodiac-sign">{selected.name} {selected.symbol}</p>
      </div>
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
    padding: 40px;
    max-width: 700px;
    margin: 0 auto;
    text-align: center;
  }

  h1 {
    font-size: 36px;
    color: var(--color-text);
    margin-bottom: 10px;
  }

  .subtitle {
    color: var(--color-text-muted);
    margin-bottom: 50px;
  }

  .loading-box {
    padding: 60px;
    color: var(--color-text-muted);
  }

  .spinner {
    font-size: 48px;
    margin-bottom: 20px;
    animation: spin 3s linear infinite;
  }

  @keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
  }

  .signs {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
    gap: 10px;
    margin-bottom: 40px;
  }

  .signs button {
    padding: 12px;
    background: var(--color-primary-faint);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    color: var(--color-text);
    font-size: 14px;
  }

  .signs button:hover,
  .signs button.selected {
    border-color: var(--color-primary);
    background: var(--color-primary-soft);
  }

  .error {
    color: var(--color-danger);
  }

  .fortune-box {
    background: linear-gradient(135deg, rgba(155, 89, 182, 0.15), rgba(212, 175, 55, 0.08));
    border: 2px solid var(--color-primary);
    border-radius: var(--radius-lg);
    padding: 50px 40px;
  }

  .zodiac-header {
    margin-bottom: 30px;
  }

  .zodiac-sign {
    font-size: 20px;
    color: var(--color-text);
    letter-spacing: 2px;
    text-transform: uppercase;
  }

  .fortune-text {
    font-size: 20px;
    line-height: 1.9;
    color: var(--color-text-light);
    font-style: italic;
    margin-bottom: 30px;
  }

  .refresh-note {
    font-size: 12px;
    color: var(--color-text-dim);
    letter-spacing: 1px;
  }
</style>