import { AuthEvents } from '../core/events.mjs';


export class AuthSession {
    constructor({api, bus}) {
        this.api = api;
        this.bus = bus;
        this.credentials = null;
        this.pendingRefresh = null;
        this.ended = false;
        this.channel = new BroadcastChannel('selstroy-auth-session');
        this.channel.addEventListener('message', event => {
            if (event.data === 'logout')
                this.end();
        });
    }

    async authorization() {
        this.checkActive();
        return this.pendingRefresh ?? this.credentials ?? this.refresh();
    }

    async refreshAfter(credentials) {
        this.checkActive();
        if (this.credentials !== credentials)
            return this.authorization();
        return this.refresh();
    }

    async refresh() {
        this.checkActive();
        if (!this.pendingRefresh) {
            this.pendingRefresh = this.api.refresh().then(token => {
                this.checkActive();
                this.credentials = {token};
                return this.credentials;
            }).catch(error => {
                if (error.status === 401)
                    this.end();
                throw error;
            }).finally(() => {
                this.pendingRefresh = null;
            });
        }
        return this.pendingRefresh;
    }

    async logout() {
        this.checkActive();
        try {
            await this.api.logout();
        } catch (error) {
            if (error.status !== 401)
                throw error;
        }
        if (!this.ended) {
            this.channel.postMessage('logout');
            this.end();
        }
    }

    checkActive() {
        if (this.ended)
            throw new Error('Сессия завершена.');
    }

    end() {
        if (this.ended)
            return;

        this.ended = true;
        this.credentials = null;
        this.channel.close();
        this.bus.emit(AuthEvents.Ended);
    }
}
