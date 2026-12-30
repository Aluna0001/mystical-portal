<script>
  import { getContext } from 'svelte'
  import { account } from '../stores/auth.js'
  import { logout } from '../services/authService.js'

  const { navigate } = getContext('navigation')
</script>

<header class="top-header">
  <button class="logo" onclick={() => navigate('home')}>✨ Mystical Portal</button>
  <div class="user">
    <span class="name">{$account?.username}</span>
    <button class="logout-btn" onclick={logout}>Log out</button>
  </div>
</header>

<style>
  .top-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    padding: 12px clamp(16px, 4vw, 40px);
    border-bottom: 1px solid var(--color-border);
    background: rgba(13, 13, 24, 0.6);
  }

  .logo {
    min-height: 44px;
    font-size: clamp(19px, 3vw, 24px);
    font-weight: bold;
    white-space: nowrap;
    background: none;
    border: none;
    color: var(--color-text);
  }

  .user {
    display: flex;
    align-items: center;
    gap: 20px;
    color: var(--color-text-muted);
  }

  .logout-btn {
    min-height: 44px;
    padding: 0 18px;
    font-size: 14px;
    white-space: nowrap;
    background: transparent;
    color: var(--color-text);
    border: 1px solid var(--color-text);
    border-radius: var(--radius-sm);
    transition: background 0.3s, color 0.3s;
  }

  @media (hover: hover) {
    .logo:hover {
      opacity: 0.8;
    }

    .logout-btn:hover {
      background: var(--color-text);
      color: var(--color-bg);
    }
  }

  @media (max-width: 480px) {
    .name {
      display: none;
    }
  }
</style>
