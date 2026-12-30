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
    else {
      reading = result
      window.scrollTo(0, 0)
    }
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
  {:else if reading}
    <TarotResult {...reading} onDrawAnother={drawAnother} />
  {:else}
    <h1>Tarot Card Reading</h1>
    <p class="subtitle">Ask a question and draw a card to receive guidance</p>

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

    <p class="notice">
      Your question is sent to Mistral AI, which writes the reading. We do not save it.
    </p>

    {#if error}
      <p class="error" role="alert">{error}</p>
    {/if}
  {/if}
</div>

<style>
  .tarot-page {
    max-width: 860px;
    margin: 0 auto;
  }

  .question-box {
    display: flex;
    gap: 12px;
    max-width: 720px;
    margin: 0 auto 16px;
  }

  input {
    flex: 1;
    min-width: 0;
    padding: 15px;
    background: rgba(26, 26, 46, 0.6);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-md);
    color: var(--color-text-light);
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
    font-size: 16px;
    font-weight: bold;
    white-space: nowrap;
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  @media (max-width: 640px) {
    .question-box {
      flex-direction: column;
    }
  }

  .notice {
    text-align: center;
    color: var(--color-text-muted);
    font-size: 14px;
    margin-bottom: 20px;
  }

  .error {
    color: #ff8088;
    text-align: center;
  }

  .limit-reached {
    max-width: 600px;
    margin: 0 auto;
    text-align: center;
    background: rgba(26, 26, 46, 0.6);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-lg);
    padding: clamp(28px, 6vw, 56px) clamp(20px, 5vw, 40px);
  }

  .moon-icon {
    font-size: 64px;
    line-height: 1.3;
    margin-bottom: 12px;
  }

  h2 {
    font-size: clamp(24px, 5vw, 32px);
    line-height: 1.2;
    margin-bottom: 16px;
  }

  .limit-message {
    line-height: 1.7;
    color: var(--color-text-light);
    margin-bottom: 24px;
  }

  .reset-info {
    font-size: 14px;
    color: var(--color-text-muted);
  }
</style>
