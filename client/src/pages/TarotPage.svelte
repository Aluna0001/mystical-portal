<script>
  import { drawTarotCard, checkDailyLimit } from '../services/tarotService.js'
  import { onMount } from 'svelte'
  import TarotResult from '../components/TarotResult.svelte'

  // The reading lives only here: it is gone when the visitor draws again or leaves.
  let question = $state('')
  let reading = $state(null)
  let loading = $state(false)
  let error = $state(null)
  let limitReached = $state(false)

  onMount(updateLimit)

  async function updateLimit() {
    limitReached = (await checkDailyLimit()).limitReached === true
  }

  async function drawCard(event) {
    event.preventDefault()
    reading = null
    error = null

    if (!question.trim()) {
      error = 'Please enter a question'
      return
    }

    loading = true
    const result = await drawTarotCard(question)
    loading = false

    if (result.limitReached) limitReached = true
    else if (result.error) error = result.error
    else reading = result
  }

  async function drawAnother() {
    reading = null
    question = ''
    await updateLimit()
  }
</script>

<div class="tarot-page">
  {#if limitReached}
    <div class="limit-reached">
      <div class="moon-icon">🌙</div>
      <h2>Daily Limit Reached</h2>
      <p class="limit-message">
        No more cards can be drawn today. The tarot requires time for energies
        to settle and vibrations to realign. Drawing too many cards in one day can
        dilute the spiritual connection and lead to unclear guidance.
      </p>
      <p class="reset-info">The cards return at midnight</p>
    </div>
  {:else}
    <h1>Tarot Card Reading</h1>
    <p class="subtitle">Ask a question and draw a card to receive guidance</p>

    {#if reading}
      <TarotResult {...reading} onDrawAnother={drawAnother} />
    {:else}
      <form class="question-box" onsubmit={drawCard}>
        <input
          type="text"
          placeholder="What question weighs on your heart?"
          aria-label="Your question"
          maxlength="300"
          bind:value={question}
        />
        <button type="submit" disabled={loading}>
          {loading ? 'Drawing...' : 'Draw Card'}
        </button>
      </form>

      <p class="privacy">
        Keep names and private details out of your question. We save nothing, but
        Mistral AI receives your question to write the reading.
      </p>

      {#if error}
        <p class="error">{error}</p>
      {/if}
    {/if}
  {/if}
</div>

<style>
  .tarot-page {
    padding: 40px;
    max-width: 800px;
    margin: 0 auto;
  }

  h1 {
    text-align: center;
    margin-bottom: 10px;
    color: var(--color-text);
  }

  .subtitle {
    text-align: center;
    color: var(--color-text-muted);
    margin-bottom: 40px;
  }

  .question-box {
    display: flex;
    gap: 10px;
    margin-bottom: 20px;
  }

  input {
    flex: 1;
    padding: 15px;
    background: var(--color-primary-faint);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    color: var(--color-text);
    font-size: 16px;
    font-family: var(--font-family);
  }

  input::placeholder {
    color: var(--color-text-dim);
  }

  button {
    padding: 15px 30px;
    background: var(--color-primary);
    color: var(--color-bg);
    border: none;
    border-radius: var(--radius-md);
    font-weight: bold;
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .privacy {
    text-align: center;
    color: var(--color-text-muted);
    font-size: 13px;
    margin-bottom: 20px;
  }

  .error {
    color: var(--color-danger);
    text-align: center;
  }

  .limit-reached {
    max-width: 600px;
    margin: 60px auto;
    text-align: center;
    background: var(--color-primary-faint);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-lg);
    padding: 60px 40px;
  }

  .moon-icon {
    font-size: 80px;
    margin-bottom: 20px;
  }

  .limit-reached h2 {
    font-size: 32px;
    color: var(--color-text);
    margin-bottom: 20px;
  }

  .limit-message {
    font-size: 16px;
    line-height: 1.8;
    color: var(--color-text-light);
    margin-bottom: 30px;
  }

  .reset-info {
    font-size: 14px;
    color: var(--color-text-muted);
  }
</style>