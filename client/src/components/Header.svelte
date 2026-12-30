<script>
  import { getContext } from 'svelte'
  import { account } from '../stores/auth.js'
  import { logout } from '../services/authService.js'

  const { navigate } = getContext('navigation')
</script>

<header class="top-header">
  <button class="logo" onclick={() => navigate('home')}>✨ Mystical Portal</button>
  <div class="user">
    <span>{$account?.username}</span>
    <button class="logout-btn" onclick={logout}>Log out</button>
  </div>
</header>

<style>
  .top-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 20px 40px;
    border-bottom: 1px solid var(--color-border);
    background: var(--color-bg);
  }

  .logo {
    font-size: 24px;
    font-weight: bold;
    background: none;
    border: none;
    color: var(--color-text);
    cursor: pointer;
    padding: 0;
  }

  .logo:hover {
    opacity: 0.8;
  }

  .user {
    display: flex;
    align-items: center;
    gap: 20px;
    color: var(--color-text-muted);
  }

  .logout-btn {
    padding: 10px 20px;
    background: transparent;
    color: var(--color-text);
    border: 1px solid var(--color-text);
    border-radius: var(--radius-sm);
    transition: all 0.3s;
  }

  .logout-btn:hover {
    background: var(--color-text);
    color: var(--color-bg);
  }
</style>