<script>
  const { card, interpretation, onDrawAnother } = $props()
</script>

<div class="result">
  <h1>{card.name}</h1>
  <p class="subtitle base-meaning">{card.baseMeaning}</p>

  <div class="reading-layout">
    <img src={card.imageUrl} alt={card.name} width="250" height="400" />

    <div class="interpretation">
      <h2>Your Reading</h2>
      <p>{interpretation}</p>
    </div>
  </div>

  <p class="not-saved">This reading is not saved. It is gone when you draw another card or leave.</p>

  <button class="draw-again" onclick={onDrawAnother}>
    Draw Another Card
  </button>
</div>

<style>
  .base-meaning {
    font-style: italic;
  }

  .reading-layout {
    display: grid;
    grid-template-columns: 250px 1fr;
    align-items: center;
    gap: clamp(24px, 5vw, 40px);
    margin-bottom: 24px;
  }

  img {
    width: 100%;
    height: auto;
    aspect-ratio: 5 / 8;
    object-fit: cover;
    border-radius: var(--radius-lg);
    box-shadow: 0 8px 40px rgba(212, 175, 55, 0.25);
  }

  .interpretation {
    background: rgba(26, 26, 46, 0.6);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-lg);
    padding: clamp(20px, 4vw, 32px);
  }

  h2 {
    font-size: 20px;
    margin-bottom: 12px;
  }

  .interpretation p {
    white-space: pre-line;
    line-height: 1.7;
    color: var(--color-text-light);
  }

  @media (max-width: 700px) {
    .reading-layout {
      grid-template-columns: 1fr;
      justify-items: center;
    }

    img {
      width: 200px;
    }
  }

  .not-saved {
    text-align: center;
    color: var(--color-text-muted);
    font-size: 14px;
  }

  .draw-again {
    display: block;
    margin: 20px auto 0;
    padding: 15px 30px;
    background: var(--color-primary);
    color: var(--color-bg);
    border: none;
    border-radius: var(--radius-md);
    font-size: 16px;
    font-weight: bold;
  }

  @media (max-width: 480px) {
    .draw-again {
      width: 100%;
    }
  }

  @media (hover: hover) {
    .draw-again:hover {
      background: var(--color-primary-hover);
    }
  }
</style>
