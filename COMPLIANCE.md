# Regler og persondata

Overblik over, hvilke oplysninger appen behandler, og hvilke regler der gælder. Det er en
praktisk gennemgang og ikke juridisk rådgivning. Opdatér den, når appen ændres.

Sidst gennemgået: 30. december 2026

## Oplysninger, appen behandler

| Oplysning | Hvorfor | Hvor længe | Hvem ser den |
| --- | --- | --- | --- |
| Spørgsmål til tarotkort | Mistral skriver svaret | Appen gemmer det ikke. Mistral oplyser op til 30 dage for at opdage misbrug | Mistral AI (Frankrig) |
| IP-adresse | Grænse for antal kort og beskyttelse mod misbrug | Kun i hukommelsen, slettes ved midnat | Cloudflare og Hetzner behandler den også |
| Login-cookie | Holder den besøgende logget ind | Højst 12 timer | Kun appen |
| Valgt stjernetegn | Viser dagens tekst | Gemmes ikke og knyttes ikke til personen | Mistral får kun tegnets navn |
| Driftstal (besøg, fejl, trukne kort) | Overvågning | 30 dage | Kun ejeren. Tallene indeholder ingen persondata |

Appen har ingen brugeroprettelse, ingen emailadresser, ingen fødselsdatoer, ingen database og
ingen sporing eller reklamer. Spørgsmål og IP-adresser skrives ikke i loggen.

## Regler

| Regel | Status |
| --- | --- |
| Indsaml så lidt som muligt (GDPR art. 5) | Opfyldt |
| Lovligt grundlag (GDPR art. 6) | Legitim interesse: sikker drift og begrænset forbrug |
| Oplys de besøgende (GDPR art. 13) | **Mangler delvist**, se nedenfor |
| Databehandleraftaler (GDPR art. 28) | **Mangler**, se nedenfor |
| Passende sikkerhed (GDPR art. 32) | Opfyldt, se nedenfor |
| Anmeld brud på sikkerheden (GDPR art. 33) | Datatilsynet inden 72 timer, hvis bruddet er en risiko for personer |
| Cookies | Kun én nødvendig cookie, så der kræves ikke samtykke |
| Åbenhed om AI (AI-forordningen art. 50) | Opfyldt: det står ved tarotkort og horoskop, at Mistral AI skriver teksten |
| Rettigheder til billeder | Alle 78 kort står som public domain på Wikimedia Commons, se `notes.md` |

## Åbne punkter før appen går live

- [ ] **Oplysning til besøgende.** Der står, at spørgsmålet sendes til Mistral. GDPR art. 13
      kræver også, at man kan se, hvem der er ansvarlig, hvordan man kontakter vedkommende,
      hvad IP-adressen bruges til, og hvilke rettigheder man har.
- [ ] **Mistral:** Slå brug af data til træning fra, sæt et loft over forbruget, og bekræft de
      30 dage i Mistrals privatlivspolitik.
- [ ] **Databehandleraftaler:** Bekræft, at aftalerne med Mistral, Cloudflare og Hetzner er på plads.

Spørgsmål kan indeholde følsomme oplysninger, for eksempel om helbred, selvom appen ikke beder
om dem. Derfor må de aldrig gemmes eller skrives i loggen.

## Sikkerhed

- Kun to faste logins. Forkerte forsøg blokeres efter 10 gange på 15 minutter.
- Højst 5 kort om dagen pr. besøgende og 50 i alt med demo-login.
- Containerne kører uden administratorrettigheder og kan ikke ændre deres egne filer.
- Ingen åbne porte. Al trafik går krypteret gennem Cloudflare.
- Pakker og images er låst til præcise versioner og kontrolleres ved hver ændring.
- Hemmeligheder ligger kun i `.env`-filer, som git ignorerer.

## Hvis der sker et brud

1. Stop appen: `docker compose -f docker-compose.prod.yml down`
2. Skift alle passwords, `SESSION_SECRET`, Mistral-nøglen, tunnelens nøgle og GitHubs SSH-nøgle.
3. Vurdér, om personer kan være ramt, og anmeld det i så fald til Datatilsynet inden 72 timer.
4. Skriv ned, hvad der skete, og hvad der blev gjort.
