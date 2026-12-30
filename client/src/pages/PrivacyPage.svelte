<script>
  import { contactName, contactEmail } from '../data/contact.js'
</script>

<main class="privacy-page">
  <a href="/">← Back to Mystical Portal</a>

  <h1>Privacy</h1>
  <p class="summary">
    You do not create an account, and we do not save your questions or readings.
  </p>

  <h2>Who is responsible</h2>
  <p>{contactName}, {contactEmail}</p>

  <h2>Your tarot question</h2>
  <p>
    Your question is sent to Mistral AI, a French company, which writes the reading. Mistral
    keeps the question and answer for up to 30 days to detect abuse. It does not use them to
    train its models.
  </p>
  <p>
    Please leave out names and private details, both your own and other people's. We cannot
    look up or delete a question, because we do not keep it.
  </p>

  <h2>Zodiac signs</h2>
  <p>The sign you choose is not linked to you.</p>

  <h2>Your IP address</h2>
  <p>
    We use it to protect the site against abuse and to limit the number of cards per day. We
    keep it only in the server's memory, until the next day at most. Cloudflare, which
    protects the site, and Hetzner, which hosts it, also process it to deliver the site to you.
  </p>

  <h2>Cookies</h2>
  <p>
    One necessary cookie keeps you logged in for up to 12 hours. We use no tracking or
    advertising.
  </p>

  <h2>Statistics</h2>
  <p>We count visits, errors and cards drawn. The numbers cannot be traced to you.</p>

  <h2>Legal basis and your rights</h2>
  <p>
    We process this data because we have a legitimate interest in running a safe site (GDPR
    art. 6(1)(f)). You can ask for access, deletion or restriction, and you can object. You
    can also complain to the Danish Data Protection Agency,
    <a href="https://www.datatilsynet.dk" rel="noreferrer">datatilsynet.dk</a>.
  </p>
</main>

<style>
  .privacy-page {
    flex: 1;
    width: 100%;
    max-width: 700px;
    margin: 0 auto;
    padding: 40px 20px;
    color: var(--color-text-light);
    line-height: 1.7;
  }

  h1 {
    margin: 30px 0 10px;
    font-size: 36px;
    color: var(--color-text);
  }

  h2 {
    margin: 30px 0 5px;
    font-size: 18px;
    color: var(--color-text);
  }

  p + p {
    margin-top: 10px;
  }

  .summary {
    font-size: 18px;
  }
</style>
