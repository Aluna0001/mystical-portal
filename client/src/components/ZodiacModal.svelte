<script>
  const { zodiac, onClose } = $props()
</script>

<div
  class="modal-overlay"
  onclick={onClose}
  onkeydown={(e) => (e.key === 'Escape' || e.key === 'Enter') && onClose()}
  role="button"
  tabindex="0"
  aria-label="Close modal"
>
  <div
    class="modal"
    onclick={(e) => e.stopPropagation()}
    onkeydown={(e) => e.stopPropagation()}
    role="dialog"
    aria-modal="true"
    tabindex="-1"
  >
    <button class="close-btn" onclick={onClose} aria-label="Close">✕</button>

    <div class="modal-header">
      <div class="modal-symbol">{zodiac.symbol}</div>
      <h2>{zodiac.name}</h2>
      <p class="modal-dates">{zodiac.dates}</p>
      <p class="element">Element: {zodiac.element}</p>
    </div>

    <div class="modal-body">
      <p class="description">{zodiac.description}</p>
      <div class="traits">
        <h4>Key Traits</h4>
        <p>{zodiac.traits}</p>
      </div>
    </div>
  </div>
</div>

<style>
  .modal-overlay {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: flex;
    padding: 16px;
    background: rgba(5, 5, 15, 0.8);
    cursor: pointer;
    overflow-y: auto;
  }

  /* margin: auto centers it, and still lets a small screen scroll to the top */
  .modal {
    position: relative;
    margin: auto;
    width: 100%;
    max-width: 480px;
    padding: clamp(24px, 6vw, 40px);
    background: var(--color-surface);
    border: 1px solid var(--color-primary);
    border-radius: var(--radius-lg);
    box-shadow: var(--shadow-lg);
    cursor: default;
  }

  .close-btn {
    position: absolute;
    top: 8px;
    right: 8px;
    width: 44px;
    height: 44px;
    background: transparent;
    border: none;
    color: var(--color-text);
    font-size: 24px;
    line-height: 1;
  }

  .modal-header {
    text-align: center;
    margin-bottom: 20px;
  }

  .modal-symbol {
    font-size: 72px;
    line-height: 1.3;
  }

  h2 {
    font-size: 28px;
    line-height: 1.2;
    margin-bottom: 6px;
  }

  .modal-dates,
  .traits p {
    color: var(--color-text-muted);
  }

  .element {
    font-style: italic;
  }

  .description {
    line-height: 1.7;
    color: var(--color-text-light);
    margin-bottom: 16px;
  }

  h4 {
    margin-bottom: 4px;
  }
</style>
