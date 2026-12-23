<script lang="ts">
	import { resolve } from '$app/paths';
	import Callout from '#lib/components/Callout.svelte';
	import CodeBlock from '#lib/components/CodeBlock.svelte';
	import DocPage from '#lib/components/DocPage.svelte';
	import EndpointBar from '#lib/components/EndpointBar.svelte';
	import FieldTable, { type Field } from '#lib/components/FieldTable.svelte';
	import PageHeader from '#lib/components/PageHeader.svelte';
	import {
		embedCreateVendorCurl,
		embedHostListener,
		embedIframeHtml,
		embedSessionCurl,
		embedSessionNode
	} from '#lib/snippets.ts';

	const toc = [
		{ id: 'how-it-works', title: 'How it works' },
		{ id: 'prerequisites', title: 'Prerequisites' },
		{ id: 'create-session', title: 'Create a session' },
		{ id: 'launch-iframe', title: 'Launch the iframe' },
		{ id: 'renewal', title: 'Session renewal' },
		{ id: 'vendor-apis', title: 'Vendor APIs' },
		{ id: 'security', title: 'Security' },
		{ id: 'errors', title: 'Error codes' }
	];

	const flow = [
		{
			color: 'var(--color-brand-red)',
			title: 'Exchange credentials',
			body: 'Your backend calls Create embed session with X-Client-Key and X-Client-Secret.'
		},
		{
			color: 'var(--color-brand-yellow)',
			title: 'Pass the token',
			body: 'Send sessionToken to your page over a trusted channel — never the client secret.'
		},
		{
			color: 'var(--color-brand-sky)',
			title: 'Open the iframe',
			body: 'Load the vendor create UI with the token in the URL fragment or via postMessage.'
		},
		{
			color: 'var(--color-primary)',
			title: 'Create vendors',
			body: 'The iframe calls embed vendor APIs with Authorization: Bearer sessionToken.'
		}
	];

	const sessionHeaders: Field[] = [
		{ name: 'X-Client-Key', required: true, description: 'Client key from Settings → API Credentials' },
		{
			name: 'X-Client-Secret',
			required: true,
			description: 'Client secret. Server only — never put this in the browser.'
		},
		{ name: 'Content-Type', required: true, description: 'Always `application/json`' }
	];

	const sessionBody: Field[] = [
		{
			name: 'scopes',
			required: true,
			type: 'string[]',
			description: 'Must include `vendors:write`. Organisation comes from the client credentials — do not send `orgId`.'
		}
	];

	const sessionResponse: Field[] = [
		{
			name: 'sessionToken',
			type: 'string',
			description: 'Short-lived token for the iframe (`Authorization: Bearer …`)'
		},
		{ name: 'expiresAt', type: 'string', description: 'Absolute expiry (about 30 minutes)' }
	];

	const iframeParts: Field[] = [
		{ name: 'embed-host', description: 'Host that serves the ElixirPay embed app' },
		{
			name: 'merchantKey',
			description: 'Public merchant slug used for framing / host allowlisting (for example `acme-retail`)'
		},
		{ name: '/vendors/new', description: 'Create-only entry route' },
		{ name: '#token=…', description: 'Session token in the fragment (preferred over a query string)' }
	];

	const createHeaders: Field[] = [
		{
			name: 'Authorization',
			required: true,
			description: '`Bearer <sessionToken>` from Create embed session'
		},
		{
			name: 'X-Gateway-Token',
			required: true,
			description: 'Same embed `sessionToken` (gateway middleware requires this header)'
		},
		{ name: 'Content-Type', required: true, description: '`application/json`' },
		{
			name: 'Idempotency-Key',
			required: true,
			description: 'Unique key so retries do not create duplicate vendors'
		}
	];

	const createBody: Field[] = [
		{ name: 'name', required: true, type: 'string', description: 'Vendor display name' },
		{ name: 'contactEmail', required: true, type: 'string', description: 'Contact email' },
		{ name: 'contactNum', required: true, type: 'string', description: 'Indian mobile, e.g. `+919876543210`' },
		{ name: 'contactAddress', required: true, type: 'string', description: 'Full address as a single string' },
		{ name: 'pan', required: true, type: 'string', description: 'PAN' },
		{ name: 'aadharNumber', required: true, type: 'string', description: '12-digit Aadhaar' },
		{
			name: 'bankAccounts',
			required: true,
			type: 'array',
			description: 'One or more bank accounts (`accountName`, `accountNumber`, `ifscCode`, `bankName`, `bankBranch`)'
		}
	];

	const securityRules = [
		{ ok: true, text: 'Create sessions only on your backend.' },
		{ ok: true, text: 'Pass only sessionToken to the browser.' },
		{ ok: true, text: 'Allowlist the parent page origin with ElixirPay before going live.' },
		{ ok: true, text: 'Revoke the session when the user closes the embed.' },
		{ ok: false, text: 'Never ship X-Client-Secret in frontend code or public repos.' },
		{ ok: false, text: 'Do not call /api/v1/merchant/vendors with an embed session — use /merchant/embed/vendors.' }
	];

	const errors: Field[] = [
		{
			name: 'ERR_EMBED_INVALID_CREDENTIALS_EM01',
			description: 'Invalid or missing X-Client-Key / X-Client-Secret'
		},
		{
			name: 'ERR_EMBED_INVALID_TOKEN_EM02',
			description: 'Session token is malformed or signature is invalid'
		},
		{ name: 'ERR_EMBED_TOKEN_EXPIRED_EM03', description: 'Session passed its TTL' },
		{ name: 'ERR_EMBED_TOKEN_REVOKED_EM04', description: 'Session was revoked before expiry' },
		{ name: 'ERR_EMBED_INVALID_SCOPE_EM05', description: 'Requested scope is not supported' },
		{ name: 'ERR_EMBED_INTERNAL_EM06', description: 'Internal server error' }
	];
