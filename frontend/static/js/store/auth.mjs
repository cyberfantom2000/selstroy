import { AuthEvents } from '../core/events.mjs';


export class AuthStore {
    constructor({api, bus}) {
        this.api = api;
        this.bus = bus;
    }

    async login(data) {
        try {
            await this.api.login(data);
        } catch (error) {
            this.bus.emit(AuthEvents.Error, error);
            return;
        }
        this.bus.emit(AuthEvents.Success);
    }
}
