<script>
  import { onMount } from 'svelte'
  import { account } from './stores/auth.js'
  import { checkAuthStatus } from './services/authService.js'
  import LoginPage from './pages/LoginPage.svelte'
  import Dashboard from './pages/Dashboard.svelte'

  let loading = $state(true)

  onMount(async () => {
    await checkAuthStatus()
    loading = false
  })
</script>

{#if loading}
  <div class="app-loading"></div>
{:else if $account}
  <Dashboard />
{:else}
  <LoginPage />
{/if}

<style>
  .app-loading {
    min-height: 100vh;
    background: #0a0a0a;
  }
</style>
