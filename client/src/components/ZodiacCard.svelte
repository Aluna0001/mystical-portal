<script>
  const { zodiac, onSelect } = $props()
</script>

<button
  class="zodiac-card"
  onclick={() => onSelect(zodiac)}
>
  <div class="symbol">{zodiac.symbol}</div>
  <h3>{zodiac.name}</h3>
  <p class="dates">{zodiac.dates}</p>
</button>

<style>
  .zodiac-card {
    background: rgba(26, 26, 46, 0.6);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-lg);
    padding: clamp(16px, 2.5vw, 28px) 10px;
    text-align: center;
    color: var(--color-text);
    transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s;
  }

  .symbol {
    font-size: clamp(44px, 6vw, 60px);
    line-height: 1.3;
    margin-bottom: 6px;
  }

  h3 {
    font-size: 17px;
    margin-bottom: 4px;
  }

  .dates {
    color: var(--color-text-muted);
    font-size: 14px;
    text-wrap: balance;
  }

  @media (hover: hover) {
    .zodiac-card:hover {
      border-color: var(--color-primary);
      box-shadow: var(--shadow-md);
      transform: translateY(-4px);
    }
  }
</style>
