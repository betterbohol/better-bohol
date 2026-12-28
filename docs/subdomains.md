# Subdomain setup guide

How to connect a subdomain such as `getafe.betterbohol.org`, `talibon.betterbohol.org`, or `api.betterbohol.org` to a website or service.

**Who this is for:** municipal teams, contributors, and Better Bohol maintainers. Steps marked **Maintainer** are done by the person running the subdomain's website. Steps marked **Admin** are done by a Better Bohol administrator with access to the `betterbohol.org` DNS settings.

## Contents

- [Choose your setup](#choose-your-setup)
- [How the domain works](#how-the-domain-works)
- [Scenario A: Better Bohol hosts the portal](#scenario-a-better-bohol-hosts-the-portal)
- [Scenario B: Separate Vercel project](#scenario-b-separate-vercel-project)
- [Scenario C: Cloudflare](#scenario-c-cloudflare)
- [Scenario D: Another server or platform](#scenario-d-another-server-or-platform)
- [Check that it works](#check-that-it-works)
- [General troubleshooting](#general-troubleshooting)
- [Admin rules](#admin-rules)
- [Change or remove a subdomain](#change-or-remove-a-subdomain)
- [Contributor onboarding checklist](#contributor-onboarding-checklist)
- [References](#references)

## Choose your setup

| Your situation | Scenario | Who hosts it | Records the admin adds | Add the subdomain to a Vercel project? |
| --- | --- | --- | --- | --- |
| You want a ready-made portal, with no code or hosting | [A](#scenario-a-better-bohol-hosts-the-portal) (planned) | Better Bohol | None per subdomain | Only the wildcard, once |
| You have your own app on Vercel | [B](#scenario-b-separate-vercel-project) | You, on Vercel | `CNAME`, plus `TXT` for a different Vercel team | **Yes**, to your own project |
| You use Cloudflare Pages on any plan | [C1](#c1-cloudflare-pages-any-plan) | You, on Cloudflare | `CNAME` | **No** |
| You use Cloudflare Workers | [C2](#c2-cloudflare-workers) | You, on Cloudflare | Depends on the option | **No** |
| You have Cloudflare Enterprise and need full DNS control | [C3](#c3-cloudflare-enterprise-full-dns-control) | You, on Cloudflare | Two `NS` records | **No** |
| You use a VPS, Render, Railway, or something else | [D](#scenario-d-another-server-or-platform) | You, elsewhere | `A` or `CNAME`, sometimes `TXT` | **No** |

If you are not sure and already have a website, use the scenario that matches where it is hosted today. You do not need to move it.

> **Note:** Scenario A is not available yet. The Better Bohol website does not have portals or a way to claim one. Until it does, use Scenario B, C, or D.

## How the domain works

`betterbohol.org` uses Vercel's nameservers, `ns1.vercel-dns.com` and `ns2.vercel-dns.com`. All DNS records for it are managed in **Vercel DNS**, wherever the website itself is hosted.

Every subdomain needs two things:

1. **DNS:** a record that sends visitors to the right host.
2. **Hosting:** a host that has been told to accept that subdomain and has an HTTPS certificate for it.

Most problems come from having one without the other.

### Records that already exist

Vercel created these records. Do not edit or delete them.

| Type | Name/Host | Value/Target | TTL | Purpose |
| --- | --- | --- | --- | --- |
| `ALIAS` | `@` | Managed by Vercel | 60 | Sends `betterbohol.org` to Vercel |
| `ALIAS` | `*` | Managed by Vercel | 60 | Sends every subdomain without its own record to Vercel |
| `CAA` | `@` | `0 issue "letsencrypt.org"` | 60 | Allows Let's Encrypt certificates |
| `CAA` | `@` | `0 issue "pki.goog"` | 60 | Allows Google Trust Services certificates |
| `CAA` | `@` | `0 issue "sectigo.com"` | 60 | Allows Sectigo certificates |

This has two effects:

- **An unused subdomain still reaches Vercel.** It shows a Vercel error page until a project accepts it. A specific record, such as a `CNAME` for `talibon`, replaces the wildcard for that name.
- **Only the listed certificate authorities can issue certificates.** If your host uses another one, the admin must allow it with an extra `CAA` record.

### Writing record names

In Vercel DNS, enter only the part before `.betterbohol.org`.

| Full address | Name to enter |
| --- | --- |
| `getafe.betterbohol.org` | `getafe` |
| `_vercel.betterbohol.org` | `_vercel` |
| `betterbohol.org` | `@` |

### Adding a record (Admin)

1. In Vercel, open the team that owns `betterbohol.org`.
2. Open **Domains**, then select `betterbohol.org`.
3. Under **DNS Records**, enter the name, type, value, and TTL.
4. Select **Add**.

Or use the [Vercel CLI](https://vercel.com/docs/cli/dns):

```bash
vercel dns add betterbohol.org <name> <type> <value>
```

Use a TTL of `60` during setup so that mistakes clear quickly. You can raise it to `3600` once the site is stable.

---

## Scenario A: Better Bohol hosts the portal

**Best for:** municipal teams that want a portal without managing code or hosting.

> **Warning:** This scenario describes a planned feature. Today the Better Bohol website is a single React and Vite site, with its Express API in a [separate repository](https://github.com/betterbohol/better-bohol-backend). It has no portals, sign-in, or claim page, and `*.betterbohol.org` is not connected to it. The steps below are the design to build.

### How it works

One Vercel project serves every portal. The app looks at the address the visitor used and shows the matching municipality.

1. A visitor opens `getafe.betterbohol.org`.
2. The wildcard DNS record sends them to Vercel.
3. Vercel matches `*.betterbohol.org` to the Better Bohol project.
4. Routing Middleware reads the address and checks that `getafe` is an active portal.
5. The app shows Getafe's content. Unknown names get a "not found" response.

**HTTPS is automatic.** Vercel must be able to create DNS records to issue a wildcard certificate, which is why wildcard domains need Vercel's nameservers. `betterbohol.org` already uses them.

> **Note:** A wildcard covers one level only. `getafe.betterbohol.org` works, but `tourism.getafe.betterbohol.org` does not.

### Claiming a portal (Maintainer, planned)

1. Sign in to Better Bohol and choose **Claim a portal**.
2. Enter the name, such as `getafe`. The app rejects reserved and used names.
3. Give proof that you may represent the municipality or group.
4. Wait for an admin to approve the claim.
5. Add your content and publish. The address works at once, with no DNS change.

Claims must be approved by a person. Otherwise anyone could publish under a town's name.

### Connecting the wildcard (Admin, once)

Do this only after the app can tell portals apart. Otherwise every unused subdomain will show a copy of the main website.

1. Open the `better-bohol` project in Vercel, then **Settings > Domains**.
2. Add `*.betterbohol.org` and connect it to **Production**.
3. Wait for the domain and its certificate to show as valid.
4. Open every existing subdomain and confirm that it still shows its own site.

| Type | Name/Host | Value/Target | TTL |
| --- | --- | --- | --- |
| `ALIAS` | `*` | Already created by Vercel | 60 |

### Routing in the app (Developer)

Vercel Routing Middleware also works without Next.js. For the current Vite app, add `middleware.js` to the root of the repository:

```js
const ROOT = 'betterbohol.org'

// Returns 'getafe' for getafe.betterbohol.org, or null for any other address.
export function portalName(host) {
  if (!host.endsWith(`.${ROOT}`)) return null
  const name = host.slice(0, -ROOT.length - 1)
  return name === 'www' ? null : name
}

export default async function middleware(request) {
  const name = portalName(new URL(request.url).hostname)
  if (!name) return // The main website continues as usual.

  // This API route does not exist yet. It should return 404 for unknown portals.
  const response = await fetch(`https://${ROOT}/api/portals/${encodeURIComponent(name)}`)
  if (response.status === 404) return new Response('Portal not found.', { status: 404 })
  if (!response.ok) return new Response('Please try again later.', { status: 503 })
}

// Skip the API and built files.
export const config = { matcher: '/((?!api/|assets/).*)' }
```

The React app can then read `window.location.hostname` to load the right portal.

If the platform moves to Next.js, put the same check in `proxy.ts` (`middleware.ts` in Next.js 15 and earlier) and rewrite requests to a route such as `/sites/getafe`. Vercel's [multi-tenant quickstart](https://vercel.com/docs/platforms/multi-tenant-platforms/quickstart) has a full example.

> **Warning:** Limit sign-in cookies to the exact subdomain that needs them. A cookie set for `.betterbohol.org` is sent to every subdomain, including sites run by other people.

### Troubleshooting

| Problem | Likely cause | Fix |
| --- | --- | --- |
| `404: DEPLOYMENT_NOT_FOUND` | The wildcard is not connected to a project | Add `*.betterbohol.org` to the `better-bohol` project |
| Every subdomain shows the main website | The app does not check the address yet | Add the routing step before connecting the wildcard |
| One portal shows a different site | That name has its own DNS record or Vercel project | Remove the specific record or project domain if the portal should use Scenario A |
| "Portal not found" | The claim is not approved, or the name is misspelled | Check the portal's status |

---

## Scenario B: Separate Vercel project

**Best for:** maintainers with their own Vercel app, in the Better Bohol team or in their own account. Examples: `getafe.betterbohol.org`, `api.betterbohol.org`.

### Step 1: Add the subdomain to your project (Maintainer)

1. Deploy your project and check that it works on its `vercel.app` address.
2. Open **your new project**, then **Settings > Domains**.
3. Select **Add Domain** and enter the full subdomain, such as `getafe.betterbohol.org`.
4. Select **Connect to an environment**, then choose **Production**.
5. Save.

> **Warning:** Do not select **Redirect to Another Domain**. That sends visitors to a different address instead of showing your site.

> **Warning:** Add only your subdomain. Never add `betterbohol.org` itself to your project.

### Step 2: Send the records to the admin (Maintainer)

What happens next depends on which Vercel team owns your project.

| Your project is in | What you need |
| --- | --- |
| The team that owns `betterbohol.org` | Usually nothing more. Go to [Check that it works](#check-that-it-works). |
| Any other team or account | A `TXT` record to prove permission, and a `CNAME` record |

Copy the exact values shown beside your domain in **Settings > Domains** and send them to the admin.

### Step 3: Add the records (Admin)

| Type | Name/Host | Value/Target | TTL |
| --- | --- | --- | --- |
| `TXT` | `_vercel` | `vc-domain-verify=getafe.betterbohol.org,<code>` | 60 |
| `CNAME` | `getafe` | `<id>.vercel-dns-<number>.com` | 60 |

```bash
vercel dns add betterbohol.org _vercel TXT "vc-domain-verify=getafe.betterbohol.org,<code>"
vercel dns add betterbohol.org getafe CNAME <target-from-vercel>
```

- The `TXT` name is `_vercel`, not `_vercel.getafe`.
- Several subdomains can each have their own `_vercel` `TXT` record. Add a new one, and do not replace the others.
- The `CNAME` target can differ between projects. Use the one Vercel shows for this project.

> **Warning: read the `TXT` value before adding it.** It must name the exact subdomain you approved, directly after `vc-domain-verify=`. Vercel also uses `_vercel` `TXT` records to transfer ownership of a whole domain. If the value names `betterbohol.org` alone, or does not match the format above, **do not add it**. Ask the maintainer to send the value shown for their subdomain.

### Step 4: Verify (Maintainer)

1. In **Settings > Domains**, select **Refresh** or **Verify**.
2. Wait for the domain to show as valid. Vercel then issues the HTTPS certificate.

### Troubleshooting

| Problem | Likely cause | Fix |
| --- | --- | --- |
| "Verification needed" or "linked to another Vercel account" | The `TXT` record is missing or wrong | Compare it with the value in your project, then verify again |
| "Invalid configuration" | The `CNAME` is missing, or another record uses the same name | Keep only the `CNAME` for that name |
| The subdomain opens a different address | It was added as a redirect | Edit the domain and connect it to **Production** |
| `404: DEPLOYMENT_NOT_FOUND` | DNS works, but no project has accepted the subdomain | Repeat step 1 and check the spelling |
| The site shows an old version | The domain is connected to the wrong environment | Connect it to **Production** and redeploy |

---

## Scenario C: Cloudflare

**Best for:** maintainers who host their portal on Cloudflare.

On Free and Pro plans, you cannot add `talibon.betterbohol.org` to Cloudflare as its own site (a *zone*). Cloudflare offers that only on Enterprise. Free and Pro users can still use Cloudflare Pages, because Pages accepts a subdomain whose DNS is managed elsewhere.

| You use | Plan | Follow |
| --- | --- | --- |
| Cloudflare Pages | Any | [C1](#c1-cloudflare-pages-any-plan) |
| Cloudflare Workers | Free, Pro, or Business | [C2](#c2-cloudflare-workers) |
| Cloudflare DNS for the whole subdomain | Enterprise | [C3](#c3-cloudflare-enterprise-full-dns-control) |

> **Warning:** Do not add a Cloudflare-hosted subdomain to any Vercel project. Only its DNS record belongs in Vercel.

### C1: Cloudflare Pages (any plan)

**Step 1: Add the custom domain (Maintainer)**

1. In Cloudflare, open **Workers & Pages** and select your Pages project.
2. Open **Custom domains** and select **Set up a custom domain**.
3. Enter `talibon.betterbohol.org` and continue.
4. If asked, choose to manage DNS with your current provider. Do not change the nameservers of `betterbohol.org`.
5. Send the admin your target, such as `talibon-portal.pages.dev`, and any `TXT` record Cloudflare shows.

**Step 2: Add the records (Admin)**

| Type | Name/Host | Value/Target | TTL | Needed |
| --- | --- | --- | --- | --- |
| `CNAME` | `talibon` | `talibon-portal.pages.dev` | 60 | Always |
| `TXT` | Name shown by Cloudflare | Value shown by Cloudflare | 60 | Only if Cloudflare asks for it |

```bash
vercel dns add betterbohol.org talibon CNAME talibon-portal.pages.dev
```

**Step 3: Confirm (Maintainer)**

Return to **Custom domains** and wait for the subdomain to show as **Active**. Cloudflare then provides HTTPS.

> **Warning:** Keep this order. If the `CNAME` exists before the subdomain is added in Pages, visitors get error 522.

### C2: Cloudflare Workers

A Worker's **Custom Domain** must belong to an active Cloudflare zone in your account. `betterbohol.org` is on Vercel DNS, so you cannot add `talibon.betterbohol.org` to a Worker the way you can with Pages.

> **Warning:** Do not point a `CNAME` at a `workers.dev` address. It does not connect the subdomain to your Worker.

Choose one of these instead:

| Option | Good when | What to do |
| --- | --- | --- |
| Use Cloudflare Pages | You are building a website, with or without server functions | Move the project to Pages and follow [C1](#c1-cloudflare-pages-any-plan) |
| Use Cloudflare for SaaS | You must keep the Worker and have another domain on Cloudflare | Follow the steps below |
| Use another host | You want the simplest setup | Follow [Scenario B](#scenario-b-separate-vercel-project) or [D](#scenario-d-another-server-or-platform) |

**Cloudflare for SaaS (advanced).** It is available on all plans, with 100 hostnames included on Free, Pro, and Business.

1. **Maintainer:** in your own Cloudflare zone, set up Cloudflare for SaaS with a fallback origin.
2. **Maintainer:** add `talibon.betterbohol.org` as a custom hostname, and route it to your Worker.
3. **Maintainer:** send the admin the `CNAME` target and every validation record Cloudflare shows.
4. **Admin:** add those records in Vercel DNS.

| Type | Name/Host | Value/Target | TTL |
| --- | --- | --- | --- |
| `CNAME` | `talibon` | `<target-in-your-cloudflare-zone>` | 60 |
| `TXT` | Name shown by Cloudflare | Value shown by Cloudflare | 60 |

### C3: Cloudflare Enterprise (full DNS control)

This hands all DNS for `talibon.betterbohol.org`, and everything under it, to your Cloudflare account.

1. **Maintainer:** in Cloudflare, add `talibon.betterbohol.org` as a new site on an Enterprise plan with a full setup.
2. **Maintainer:** create the DNS records your site needs in the new zone.
3. **Maintainer:** send the admin the two nameservers Cloudflare assigned.
4. **Admin:** remove any other records for `talibon` or names under it, then add both `NS` records.
5. **Maintainer:** wait for Cloudflare to show the zone as **Active**.

| Type | Name/Host | Value/Target | TTL |
| --- | --- | --- | --- |
| `NS` | `talibon` | `<first>.ns.cloudflare.com` | 3600 |
| `NS` | `talibon` | `<second>.ns.cloudflare.com` | 3600 |

Add `NS` records in the Vercel dashboard. The CLI documentation does not list `NS` as a supported type.

> **Warning:** Enter `talibon` as the name, never `@`. After this change, Better Bohol can no longer manage individual records under `talibon`. It can only remove the delegation. Use this for trusted, long-term partners.

### Troubleshooting

| Problem | Likely cause | Fix |
| --- | --- | --- |
| Error 522 | The subdomain was not added in Pages first | Add it under **Custom domains**, then wait for **Active** |
| Error 1014 (cross-user `CNAME`) | The target belongs to an account that has not accepted this subdomain | Add the subdomain in the account that owns the target |
| Cloudflare asks you to change nameservers for `betterbohol.org` | You started adding a site instead of a Pages custom domain | Cancel, and start from the Pages project |
| Cloudflare refuses to add the subdomain as a site | The plan is not Enterprise | Use C1 |
| Stuck on "Verifying" | The record is missing or misspelled | [Check the DNS](#check-that-it-works) |
| The zone stays "Pending" (C3) | An `NS` record is missing or wrong | Confirm that both appear with `dig NS` |
| A Vercel error page appears | There is no record for `talibon`, so the wildcard sends it to Vercel | Add the `CNAME` |

---

## Scenario D: Another server or platform

**Best for:** maintainers using a VPS, Render, Railway, or another host.

> **Warning:** Do not add the subdomain to any Vercel project. Only its DNS record belongs in Vercel.

### Step 1: Prepare the host (Maintainer)

Add the full subdomain to your host **before** the DNS record is created, then find the target to send:

| Host | What to send the admin |
| --- | --- |
| VPS or dedicated server | A fixed public IPv4 address, and IPv6 if you use it |
| Render | The `<service>.onrender.com` address |
| Railway | The `CNAME` target and the `_railway-verify` `TXT` record from the service's networking settings |
| Other platforms | The records shown in the platform's custom domain settings |

### Step 2: Add the records (Admin)

Use **either** an address record **or** a `CNAME` for a name, never both.

**Server with an IP address**

| Type | Name/Host | Value/Target | TTL |
| --- | --- | --- | --- |
| `A` | `getafe` | `203.0.113.10` (example) | 60 |
| `AAAA` | `getafe` | `2001:db8::10` (example, only if the server supports IPv6) | 60 |

```bash
vercel dns add betterbohol.org getafe A 203.0.113.10
```

**Platform with a hostname**

| Platform | Type | Name/Host | Value/Target | TTL |
| --- | --- | --- | --- | --- |
| Render | `CNAME` | `getafe` | `<service>.onrender.com` | 60 |
| Railway | `CNAME` | `getafe` | Target shown by Railway | 60 |
| Railway | `TXT` | `_railway-verify.getafe` | `railway-verify=<code>` | 60 |
| Other | `CNAME` | `getafe` | Target shown by the platform | 60 |

```bash
vercel dns add betterbohol.org getafe CNAME <service>.onrender.com
```

> **Note:** DNS records cannot contain `https://`, a path, or a port. If your app runs on port 3000, use a web server to pass traffic to it from ports 80 and 443.

### Step 3: Turn on HTTPS (Maintainer)

Vercel does not provide the certificate in this scenario.

- **Render, Railway, and similar platforms** issue one after they verify the subdomain.
- **On your own server,** open ports 80 and 443 and use a tool that renews certificates automatically. With [Caddy](https://caddyserver.com), this is the whole configuration:

```text
getafe.betterbohol.org {
    reverse_proxy localhost:3000
}
```

### Troubleshooting

| Problem | Likely cause | Fix |
| --- | --- | --- |
| Connection refused or timed out | A firewall is blocking ports 80 and 443, or the web server is stopped | Open the ports and check the web server |
| The certificate cannot be issued | DNS is not ready, port 80 is closed, or a `CAA` record blocks the provider | Check DNS and ports, then see [certificate errors](#general-troubleshooting) |
| The host shows its own "not found" page | The subdomain was not added to the host | Add it in the custom domain settings or web server |
| Render does not verify | An `AAAA` record exists for the name | Remove it, because Render uses IPv4 |
| Railway stays on "Validating ownership" | The `TXT` name is wrong or incomplete | Use the full name, including the subdomain: `_railway-verify.getafe` |
| It works for some visitors only | The server does not answer on the IPv6 address in its `AAAA` record | Fix IPv6 or remove the `AAAA` record |

---

## Check that it works

Replace `getafe` with your subdomain. On Windows, use `nslookup getafe.betterbohol.org` in place of `dig`.

**1. Check the DNS record**

```bash
dig getafe.betterbohol.org +short
```

**2. Ask Vercel's nameserver directly.** This skips old answers saved by your internet provider.

```bash
dig getafe.betterbohol.org +short @ns1.vercel-dns.com
```

**3. Check verification or delegation records, if you use them**

```bash
dig TXT _vercel.betterbohol.org +short
```

```bash
dig NS talibon.betterbohol.org +short
```

**4. Check the website and certificate**

```bash
curl -I https://getafe.betterbohol.org
```

A working site returns `200`, or a redirect you expect, with no certificate warning.

## General troubleshooting

| Problem | Likely cause | Fix |
| --- | --- | --- |
| The change has not appeared | An old answer is still saved | Compare checks 1 and 2 above. If check 2 is right, wait. Some networks can take up to 24 hours. |
| A Vercel error page appears for a site hosted elsewhere | The specific record is missing, so the wildcard applies | Add the `A` or `CNAME` record |
| The subdomain stopped resolving after only a `TXT` was added under it | Records such as `_railway-verify.getafe` stop the wildcard from covering `getafe` | Add the `A` or `CNAME` record for `getafe` too |
| Vercel DNS rejects a new record | A `CNAME` cannot share its name with other records | Remove the old record first |
| The record name shows the domain twice | The full address was entered as the name | Enter only `getafe` |
| Certificate error that mentions `CAA` | The host's certificate authority is not allowed | **Admin:** add a `CAA` record for it, such as `0 issue "<authority>"`. Keep the existing ones. |
| The certificate is still pending | DNS was changed only recently | Wait up to an hour, then retry in the host's settings |

If you are still stuck, send the admin the subdomain, the scenario, the output of the checks above, and a screenshot of the error. Hide any passwords or keys.

## Admin rules

**Before adding a record**

- Confirm that the requester may represent the municipality or project. Contact the office through a channel you found yourself, not one given in the request.
- Confirm that the name is free and not reserved: `www`, `api`, `data`, `docs`, `status`, `mail`, `admin`, and `staging`.
- Hold each Bohol municipality and city name for its own authorized team.
- Check every value. Add only records for the approved name, and check `_vercel` records with the [warning in Scenario B](#step-3-add-the-records-admin).

**Always**

- Record the subdomain, owner, host, scenario, date, and next review date.
- Do not give maintainers access to the Vercel team just to add DNS records.
- Require a clear notice on sites that are not run by the government, so visitors do not mistake them for official ones.

> **Warning:** Never leave a record pointing to a host that is no longer in use. Someone else could claim that address and publish under the `betterbohol.org` name.

## Change or remove a subdomain

**To move to another host**

1. Set the record's TTL to `60` at least a day before the move.
2. Set up the subdomain on the new host.
3. **Admin:** replace the old record with the new one.
4. Check the site, then remove the subdomain from the old host.

**To remove a subdomain**

1. **Admin:** delete its DNS records, including any `TXT` records used only for it.
2. **Maintainer:** remove the subdomain from the host or Vercel project, then close the hosting.
3. **Admin:** open the address and confirm that the old site is gone.

> **Warning:** For Scenario B, deleting the DNS record is not enough. The wildcard still sends the name to Vercel, so the site can stay online until the maintainer removes the subdomain from their project. If they do not respond, add a specific record that points the name away from Vercel.

## Contributor onboarding checklist

### Before you ask

- [ ] I chose a scenario from the [table at the top](#choose-your-setup).
- [ ] My site works on its temporary address.
- [ ] I added the subdomain to my host, or I know when I will.
- [ ] I have permission to represent the municipality or project.
- [ ] Two people can manage the hosting account, and both use two-factor sign-in.
- [ ] My site says who runs it and how to contact them.
- [ ] My site has a privacy notice if it collects personal data.

### Send this to the Better Bohol admin

Copy this form and fill it in:

```text
SUBDOMAIN REQUEST

Subdomain:                 ________.betterbohol.org
Municipality or project:
Purpose:
Official government site?  Yes / No

Main contact (name, role, email):
Backup contact (name, role, email):
Proof of authorization:    Letter, resolution, or official contact

Scenario:                  A / B / C1 / C2 / C3 / D
Hosting provider:
Temporary address:         https://
Collects personal data?    Yes / No
Planned launch date:

DNS RECORDS (copy exactly from your host)
Type:      Name:      Value:
Type:      Name:      Value:
```

### Records to include

| Scenario | Send these details |
| --- | --- |
| A | Only the name you want. No DNS records. |
| B, Better Bohol's Vercel team | The project name |
| B, another Vercel team | The `CNAME` target, and the `_vercel` `TXT` value for your subdomain |
| C1 | The `<project>.pages.dev` address, and a `TXT` record if Cloudflare shows one |
| C2 | The `CNAME` target and every validation record from Cloudflare for SaaS |
| C3 | Both Cloudflare nameservers |
| D, server | The public IPv4 address, and IPv6 if used |
| D, platform | The `CNAME` target, and a `TXT` record if the platform shows one |

> **Warning:** Never send passwords, API keys, or database addresses. The admin does not need them. Send contact details and proof of authorization privately, not in a public GitHub issue.

### After the admin replies

- [ ] The [checks](#check-that-it-works) pass.
- [ ] The site opens with `https://` and no warning.
- [ ] The site works on a phone.
- [ ] The admin has recorded the subdomain, its owner, and a review date.

## References

**Vercel:** [Working with domains](https://vercel.com/docs/domains/working-with-domains) · [Managing DNS records](https://vercel.com/docs/domains/managing-dns-records) · [Domain troubleshooting](https://vercel.com/docs/domains/troubleshooting) · [Multi-tenant domains](https://vercel.com/docs/platforms/multi-tenant-platforms/configuring-domains) · [Routing Middleware](https://vercel.com/docs/routing-middleware/js-reference)

**Cloudflare:** [Pages custom domains](https://developers.cloudflare.com/pages/configuration/custom-domains/) · [Workers domains](https://developers.cloudflare.com/workers/configuration/routing/) · [Subdomain delegation](https://developers.cloudflare.com/dns/zone-setups/subdomain-setup/setup/) · [Cloudflare for SaaS plans](https://developers.cloudflare.com/cloudflare-for-platforms/cloudflare-for-saas/plans/)

**Other hosts:** [Render custom domains](https://render.com/docs/custom-domains) · [Caddy](https://caddyserver.com/docs/)

Provider screens and plan limits change. If a label here does not match what you see, follow the provider's current instructions and update this guide. Last reviewed: December 28, 2026.
