import { ApiUrls } from './base-urls.mjs';


function base64Url(bytes) {
    return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replace(/=+$/, '');
}


function withSessionLock(action) {
    return navigator.locks.request('selstroy-auth-session', action);
}


export class AuthApi {
    async login({username, password}) {
        const state = base64Url(crypto.getRandomValues(new Uint8Array(32)));
        const verifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));
        const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(verifier));
        const codeChallenge = base64Url(new Uint8Array(digest));
        const authorization = await this.post('code', {data: {username, password, code_challenge: codeChallenge, state}});

        if (authorization?.state !== state || typeof authorization.code !== 'string' || !authorization.code)
            throw new Error('Invalid authorization response');

        const data = {code: authorization.code, verifier, state};
        await withSessionLock(() => this.requestAccessToken('token', {data}));
    }

    async refresh() {
        return await withSessionLock(() => this.requestAccessToken('refresh', {csrf: true}));
    }

    async logout() {
        await withSessionLock(() => this.post('logout', {csrf: true}));
    }

    async requestAccessToken(path, options) {
        const token = await this.post(path, options);
        if (typeof token?.access_token !== 'string' || !token.access_token)
            throw new Error('Invalid token response');
        return token.access_token;
    }

    async post(path, {data, csrf = false}) {
        const headers = {'Accept': 'application/json'};
        if (data !== undefined)
            headers['Content-Type'] = 'application/json';

        if (csrf) {
            const prefix = 'csrf_token=';
            const cookie = document.cookie.split(';').map(part => part.trim()).find(part => part.startsWith(prefix));
            if (cookie)
                headers['X-CSRF-Token'] = cookie.slice(prefix.length);
        }

        const response = await fetch(`${ApiUrls.auth}/${path}`, {
            method: 'POST',
            credentials: 'same-origin',
            redirect: 'error',
            headers,
            body: data === undefined ? undefined : JSON.stringify(data),
        });
        if (!response.ok) {
            const error = new Error(`HTTP ${response.status}`);
            error.status = response.status;
            error.retryAfter = Number(response.headers.get('Retry-After'));
            throw error;
        }

        if (response.status !== 204)
            return await response.json();
    }
}
