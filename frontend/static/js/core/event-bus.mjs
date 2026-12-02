export class EventBus {
    constructor() {
        this.events = {};
    }

    on(event, handler) {
        if (!event)
            throw new Error('Invalid event');
        (this.events[event] ||= []).push(handler);
    }

    off(event, handler) {
        const handlers = this.events[event];
        if (handlers)
            this.events[event] = handlers.filter(item => item !== handler);
    }

    emit(event, ...payload) {
        if (!event)
            throw new Error('Invalid event');
        (this.events[event] || []).forEach(h => h(...payload));
    }
}