</script>

<DocPage {toc}>
	{#snippet intro()}
		<PageHeader eyebrow="Embed" title="Vendor management">
			Let merchants create vendors inside your product. Your backend exchanges API credentials for a
			short-lived session token; ElixirPay’s create UI runs in an iframe.
		</PageHeader>
	{/snippet}

	<section class="section first" aria-labelledby="how-it-works">
		<h2 class="section-title" id="how-it-works">How it works</h2>
		<ol class="flow">
			{#each flow as step (step.title)}
				<li>
					<span class="dot" style:background={step.color} aria-hidden="true"></span>
					<div>
						<strong>{step.title}</strong>
						<p>{step.body}</p>
					</div>
				</li>
			{/each}
		</ol>
	</section>

	<section class="section" aria-labelledby="prerequisites">
		<h2 class="section-title" id="prerequisites">Prerequisites</h2>
		<ul class="prose-list">
			<li>
				API credentials from the dashboard (
				<a class="inline-link" href={resolve('/authentication')}>Authentication</a>
				).
			</li>
			<li>Vendor payments enabled on your organisation (ElixirPay operations).</li>
			<li>Parent page origin allowlisted for embedding.</li>
		</ul>
		<Callout>
			Never call Create embed session from the browser. Keep X-Client-Secret on your server. Only the
			session token may reach the frontend.
		</Callout>
	</section>

	<section class="section" aria-labelledby="create-session">
		<h2 class="section-title" id="create-session">Create a session</h2>
		<p class="prose">Server-side only. Organisation is implied by the client credentials.</p>
		<EndpointBar method="POST" value="/api/v1/embed/sessions" />
		<h3 class="subhead">Headers</h3>
		<FieldTable fields={sessionHeaders} columns={['Header', 'Description']} caption="Session headers" />
		<h3 class="subhead">Body</h3>
		<FieldTable
			fields={sessionBody}
			columns={['Field', 'Type', 'Description']}
			caption="Session body"
		/>
		<h3 class="subhead">Response</h3>
		<p class="prose">
			Success returns <code class="mark">data</code> as an object or a one-item array with:
		</p>
		<FieldTable
			fields={sessionResponse}
			columns={['Field', 'Type', 'Description']}
			caption="Session response"
		/>
		<CodeBlock code={embedSessionCurl} filename="cURL" />
		<CodeBlock code={embedSessionNode} filename="Node.js" />
		<p class="prose muted">
			Also available: <code class="mark">GET /api/v1/embed/sessions/me</code> and
			<code class="mark">DELETE /api/v1/embed/sessions/current</code> with
			<code class="mark">Authorization: Bearer &lt;sessionToken&gt;</code>.
		</p>
	</section>

	<section class="section" aria-labelledby="launch-iframe">
		<h2 class="section-title" id="launch-iframe">Launch the iframe</h2>
		<p class="prose">
			Pass <code class="mark">sessionToken</code> from your backend to the page, then mount the create
			UI. Prefer the URL fragment over a query string.
		</p>
		<FieldTable fields={iframeParts} columns={['Part', 'Description']} names="label" caption="Iframe URL" />
		<CodeBlock code={embedIframeHtml} filename="HTML" />
	</section>

	<section class="section" aria-labelledby="renewal">
		<h2 class="section-title" id="renewal">Session renewal</h2>
		<p class="prose">
			The embed keeps the token in memory (not cookies). When it needs a fresh session it posts
			<code class="mark">session-request</code> to your page. Mint a new token on your server and reply
			with <code class="mark">launch-token</code>.
		</p>
		<CodeBlock code={embedHostListener} filename="host.js" />
	</section>

	<section class="section" aria-labelledby="vendor-apis">
		<h2 class="section-title" id="vendor-apis">Vendor APIs</h2>
		<p class="prose">
			Embed calls use <code class="mark">Authorization: Bearer &lt;sessionToken&gt;</code>. These paths
			are separate from regular merchant vendor APIs under
			<code class="mark">/api/v1/merchant/vendors</code>, which need a full merchant login.
		</p>
		<EndpointBar method="POST" value="/api/v1/merchant/embed/vendors" />
		<h3 class="subhead">Headers</h3>
		<FieldTable fields={createHeaders} columns={['Header', 'Description']} caption="Create headers" />
		<h3 class="subhead">Body</h3>
		<FieldTable
			fields={createBody}
			columns={['Field', 'Type', 'Description']}
			caption="Create vendor body"
		/>
		<CodeBlock code={embedCreateVendorCurl} filename="cURL" />
		<p class="prose muted">
			Optional follow-on APIs (same Bearer): add bank accounts or UPI IDs under
			<code class="mark">/api/v1/merchant/embed/vendors/:vendorId/…</code>. The embed UI is create-only
			today — contact, identity, and banks go in one create request.
		</p>
	</section>

	<section class="section" aria-labelledby="security">
		<h2 class="section-title" id="security">Security</h2>
		<ul class="rules">
			{#each securityRules as rule (rule.text)}
				<li>
					<svg width="20" height="20" viewBox="0 0 20 20" class:bad={!rule.ok} aria-hidden="true">
						<circle cx="10" cy="10" r="8" />
						{#if rule.ok}
							<path d="M6.5 10.2l2.3 2.3 4.7-4.8" />
						{:else}
							<path d="M7 7l6 6M13 7l-6 6" />
						{/if}
					</svg>
					<span class="visually-hidden">{rule.ok ? 'Do:' : 'Don’t:'}</span>
					{rule.text}
				</li>
			{/each}
		</ul>
	</section>

	<section class="section" aria-labelledby="errors">
		<h2 class="section-title" id="errors">Error codes</h2>
		<FieldTable fields={errors} columns={['Code', 'Meaning']} caption="Embed error codes" />
	</section>
</DocPage>

<style>
	.section.first {
		padding-top: 12px;
	}

	.subhead {
		margin: 20px 0 10px;
		font-size: 14px;
		font-weight: 600;
	}

	.muted {
		margin-top: 16px;
		color: var(--color-muted);
	}

	.flow {
		display: flex;
		flex-direction: column;
		gap: 16px;
		padding: 0;
		margin: 0;
		list-style: none;
	}

	.flow li {
		display: flex;
		gap: 12px;
		align-items: flex-start;
	}

	.dot {
		flex-shrink: 0;
		width: 10px;
		height: 10px;
		margin-top: 6px;
		border-radius: 50%;
	}

	.flow p {
		margin: 4px 0 0;
		font-size: 15px;
		line-height: 22px;
		color: var(--color-muted);
	}

	.prose-list {
		display: flex;
		flex-direction: column;
		gap: 8px;
		padding-left: 1.2em;
		margin: 0 0 16px;
		font-size: 15px;
		line-height: 22px;
	}

	.rules {
		display: flex;
		flex-direction: column;
		gap: 12px;
		padding: 0;
		margin: 0;
		list-style: none;
	}

	.rules li {
		display: flex;
		align-items: flex-start;
		gap: 12px;
		font-size: 15px;
		line-height: 22px;
	}

	.rules svg {
		flex-shrink: 0;
		fill: none;
		stroke: var(--color-success);
		stroke-width: 1.6;
	}

	.rules svg.bad {
		stroke: var(--color-danger);
	}

	:global(.section .bar) {
		margin: 12px 0 8px;
	}

	:global(.section .panel) {
		margin-top: 12px;
	}
</style>
