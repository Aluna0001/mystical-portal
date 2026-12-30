<script>
  import { zodiacSigns } from '../data/zodiacSigns.js'
  import ZodiacCard from '../components/ZodiacCard.svelte'
  import ZodiacModal from '../components/ZodiacModal.svelte'

  let selectedZodiac = $state(null)
</script>

<div class="zodiac-page">
  <h1>Zodiac Signs</h1>
  <p class="subtitle">Discover the cosmic energies that guide each sign</p>

  <div class="zodiac-grid">
    {#each zodiacSigns as zodiac (zodiac.name)}
      <ZodiacCard
        {zodiac}
        onSelect={(z) => selectedZodiac = z}
      />
    {/each}
  </div>
</div>

{#if selectedZodiac}
  <ZodiacModal
    zodiac={selectedZodiac}
    onClose={() => selectedZodiac = null}
  />
{/if}

<style>
  .zodiac-page {
    padding: 40px;
    max-width: 1200px;
    margin: 0 auto;
  }

  h1 {
    text-align: center;
    font-size: 36px;
    color: var(--color-text);
    margin-bottom: 10px;
  }

  .subtitle {
    text-align: center;
    color: var(--color-text-muted);
    margin-bottom: 30px;
  }

  .zodiac-grid {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
  }
</style>