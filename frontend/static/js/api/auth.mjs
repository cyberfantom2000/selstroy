import { ApiUrls } from './base-urls.mjs';


function base64Url(bytes) {
    return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}


export class AuthApi {
    async login({username, password}) {
        const state = base64Url(crypto.getRandomValues(new Uint8Array(32)));
        const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));
        const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
        const codeChallenge = base64Url(new Uint8Array(digest));
        const authorization = await this.post('code', {username, password, code_challenge: codeChallenge, state});

        if (authorization?.state !== state || typeof authorization.code !== 'string' || !authorization.code)
            throw new Error('Invalid authorization response');

        const token = await this.post('token', {code: authorization.code, verifier, state});
        if (typeof token?.access_token !== 'string' || !token.access_token)
            throw new Error('Invalid token response');
    }

    async post(path, data) {
        const response = await fetch(`${ApiUrls.auth}/${path}`, {
            method: 'POST',
            credentials: 'same-origin',
            redirect: 'error',
            headers: {'Accept': 'application/json', 'Content-Type': 'application/json'},
            body: JSON.stringify(data),
        });
        if (!response.ok) {
            const error = new Error(`HTTP ${response.status}`);
            error.status = response.status;
            error.retryAfter = Number(response.headers.get('Retry-After'));
            throw error;
        }

        return await response.json();
    }
}
