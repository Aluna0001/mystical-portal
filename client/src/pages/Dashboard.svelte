<script>
  import { setContext } from 'svelte'
  import Header from '../components/Header.svelte'
  import TarotPage from './TarotPage.svelte'
  import Zodiac from './Zodiac.svelte'
  import CosmicFortune from './CosmicFortune.svelte'

  let currentPage = $state('home')

  function navigate(page) {
    currentPage = page
    window.scrollTo(0, 0)
  }

  setContext('navigation', { navigate })
</script>

<div class="dashboard">
  <Header />

  <main>
    {#if currentPage === 'home'}
      <h1>Welcome to The Mystical Portal</h1>
      <p class="subtitle intro">Open the door to the universe's secrets. Here you can explore tarot and astrology to discover your true path.</p>

      <div class="cards">
        <button class="card" onclick={() => navigate('tarot')}>
          <span class="icon">⭐</span>
          <span class="title">Tarot</span>
          <span class="text">Let the cards show the way</span>
        </button>
        <button class="card" onclick={() => navigate('zodiac')}>
          <span class="icon">🌙</span>
          <span class="title">Zodiac</span>
          <span class="text">Experience cosmic wisdom</span>
        </button>
        <button class="card" onclick={() => navigate('cosmic-fortune')}>
          <span class="icon">🌌</span>
          <span class="title">Cosmic Fortune</span>
          <span class="text">Quick guidance from the universe</span>
        </button>
      </div>
    {:else if currentPage === 'tarot'}
      <TarotPage />
    {:else if currentPage === 'zodiac'}
      <Zodiac />
    {:else if currentPage === 'cosmic-fortune'}
      <CosmicFortune />
    {/if}
  </main>
</div>

<style>
  .dashboard {
    flex: 1;
  }

  /* The only side margin: the pages inside add none of their own */
  main {
    max-width: 1180px;
    margin: 0 auto;
    padding: clamp(28px, 6vw, 64px) clamp(16px, 4vw, 40px);
  }

  .intro {
    max-width: 600px;
    margin-inline: auto;
  }

  .cards {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 20px;
    max-width: 860px;
    margin: 0 auto;
  }

  .card {
    display: grid;
    justify-items: center;
    align-content: start;
    gap: 8px;
    padding: 36px 20px;
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-lg);
    background: rgba(26, 26, 46, 0.6);
    color: var(--color-text);
    transition: border-color 0.3s, transform 0.3s, box-shadow 0.3s;
  }

  .icon {
    font-size: 48px;
    line-height: 1.3;
  }

  .title {
    font-size: 18px;
    font-weight: bold;
  }

  .text {
    font-size: 15px;
    color: var(--color-text-muted);
  }

  @media (hover: hover) {
    .card:hover {
      border-color: var(--color-primary);
      box-shadow: var(--shadow-md);
      transform: translateY(-4px);
    }
  }

  /* On phones each card is a wide row with the icon on the left */
  @media (max-width: 640px) {
    .cards {
      grid-template-columns: 1fr;
      gap: 14px;
    }

    .card {
      grid-template-columns: auto 1fr;
      column-gap: 18px;
      row-gap: 2px;
      justify-items: start;
      text-align: left;
      padding: 20px;
    }

    .icon {
      grid-row: span 2;
      align-self: center;
      font-size: 40px;
    }
  }
</style>
