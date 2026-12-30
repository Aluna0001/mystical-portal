<script>
  import { login, loginAsDemo } from '../services/authService.js'

  let username = $state('')
  let password = $state('')
  let loading = $state(false)
  let error = $state(null)

  async function handleLogin(event) {
    event.preventDefault()
    loading = true
    error = (await login(username, password)).error
    loading = false
  }

  async function handleDemo() {
    loading = true
    error = (await loginAsDemo()).error
    loading = false
  }
</script>

<div class="landing">
  <h1>THE PORTAL</h1>
  <p class="subtitle">Step into the unknown</p>

  <div class="auth-box">
    <button class="primary" onclick={handleDemo} disabled={loading}>Try the demo</button>
    <p class="hint">No account needed</p>

    <h2>Or log in</h2>

    <form onsubmit={handleLogin}>
      <input
        type="text"
        placeholder="Username"
        bind:value={username}
        autocomplete="username"
      />
      <input
        type="password"
        placeholder="Password"
        bind:value={password}
        autocomplete="current-password"
      />
      <button type="submit" disabled={loading}>Log in</button>
    </form>

    {#if error}
      <p class="error" role="alert">{error}</p>
    {/if}
  </div>

  <a class="privacy" href="/privacy">Privacy</a>
</div>

<style>
  .landing {
    flex: 1;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 32px 16px;
  }

  h1 {
    font-size: clamp(32px, 9vw, 64px);
    text-align: center;
    color: var(--color-text);
    margin-bottom: 10px;
    letter-spacing: 0.12em;
  }

  .subtitle {
    color: var(--color-text-muted);
    font-size: 18px;
    margin-bottom: clamp(28px, 7vh, 56px);
  }

  .auth-box {
    background: rgba(26, 26, 46, 0.6);
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-lg);
    padding: clamp(24px, 6vw, 40px);
    width: 100%;
    max-width: 400px;
  }

  h2 {
    text-align: center;
    color: var(--color-text);
    margin: 35px 0 15px;
    font-size: 18px;
  }

  form {
    display: flex;
    flex-direction: column;
    gap: 15px;
  }

  input {
    padding: 15px;
    background: var(--color-primary-faint);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-md);
    color: var(--color-text);
    font-size: 16px;
    font-family: var(--font-family);
  }

  input::placeholder {
    color: var(--color-text-dim);
  }

  button {
    padding: 15px;
    border: none;
    border-radius: var(--radius-md);
    font-weight: bold;
    font-size: 16px;
  }

  .primary {
    width: 100%;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
  }

  button[type="submit"] {
    background: transparent;
    border: 1px solid var(--color-border);
    color: var(--color-text);
  }

  button:disabled {
    opacity: 0.5;
    cursor: not-allowed;
  }

  .hint {
    margin-top: 10px;
    text-align: center;
    font-size: 14px;
    color: var(--color-text-muted);
  }

  .error {
    margin-top: 20px;
    text-align: center;
    color: var(--color-danger);
  }

  .privacy {
    margin-top: 16px;
    padding: 12px;
    font-size: 14px;
    color: var(--color-text-muted);
  }
</style>