<script>
  import { zodiacSigns } from '../data/zodiacSigns.js'
  import ZodiacCard from '../components/ZodiacCard.svelte'
  import ZodiacModal from '../components/ZodiacModal.svelte'

  let selectedZodiac = $state(null)
</script>

<div>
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
  .zodiac-grid {
    display: grid;
    grid-template-columns: repeat(4, 1fr);
    gap: clamp(12px, 2vw, 20px);
  }

  @media (max-width: 900px) {
    .zodiac-grid {
      grid-template-columns: repeat(3, 1fr);
    }
  }

  @media (max-width: 560px) {
    .zodiac-grid {
      grid-template-columns: repeat(2, 1fr);
    }
  }
</style>
